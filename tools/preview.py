"""Prepare review assets without publishing. Pass project and the pinned public Solace checkout."""
from pathlib import Path
from hashlib import sha256
import gzip, math, json, os,shutil,subprocess,sys,html
base=Path(sys.argv[2]).resolve()
project=Path(sys.argv[1]).resolve()
for file,h in {'build-site.py': '4d60d7b8319e2a22128d5af124b153b561b8746f93e3afc8034e3a1d23fc2379', 'hosting/index.html': '080032e31bf71244e47f3841730de8660041cd306220d76865eef8e962586801', 'hosting/_headers': 'f6310addfc56f5f4592d23105ef81887cc8d2846e419072fe324d8e7b70b83cc', 'hosting/inset.css': '69e499028cd6a7609ee26aa3016bdd94d232d4a83e8ec1ce40a4f7055d5d83c1'}.items():
    if sha256((base/file).read_bytes()).hexdigest()!=h: raise ValueError('Launcher revision mismatch '+file)
root=project/'runtime'
if root.is_symlink() or (root/'hosting').exists() or (root/'site-dist').exists():raise ValueError('Expected new output')
p=root/'hosting'
p.mkdir(exist_ok=True)
cfg=json.loads((project/'authoring/property.json').read_text())
name=cfg.get('title',cfg.get('courtyard'))
if not name or '<' in name or '>' in name:raise ValueError('Invalid title')
for item,file in [('hosting/inset.css',p/'inset.css'),('hosting/_headers',p/'_headers'),('build-site.py',root/'build-site.py')]:
    shutil.copyfile(base/item,file)
data=(root/'docs/index.html').read_bytes().replace(b'</style></head>',(p/'inset.css').read_bytes()+b'</style></head>',1)
src=(base/'hosting/index.html').read_text()
tags='<link rel="icon" href="data:,"><title>'+html.escape(name)+' · BARROS Spatial</title>'
sha=sha256(data).hexdigest()
packed=gzip.compress(data,compresslevel=8,mtime=0)
count=math.ceil(len(packed)/1_500_000)
key=sha256(packed).hexdigest()[:16]
conf=dict(files=[f'scene-{key}-{i}.bin' for i in range(count)],size=len(data),sha=sha,gzip=True,tags=tags)
del packed
pre,post=src.split('const cfg=',1)
_,size=json.JSONDecoder().raw_decode(post)
head=pre.split('<title>')[0]+tags+'<style>'+pre.split('<style>')[1].split('</style>')[0]+'</style></head>\n'
page=head+'<body>'+pre.split('<body>')[1].replace('Solace — Arroyo',html.escape(name))+'const cfg='+json.dumps(conf,separators=(',',':'))+post[size:]
# Preserve Arroyo's workers, digest and document handoff. Bound the entire
# request including the body, as in the mobile delivery correction.
def replace(part,new):
    global page
    if page.count(part)!=1:raise ValueError('Unexpected loader structure')
    page=page.replace(part,new)
replace("    try{", """    const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),30000)
    try{""")
replace("fetch(cfg.files[i],{cache:", "fetch(cfg.files[i],{signal:ac.signal,cache:")
replace("500*(1+k)))}","500*(1+k)))}finally{clearTimeout(timer)}")
replace("Loading…","Loading 3D scene…")
replace("Opening…","Verifying scene…")
link='<a href="/compare/" style="display:inline-block;padding:12px;color:inherit">View images without 3D</a>' if '--gallery' in sys.argv[3:] else ''
replace("<noscript>",link+"<noscript>")
replace(" const data=[]",""" if(typeof DecompressionStream==='undefined'||!window.crypto?.subtle)throw Error('Browser support')
 const data=[]""")
replace(" document.open()", """ message.textContent='Preparing 3D view…'
 await new Promise(resolve=>setTimeout(resolve,40))
 document.open()""")
replace(" document.close()", """ document.close()
 function report(reason){
   if(document.getElementById('scene-retry'))return
   const panel=document.createElement('section')
   panel.id='scene-retry'
   panel.setAttribute('role','alert')
   panel.style='position:fixed;inset:auto 5% 10%;padding:18px;background:#112821;color:white;font:16px system-ui;z-index:9999;text-align:center'
   panel.textContent=reason
   const retry=document.createElement('button')
   retry.textContent='Reload 3D'
   retry.style='position:static;display:inline-block;margin:10px;padding:10px;background:white;color:#112821'
   retry.onclick=()=>location.reload()
   panel.append(retry)
   panel.insertAdjacentHTML('beforeend','"""+link+"""')
   document.body.append(panel)
 }
 document.addEventListener('webglcontextlost',()=>report('The browser stopped 3D rendering.'),true)
 const started=Date.now()
 const check=setInterval(()=>{
   if(window.rf){clearInterval(check);document.getElementById('scene-retry')?.remove()}
   else if(!document.getElementById('enter')||Date.now()-started>25000){
     report('The 3D view has not started. Check WebGL availability or try again.')
   }
 },500)""")
replace("typeof DecompressionStream==='undefined'?", "e.message==='Browser support'?")
(p/'index.html').write_text(page)
shutil.copyfile(project/'evidence/desktop-landing.jpg',p/'open-graph-v1.jpg')
subprocess.run([sys.executable,'build-site.py'],cwd=root,check=True)
parts=[root/'site-dist'/name for name in conf['files']]
if max(part.stat().st_size for part in parts)>1_500_000:raise ValueError('Oversized scene part')
if gzip.decompress(b''.join(part.read_bytes() for part in parts))!=data or (root/'site-dist/index.html').read_text()!=page:
    raise ValueError('Site round trip failed')
(project/'evidence/loader.json').write_text(json.dumps(dict(config=conf,script=sha256(page.encode()).hexdigest(),builder=sha256((root/'build-site.py').read_bytes()).hexdigest()),indent=2))
