export const optics=null
import {version,backend,decode,stream,residency,surfaceLibrary,lighting} from '@barros/renderforge/src/index.js'
import * as T from 'three'
import {profile} from '../../consumers/arroyo/profile.js'
import {gardenLayer} from 'station/gaussian/runtime.js'


import bytes from 'bake:closed'
import second from 'bake:open'
import oak from 'station/maps/oak.png'
import mineral from 'station/maps/mineral.png'
import woven from 'station/maps/woven.png'
import garden from 'station/maps/garden.png'
import oakMaster from 'station/materials/oak.png'
import boucle from 'station/materials/boucle.png'
const {mat,prepareInk}=surfaceLibrary({atlases:[oak,mineral,woven,garden],masters:{oak:oakMaster,boucle}})
export async function mount({scene,gl,view,s,blocks,actual,spec,compression,loads}){
 await prepareInk()
 for(const name of ['house','rooms','garden'])compression.push(await stream(name,loads,data=>decode(data,scene,mat,blocks)))
 const hinge=scene.getObjectByName(spec.interaction.hinge)
 function door({door}){hinge.rotation.y=door*spec.interaction.swing*Math.PI/180}
 scene.updateMatrixWorld(true)
 for(const [id,f] of Object.entries(spec.assemblies)){
 const group=scene.getObjectByName(id),bounds=new T.Box3().setFromObject(group),bindings=new Set()
 group.traverse(o=>{if(o.isMesh){const m=o.material;bindings.add(m.name);if(m.map&&!o.geometry.attributes.uv)throw Error(id+' UV missing')}})
 if(!bindings.has(f.material))throw Error('Missing finish '+id);if(bounds.isEmpty())throw Error('unbuilt '+id)
 actual[id]={bounds,bindings:[...bindings],required:f.material}
 }
 // Aerial perspective is restricted to distant, non-interactive terrain.
 const ridge=scene.getObjectByName('Chaparral ridges')
 if(ridge&&spec.resources){
  const m=ridge.material=ridge.material.clone()
  m.customProgramCacheKey=()=> 'aerial-1'
  m.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <opaque_fragment>',`
   float haze=1.-exp(-.011*max(0.,length(vViewPosition)-11.));
   outgoingLight=mix(outgoingLight,vec3(.40,.54,.72),haze);
   #include <opaque_fragment>`)}
 }
 const illum=lighting(scene,gl,spec,s,{profile:profile(spec),bytes,second})
 let prev=-1
 const draw=rf=>{if(prev!==s.door){prev=s.door;door(s);gl.shadowMap.needsUpdate=true}illum();rf.resources.render(()=>view.render(s))}
 const connect=rf=>{
 rf.grove=gardenLayer(rf)
 rf.resources=residency(rf)
 const choice=document.getElementById('grove')
 choice.value=rf.grove.stats().mode
 choice.onchange=()=>{rf.grove.setMode(choice.value);rf.draw()}
 }

 return {draw,connect}
}
