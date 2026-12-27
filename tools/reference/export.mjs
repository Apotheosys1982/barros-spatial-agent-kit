// Derived from the BARROS VIS-001 physical export. Decode the actual candidate, not a parallel model.
import * as T from 'three'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
const [project,engine,content,frames,dst]=process.argv.slice(2).map(a=>resolve(a))
const {decode}=await import(resolve(engine,'src/decode.js'))
const {rig}=await import(resolve(content,'src/rig.js'))
const html=fs.readFileSync(resolve(project,'runtime/docs/index.html'))
const shots=JSON.parse(fs.readFileSync(frames)),asset=JSON.parse(fs.readFileSync(resolve(project,'evidence/assembly.json')))
const sha=b=>createHash('sha256').update(b).digest('hex')
if(sha(html)!==shots.artifact||shots.errors.length)throw Error('Wrong frame revision')
const scene=new T.Scene(),dir=dst+'/'
for(const zone of ['house','rooms','garden']){
 const source=html.toString().split('data-package="'+zone+'"')[1].split(',"')[1].split('"')[0]
 const data=gunzipSync(Buffer.from(source,'base64'))
 if(sha(data)!==asset.counts[zone].sha256)throw Error('Packed geometry mismatch')
 await decode(data,scene,(name,color)=>new T.MeshStandardMaterial({name,color,transparent:name==='glass'}),[])
}
scene.traverse(o=>{if(o.userData.emission){o.material.emissive.setHex(o.userData.emission[0]);o.material.emissiveIntensity=o.userData.emission[1]}})
fs.mkdirSync(dst)
const plan=asset.lighting
scene.updateMatrixWorld(true)
const fd=fs.openSync(dir+'geom.bin','w'),parts=[]
const swatches=new Map()
scene.traverse(o=>{
 if(!o.isMesh)return
 const m=o.material,g=o.geometry,n=g.attributes.position.count,c=m.color.clone()
 const path=content+'/assets/swatches/'+m.name+'.f32'
 if(fs.existsSync(path)){
 if(!swatches.has(path)){const a=new Float32Array(Uint8Array.from(fs.readFileSync(path)).buffer),sum=[0,0,0];a.forEach((v,i)=>sum[i%3]+=v*3/a.length);swatches.set(path,new T.Color(...sum))}
 c.multiply(swatches.get(path))}
 if(g.attributes.color){const a=g.attributes.color,sum=new T.Color(0);for(let i=0;i<a.count;i++)sum.add(new T.Color().fromBufferAttribute(a,i));c.multiply(sum.multiplyScalar(1/a.count))}
 const matrices=[]
 if(o.isInstancedMesh){for(let i=0;i<o.count;i++){const m=new T.Matrix4();o.getMatrixAt(i,m);matrices.push(m.premultiply(o.matrixWorld).elements)}}else matrices.push(o.matrixWorld.elements)
 const indices=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i)
 for(const arr of [g.attributes.position.array,g.attributes.normal.array,indices])fs.writeSync(fd,arr)
 parts.push({name:o.name,n,indices:indices.length,matrices,glass:m.transparent,color:c.toArray(),em:m.emissive.toArray().map(v=>v*m.emissiveIntensity)})
})
fs.closeSync(fd)

const cameras={}
for(const {id,light,eye,quat,fov} of shots.views){
 const rot=new T.Quaternion().fromArray(quat)
 cameras[id]={eye,fov,target:new T.Vector3(0,0,-1).applyQuaternion(rot).add(new T.Vector3(...eye)).toArray(),up:new T.Vector3(0,1,0).applyQuaternion(rot).toArray(),light}
}
fs.writeFileSync(dir+'geometry.json',JSON.stringify({artifact:shots.artifact,parts,rig,cameras,lights:plan.practicals.map(([x,y,z,i,r,c])=>[[x,y,z],new T.Color(c??plan.lighting.temperature).multiplyScalar(i).toArray()])}))
