// Read the original sealed zone packages once per assembly job. Neither the
// property nor the engine owns a duplicate library of source meshes.
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import * as T from 'three'
export async function library(engine,file){
 const [{decode},{fitRun}]=await Promise.all(['src/decode.js','kit/fit.js'].map(f=>import(resolve(engine,f))))
 const sources={},inventory={}
 const sha=b=>createHash('sha256').update(b).digest('hex')
 for(const zone of ['house','rooms','garden']){
   const data=file('mesh-'+zone),stock=sources[zone]=new T.Scene()
   await decode(data,stock,(key,color)=>{
     const m=new T.MeshStandardMaterial({name:key,color,transparent:key==='glass'})
     m.userData.key=key;return m
   },[])
   inventory[zone]={sha256:sha(data),assemblies:{}}
   for(const group of stock.children){
     const materials=new Set()
     let meshes=0
     group.traverse(o=>{if(o.isMesh){meshes++;materials.add(o.material.name)}})
     if(!group.name||!meshes||Object.hasOwn(inventory[zone].assemblies,group.name))throw Error('Incomplete source assembly')
     inventory[zone].assemblies[group.name]={meshes,materials:[...materials].sort()}
   }
 }
 function bind(assemblies,bindings){
   const used=[]
   for(const {source,host,...fit} of bindings){
     const [zone,id,...extra]=source.split('/')
     const stock=sources[zone]?.children.find(o=>o.name===id)
     const parent=assemblies[host]
     if(!stock||!parent?.isGroup||extra.length)throw Error('Unresolved source or host '+source)
     const built=fitRun(stock,fit)
     // Insert before authored details so the baker and packer traverse in the same order.
     parent.add(built);parent.children.unshift(parent.children.pop())
     built.userData.source=source
     used.push({source,host,meshes:built.children.length,fit})
   }
   return used
 }
 return {inventory,bind}
}
