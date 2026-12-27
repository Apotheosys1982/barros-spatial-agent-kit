import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const [name,folder]=process.argv.slice(2),path=resolve(name,'runtime/docs/index.html')
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1100,height:668}})
 const report=JSON.parse(fs.readFileSync(folder+'/shots.json'))
 const hash=data=>createHash('sha256').update(data).digest('hex')
 if(report.artifact!==hash(fs.readFileSync(path)))throw Error('Wrong revision')
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.goto(pathToFileURL(path).href)
 await p.waitForFunction(()=>window.rf,null,{timeout:45000})
 await p.click('#guide')
 await p.evaluate(()=>{rf.freeze();document.getElementById('load').style.display='none';document.getElementById('cover').style.display='none';document.body.classList.add('hide');document.getElementById('shade').style.display='none';const m=document.getElementById('grove');m.value='Day';m.onchange()})
 const marks=JSON.parse(fs.readFileSync(resolve(name,'authoring/property.json'))).reviewTimes
 if(!Array.isArray(marks)||marks.length<6||marks.some((v,i)=>!Number.isInteger(v)||v<0||v>39||(i&&v<=marks[i-1])))throw Error('Invalid guided review times')
 for(const time of marks){
  const id='walk-'+time
  const view=await p.evaluate(t=>{
    rf.tour(t);rf.draw();rf.gl.getContext().finish()
    const c=rf.cam
    return {eye:c.position.toArray(),quat:c.quaternion.toArray(),fov:c.fov,observer:window.renderEvidence?.observer,clear:rf.clear(c.position.x,c.position.z)}
  },time)
  const sha256=hash(await p.screenshot({path:folder+'/'+id+'.jpg',quality:96}))
  report.views.push({id,light:'Day',...view,sha256})
 }
 if(report.errors.length||report.views.some(v=>v.clear===false))throw Error('Sequence failed')
 fs.writeFileSync(folder+'/sequence.json',JSON.stringify(report,null,2))
 console.log(report.views.length,report.errors)
}finally{await b.close()}
