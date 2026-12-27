import {library} from './properties/library.mjs'
import {fields} from './properties/transport.mjs'
import {assemble} from './properties/pack.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {resolve,relative} from 'node:path'
import {gzipSync} from 'node:zlib'
const root=resolve(process.argv[2]),p=process.env.PHOTO,read=f=>fs.readFileSync(resolve(p,f)),sha=b=>createHash('sha256').update(b).digest('hex')
const compact=process.env.COMPACT==='1',suffix=compact?'-compact':''
const manifest=JSON.parse(fs.readFileSync(resolve(root,'authoring/property.json')))
const name=manifest.courtyard
if(name&&!/^[-a-zA-Z0-9_]+$/.test(name))throw Error('Unsafe scene ID')
if(!name&&manifest.kit!=='rooms-1')throw Error('Unregistered property kit')
const report=JSON.parse(read('proof/'+(name||'Arroyo')+suffix+'-compile.json'))
if(name&&sha(read(name+suffix+'.html'))!==report.output)throw Error('unverified reference')
function file(id){
 const {hash}=report.steps.find(s=>s.stage===id)
 const bytes=read('.cache/'+hash)
 if(sha(bytes)!==hash)throw Error('cache mismatch '+id)
 return bytes
}
const owner=resolve(process.env.RF)
const stock=await library(owner,file)
const inventory=stock.inventory
fs.writeFileSync(resolve(root,'evidence/library.json'),JSON.stringify(inventory,null,2))
if(!name){
 const coverage=manifest.coverage
 for(const [zone,{assemblies}] of Object.entries(inventory))for(const key in assemblies){
   const id=zone+'/'+key
   const mapped=coverage?.[id]
   if(!mapped||manifest.zones[mapped]!==zone)throw Error('Missing baseline role '+id)
 }
 if(!manifest.fittings?.length||!manifest.planting?.length)throw Error('No asset bindings')
 const receipts=await fields(resolve(process.env.CONTENT),owner,manifest,stock,process.env.FIELD_MODE)
 fs.writeFileSync(resolve(root,'evidence/transport.json'),JSON.stringify(receipts,null,2))
}
const parcel=name?null:await assemble(resolve(process.env.CONTENT),resolve(process.env.RF),file('mesh-garden'),manifest,stock)
if(parcel)fs.writeFileSync(resolve(root,'evidence/assembly.json'),JSON.stringify(parcel.receipt,null,2))
const parts=['house','rooms','garden'].map(k=>{
 const data=parcel?parcel.buffers[k]:file('mesh-'+k)
 return '<script data-package="'+k+'">(window.rfParts??={}).'+k+'=['+data.length+',"'+gzipSync(data).toString('base64')+'"]</script>'
}).join('')
const out=await build({define:{__RF_STUDY__:String(process.env.REVIEW==='1')},entryPoints:[resolve(p,'src/main.js')],metafile:true,bundle:true,write:false,minify:true,legalComments:'none',loader:{'.raw':'binary','.png':'dataurl'},alias:{three:'three','@barros/renderforge':resolve(process.env.RF),station:p,project:resolve(root,'authoring'),content:resolve(process.env.CONTENT)},plugins:[{name:'probe',setup(b){
 b.onResolve({filter:/^property-spec$/},()=>({namespace:'plan',path:'input'}))
 b.onLoad({filter:/.*/,namespace:'plan'},()=>({loader:'json',contents:name?read('generated/'+name+'.json'):JSON.stringify(parcel.plan)}))
 b.onResolve({filter:/^binding$/},()=>({path:resolve(p,name?'properties/courtyard-1/scene.js':'properties/rooms.js')}))
 if(compact)b.onLoad({filter:/\.png$/},a=>{
 const f=a.path.split('/').slice(-2).join('/'),alt='.webp/'+f.replace('/','-').replace('.png','.webp')
 const lock=JSON.parse(read('proof/webp.json'))[f]
 if(lock.source!==sha(fs.readFileSync(a.path))||lock.output!==sha(read(alt)))throw Error('Texture lock '+f)
 return {contents:'export default "data:image/webp;base64,'+read(alt).toString('base64')+'"',loader:'js'}
 })
 b.onResolve({filter:/^bake:/},a=>({namespace:'gi',path:a.path.slice(5)}))
 b.onLoad({filter:/.*/,namespace:'gi'},a=>({contents:file('GI-'+a.path),loader:'binary'}))
}}]})
let shell=read('index.html').toString()
if(!name) {
 const esc=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 shell=shell.replaceAll('Solace',()=>esc(manifest.title)).replaceAll(/Garden residence/gi,()=>esc(manifest.subtitle))
 .replace('</style>','#layout button{max-width:23%;padding:0 4px;font-size:clamp(9px,2.3vw,11px);line-height:1.05}#map{max-height:90dvh;overflow:auto}#cover h1{font-size:clamp(44px,9vw,124px)}@media(max-width:760px){#cover h1{font-size:12vw}} </style>')
 .replace('1 bedroom<i>·</i>1 bath<i>·</i>543 sq ft',()=>manifest.facts.map(esc).join('<i>·</i>'))
 .replace(/(<div id="layout">).*?(<\/div>)/,'$1$2')
 .replace(' The entry opens as you approach.','').replace('Tree canopy','Lighting')
 .replace(/<option value="mesh">.*?<\/select>/,'<option>Day</option><option>Twilight</option><option>Night</option></select>')
}
const html=shell.replace('<!--script-->',()=>parts+'<script>'+out.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync(resolve(root,'runtime/docs/index.html'),html)
fs.writeFileSync(resolve(root,'evidence/inputs.json'),JSON.stringify(Object.keys(out.metafile.inputs),null,2))
console.log(sha(html),html.length)
