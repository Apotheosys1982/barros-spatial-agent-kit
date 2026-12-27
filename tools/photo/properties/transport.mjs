// Execute the owner solver or require proof that the exact authored geometry,
// lights, material swatches and native solver correspond to the supplied fields.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import * as T from 'three'
const hash=b=>createHash('sha256').update(b).digest('hex')
export async function fields(root,engine,settings,library,mode){
 const [{exportScene},{transport},{configure,rig},{compile},{sceneData}]=await Promise.all([
   resolve(engine,'src/emit.js'),resolve(engine,'native/run.mjs'),...['rig','model','scene'].map(f=>resolve(root,'src/'+f+'.js'))
 ].map(f=>import(f)))
 const recipes=JSON.parse(read(resolve(engine,'src/recipes.json')))
 const sw=Object.fromEntries(Object.keys(recipes).map(k=>[k,new Float32Array(Uint8Array.from(read(resolve(root,'assets/swatches/'+k+'.f32'))).buffer)]))
 const scene=new T.Scene()
 const plan=sceneData(scene,compile(settings.dimensions),(k,color=0xffffff)=>{
   const m=new T.MeshStandardMaterial({name:k,color,transparent:k==='glass'})
   m.userData.span=recipes[k]?.[0]??1;return m
 },false)
 library.bind(plan.assemblies,settings.fittings)
 const lamps=[],proofs={}
 scene.traverse(o=>{if(o.material?.emissive?.getHex())lamps.push([o.material,o.material.emissiveIntensity])})
 for(const time of ['Day','Twilight']){
   const path=resolve(root,'assets',time),job=configure(plan,time)
   for(const [mat,i] of lamps)mat.emissiveIntensity=i*rig[time].bulb
   const geometry=exportScene(scene,job,sw)
   if(mode==='bake'&&!existsSync(path+'.json')&&!existsSync(path+'.raw')){
     const {bytes,receipt}=transport(job,geometry,resolve(root,'assets-cache'))
     write(path+'.raw',bytes,{flag:'wx'})
     write(path+'.json',JSON.stringify({...receipt,rig:rig[time]},null,2),{flag:'wx'})
   }
   const p=JSON.parse(read(path+'.json'))
   if(p.source!==hash(read(resolve(engine,'native/transport.cpp')))||p.geometry!==hash(geometry)||
     p.field!==hash(read(path+'.raw'))||JSON.stringify(p.rig)!==JSON.stringify(rig[time])||
     JSON.stringify(p.xyz)!==JSON.stringify(job.grid.counts)||p.spp<128||p.bounces<4)
     throw Error('Stale or downgraded transport '+time)
   proofs[time]={field:p.field,geometry:p.geometry,bounces:p.bounces,spp:p.spp}
 }
 return proofs
}
