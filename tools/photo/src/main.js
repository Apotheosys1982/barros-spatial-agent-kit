import * as T from 'three'
import {backend,version} from '@barros/renderforge/src/index.js'
import {controls} from './tour.js'
import {mount,optics} from 'binding'
import spec from 'property-spec'
async function main(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,innerWidth/innerHeight,.035,225),view=backend(scene,cam,undefined,optics?.()),{gl}=view,s={door:0,gi:1},blocks=[],actual={}
 const compression=[],loads=[]
 const {draw:prepare,connect}=await mount({scene,gl,cam,view,s,blocks,actual,spec,compression,loads})
 let frozen=false
 function draw(){prepare(rf)}
 function pose(id){const [_,p,q,fov]=spec.cameras.find(v=>v[0]===id);cam.position.fromArray(p);cam.lookAt(...q);cam.fov=fov;cam.updateProjectionMatrix()}
 pose('street')
 const rf={compression,scene,cam,gl,s,view,freeze(){frozen=true},draw,pose,actual,blocks,spec}
 rf.loads=loads
 connect(rf)
 controls(rf)
 draw();window.rf=rf;rf.engineVersion=version
 let last=performance.now()
 function tick(t){if(frozen)return;const dt=Math.min(.1,(t-last)/1000);last=t;if(rf.update?.(dt)!==false||rf.settling?.())draw();requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
main().catch(e=>{document.body.innerText=e.stack;throw e})
