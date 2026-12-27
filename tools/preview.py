"""Local review only. Pass project and the pinned public Solace checkout."""
from pathlib import Path
from hashlib import sha256
import json, os,shutil,subprocess,sys,html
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
conf=dict(files=['app-'+sha[:10]+'.bin'],size=len(data),sha=sha,gzip=False,tags=tags)
pre,post=src.split('const cfg=',1)
_,size=json.JSONDecoder().raw_decode(post)
head=pre.split('<title>')[0]+tags+'<style>'+pre.split('<style>')[1].split('</style>')[0]+'</style></head>\n'
page=head+'<body>'+pre.split('<body>')[1].replace('Solace — Arroyo',html.escape(name))+'const cfg='+json.dumps(conf,separators=(',',':'))+post[size:]
(p/'index.html').write_text(page)
shutil.copyfile(project/'evidence/desktop-landing.jpg',p/'open-graph-v1.jpg')
subprocess.run([sys.executable,'build-site.py'],cwd=root,check=True)
binfile=root/'site-dist'/conf['files'][0]
assert binfile.read_bytes()==data and (root/'site-dist/index.html').read_text()==page
(project/'evidence/loader.json').write_text(json.dumps(dict(config=conf,script=sha256(post[size:].encode()).hexdigest(),builder=sha256((root/'build-site.py').read_bytes()).hexdigest()),indent=2))
