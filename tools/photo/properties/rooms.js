import {mineralFinish} from '@barros/renderforge/kit/mineral.js'
import {residency} from '@barros/renderforge/src/index.js'
import {compile} from 'content/src/model.js'
import {world} from './world.js'
import {pass} from 'content/src/nav.js'
import {walker} from 'content/dependencies/motion-adapter.js'
import config from 'project/property.json'
export {optics} from '@barros/lightforge'

// Bind authored spaces to the existing Photo controls and rendering loop.
export async function mount({scene,gl,cam,view,s,blocks,actual,spec,loads,compression}){
 const model=compile(config.dimensions), illumination=await world(scene,model,gl,{spec,loads,compression,s})
 for(const [name,finish] of Object.entries(config.surfaceFinishes||{})){
   if(!['travertine','rock','gravel'].includes(finish))continue
   const mesh=scene.getObjectByName(name)
   if(!mesh?.isMesh)throw Error('Missing mineral surface '+name)
   mineralFinish(mesh.material)
 }
 const {rooms}=model, {route,eyeHeight,entry,listing}=config
 const clear=(x,z)=>pass(model,x,z)
 if(!rooms.length||!Number.isFinite(eyeHeight)||eyeHeight<=0||route[0][0]!==0||route.at(-1)[0]!==39||
    route.some(([t,x,z,...a],i)=>a.length!==3||![t,x,z,...a].every(Number.isFinite)||!clear(x,z)||(i&&t<=route[i-1][0])))throw Error('Unsafe route')
 const ids=rooms.map((_,i)=>'space-'+i)
 const min=(k,w)=>Math.min(...rooms.map(r=>r[k]-r[w]/2))
 const max=(k,w)=>Math.max(...rooms.map(r=>r[k]+r[w]/2))
 const l=min('x','w'),t=min('z','d'),width=max('x','w')-l,depth=max('z','d')-t
 const layout=document.getElementById('layout')
 layout.style.aspectRatio=width+'/'+depth
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox',[l,t,width,depth].join(' '))
 layout.append(svg)
 const destinations=rooms.map(({x,z,w,d,name,eye},i)=>{
   if(![x,z,w,d,...eye].every(Number.isFinite)||w<=0||d<=0||!clear(eye[0],eye[2]))throw Error('Invalid room '+name)
   const box=document.createElementNS(svg.namespaceURI,'rect')
   for(const [key,val] of Object.entries({x:x-w/2,y:z-d/2,width:w,height:d,fill:'#f1ece0',stroke:'#776c58','stroke-width':.06}))box.setAttribute(key,val)
   svg.append(box)
   actual[ids[i]]={name,x,z,w,d}
   return [ids[i],name,(x-l)*100/width,(z-t)*100/depth]
 })
 blocks.push(...model.blocks)
 Object.assign(spec,{route,clear,destinations,height:()=>eyeHeight,entry:'street',
  cameras:[['street',...entry],['listing',...listing],...rooms.map((r,i)=>[ids[i],r.eye,r.target,64])],
  location:p=>rooms.find(r=>Math.abs(p.x-r.x)<=r.w/2&&Math.abs(p.z-r.z)<=r.d/2)?.name||config.outside})
 // Dynamic layers and glass remain resident. Never cull through a wall without an opaque boundary certificate.
 spec.resources={height:model.eaves,exteriorCell:'garden',canopy:'',movable:config.lightingProfile.vegetation,screen:'',occluders:[],
  priority:{house:1,rooms:1,garden:1},cells:{garden:['house'],house:['garden','rooms'],rooms:['house']},
  locate:p=>Math.abs(p.x)>model.width/2||Math.abs(p.z)>model.depth/2?'garden':'rooms',
  cellFor:(_key,zone)=>zone,lookAhead:.5,idleSeconds:10,budgetMS:33}
 const resident=residency({scene,gl,spec,cam,s:illumination.state})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,gait=walker(reduced)
 let activeUntil=0,lastMode=null,time=config.light,focus=.25,prev=null,elapsed=0
 const change=()=>illumination(time,false)
 change()
 return {connect(rf){
    rf.resources=resident
    rf.settling=()=>!!document.body.dataset.mode&&performance.now()<activeUntil&&!document.hidden
    const choice=document.getElementById('grove')
    choice.value=time
    choice.onchange=()=>{time=choice.value;activeUntil=performance.now()+2400;change();rf.draw()}
   },draw(){
    const observe=!!document.body.dataset.mode,now=performance.now()
    const dt=prev?Math.max(.001,Math.min(.1,(now-prev.now)/1000)):.016
    const {x,z}=cam.position,move=prev&&Math.hypot(x-prev.x,z-prev.z)<.5
    if(!move)gait.reset()
    if(observe&&(!move||prev.x!==x||prev.z!==z||prev.yaw!==cam.rotation.y||lastMode!==document.body.dataset.mode))activeUntil=now+2400
    lastMode=document.body.dataset.mode
    const offset=observe?gait.sample(cam,move?x-prev.x:0,move?z-prev.z:0,dt,-cam.rotation.y,focus):null
    prev=observe?{x,z,now,yaw:cam.rotation.y}:null
    if(observe&&!reduced)elapsed+=dt
    illumination.frame(cam,gl.domElement.height,elapsed)
    try{
      let vision
      resident.render(()=>{vision=view.render({exposure:time==='Night'?1.08:observe&&time==='Day'?1.08:1.04,observe,dt})})
      if(observe){focus=vision.focus;window.renderEvidence.observer={...offset.evidence,...vision}}
      else {view.resetVision();delete window.renderEvidence.observer}
    }finally{offset?.restore()}
   }}
}
