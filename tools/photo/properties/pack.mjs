import * as T from 'three'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export async function assemble(root,engine,asset,settings){
 const [{encode},{decode},{recipes},{transplant},{compile},{sceneData}]=await Promise.all([
  'src/encode.js','src/decode.js','src/materials.js','kit/scatter.js'
 ].map(k=>import(resolve(engine,k))).concat(['model','scene'].map(k=>import(resolve(root,'src',k+'.js')))))
 const model=compile(settings.dimensions),scene=new T.Scene(),library=new T.Scene()
 const surface=(k,color=0xffffff)=>{
  const m=new T.MeshStandardMaterial({name:k,color,transparent:k==='glass'})
  m.userData={span:recipes[k]?.[0]??1,key:k};return m
 }
 const {assemblies,...plan}=sceneData(scene,model,surface)
 const detail={}
 if(settings.planting){
  await decode(asset,library,surface,[])
  for(const [i,{name,areas}] of settings.planting.entries()){
   const template=library.getObjectByName(name)
   const supplied=settings.planting[i].beds
   const rectangles=supplied?supplied.map(([x,y,z,w,d])=>({x,y,z,w,d,...settings.planting[i].placement})):model.items.filter(o=>areas.includes(o.m)&&o.s==='box'&&o.w>.7&&o.d>.6)
    .map(o=>({x:o.x,z:o.z,y:o.y+o.h/2,w:o.w,d:o.d,...settings.planting[i].placement}))
   detail[name]=(detail[name]||0)+transplant(assemblies.grove,template,rectangles,10023+i)
   if(!detail[name])throw Error('Unpopulated asset '+name)
  }
 }
 // Keep the authoritative assembly names. SurfaceInk receives real mapped material keys.
 const surfaces=settings.surfaceFinishes||{}
 scene.traverse(o=>{
  if(!o.isMesh||!Object.hasOwn(surfaces,o.name))return
  const key=surfaces[o.name]
  if(!Object.hasOwn(recipes,key))throw Error('Unknown surface finish')
  const old=o.material,span=old.userData.span
  o.material=surface(key,old.color.getHex())
  const uv=o.geometry.attributes.uv,ratio=span/o.material.userData.span
  if(!uv)throw Error('Missing surface chart')
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*ratio,uv.getY(k)*ratio)
 })
 const zones={},buffers={},counts={}
 for(const node of scene.children){
  const name=node.name
  const zone=settings.zones[name]
  if(!['house','rooms','garden'].includes(zone))throw Error('Unbound assembly '+name)
  zones[name]={zone}
  node.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   if(m.emissive?.getHex())o.userData.emission=[m.emissive.getHex(),m.emissiveIntensity]
   if(m.metalness===1&&m.roughness===.07)o.userData.polished=true
  })
 }
 for(const zone of ['house','rooms','garden']){
  buffers[zone]=await encode(zone,({scene:output})=>{
   for(const node of [...scene.children])if(zones[node.name].zone===zone)output.add(node)
   if(!output.children.length)throw Error('Empty zone '+zone)
  },{assemblies:zones,materials:recipes})
  counts[zone]={bytes:buffers[zone].length,sha256:createHash('sha256').update(buffers[zone]).digest('hex')}
 }
 const transport={}
 for(const day of ['Day','Twilight']){
  const src=resolve(root,'assets',day)
  const proof=JSON.parse(readFileSync(src+'.json'))
  const field=createHash('sha256').update(readFileSync(src+'.raw')).digest('hex')
  if(field!==proof.field||proof.source!==createHash('sha256').update(readFileSync(resolve(engine,'native/transport.cpp'))).digest('hex'))throw Error('Stale field '+day)
  transport[day]=field
 }
 return {buffers,plan:{...plan,assemblies:zones},receipt:{detail,counts,transport}}
}
