import {glazingRooms} from '@barros/renderforge/kit/volume.js'
import config from 'project/property.json'
import * as T from 'three'
import {addHorizon} from '@barros/worldforge'
import {version,surfaceLibrary,lighting,hybridLayer,contact} from '@barros/renderforge/src/index.js'
import {stream,decode} from '@barros/renderforge/src/index.js'
import bytes from 'content/assets/Day.raw'
import second from 'content/assets/Twilight.raw'
import packed from 'content/assets/crown.json'
import {crown} from 'content/assets/crown.js'
import {plantingPlan,bank} from 'content/src/planting.js'
import {rig} from 'content/src/rig.js'
import oak from 'content/assets/maps/oak.png'
import mineral from 'content/assets/maps/mineral.png'
import woven from 'content/assets/maps/woven.png'
import garden from 'content/assets/maps/garden.png'
import oakMaster from 'content/assets/materials/oak.png'
import boucle from 'content/assets/materials/boucle.png'
export async function world(scene,model,gl,{spec,loads,compression,s}){
 const {mat,prepareInk}=surfaceLibrary({atlases:[oak,mineral,woven,garden],masters:{oak:oakMaster,boucle}})
 await prepareInk('native')
 const plan={...spec,assemblies:{}}
 for(const zone of ['house','rooms','garden'])compression.push(await stream(zone,loads,data=>decode(data,scene,mat,[])))
 for(const key of Object.keys(spec.assemblies)){
  const g=plan.assemblies[key]=scene.getObjectByName(key)
  if(!g?.children.length)throw Error('Missing assembly '+key)
  g.traverse(o=>{
   if(o.userData.emission){const [c,i]=o.userData.emission;o.material.emissive.setHex(c);o.material.emissiveIntensity=i}
   if(o.userData.polished){o.material.metalness=1;o.material.roughness=.07}
  })
 }
 const fieldState={door:0,gi:1}
 const {lightingProfile:q}=config
 const {lo,hi}=plan.grid
 if(!q||!plan.assemblies[q.vegetation]||!plan.assemblies[q.facade]||!q.indoor.length||
    ![...q.indoor,...q.skip].every(key=>Object.hasOwn(plan.assemblies,key))||
    ![...lo,...hi].every(Number.isFinite)||q.shadowSize!==4096)throw Error('Invalid lighting bindings')
 const profile={exterior:q.exterior,interiors:q.interiors,shadowSpan:q.shadowSpan,shadowSize:q.shadowSize,shadowFar:q.shadowFar,pendant:q.pendant??false,
 foliage:o=>['Sun reed • cuticles','Backlot foliage'].includes(o.material.name)?o.name.startsWith('Olea')?'canopy':o.name.startsWith('Agave')?'succulent':'understory':null,
 finish:contact({strength:.48}),classify:key=>({facade:key===q.facade,skip:q.skip.includes(key),room:q.indoor.includes(key),probe:0}),
 glassVolume:glazingRooms(q.volumes,q.interiors),
 boundary:'float weight=1.-smoothstep(.0,.6,max(max(max(worldPt.x-('+hi[0].toFixed(5)+'),('+lo[0].toFixed(5)+')-worldPt.x),max(worldPt.z-('+hi[2].toFixed(5)+'),('+lo[2].toFixed(5)+')-worldPt.z)),worldPt.y-('+hi[1].toFixed(5)+')));'}
 const apply=lighting(scene,gl,plan,fieldState,{profile,bytes,second})
 const {sky,sun,fill,bulbs,solar}=fieldState.lighting
 const ranges=new T.Group()
 addHorizon(ranges,q.horizon,430,99)
 ranges.scale.y=.49
 plan.assemblies[q.vegetation].add(ranges)
 const {grove,clearance}=plantingPlan(model);plan.assemblies[q.vegetation].add(bank())
 const hybrid=hybridLayer({parent:plan.assemblies[q.vegetation],packed,instances:grove,geometry:crown,budget:{cells:18*packed.cells,nearPx:118},sun,sky,sigma:.023})
 const lamps=new Map()
 scene.traverse(o=>{if(o.material?.emissive?.getHex())lamps.set(o.material,o.material.emissiveIntensity)})
 window.renderEvidence={version,minClearance:Math.min(...clearance),stats:fieldState.probeStats,counts:plan.grid.counts,assemblies:Object.keys(plan.assemblies),hybrid:hybrid.output,facade:fieldState.facadeStats}
 function applyTime(time,cut){
 const {sun:axis,power,bulb,sky:top,horizon}=rig[time]
 const [direct,ambient,env,scale]=({Day:[axis[4],.84,1,q.dayScale??[1.55,1.78,2.12]],Twilight:[axis[4],.37,.27,[1,1,1]],Night:[axis[4],.138,.048,q.nightScale??[.49,.54,.64]]})[time]
 sun.position.fromArray(axis).multiplyScalar(2);sun.color.set(axis[3])
 sky.material.uniforms.cloudEnergy.value=time==='Day'?1:time==='Twilight'?.34:.016
 for(const ridge of ranges.children)ridge.material.color.setScalar(time==='Day'?1:time==='Twilight'?.4:.03)
 sky.material.uniforms.sunDir.value.copy(sun.position).normalize()
 sun.intensity=direct;fill.intensity=ambient;scene.environmentIntensity=.58*env
 fieldState.door=time==='Day'?0:1
 solar.value.fromArray(scale)
 sky.material.uniforms.zenith.value.fromArray(top);sky.material.uniforms.horizon.value.fromArray(horizon)
 for(const [index,[l,i]] of bulbs.entries()){
   const exterior=index>=q.exteriorStart
   const accent=q.accents?.includes(index)
   l.intensity=i*power*(time==='Day'&&exterior ? .01 : accent ? .67 : 1)
 }
 for(const [m,i] of lamps)m.emissiveIntensity=i*bulb
 for(const [k,g] of Object.entries(plan.assemblies))g.visible=!cut||!(q.cutaway||[]).includes(k)
 scene.traverse(o=>{if(o.material?.envMap)o.material.envMapIntensity=.95*env})
 gl.shadowMap.needsUpdate=true;apply()
 }
 applyTime.frame=(cam,h,t)=>{
  // Only request a live reflection on the room side, within the occupied volume.
  fieldState.dynamicFacade=cam.isPerspectiveCamera && cam.position.y<model.crown && Math.abs(cam.position.x)<model.width/2 && Math.abs(cam.position.z)<model.depth/2
  hybrid.update(cam,h,t)
 }
 applyTime.state=fieldState
 return applyTime
}
