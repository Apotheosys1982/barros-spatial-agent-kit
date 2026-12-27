"""Resolve the authorized Photo station and run its existing build. No viewer fallback."""
from pathlib import Path
import hashlib, json, shutil, subprocess, os
HERE=Path(__file__).resolve().parent
TEMPLATE=Path(__file__).resolve().parents[1]/'templates/spatial'

def sha(path):
    with path.open('rb') as f:
        h=hashlib.sha256()
        for chunk in iter(lambda:f.read(1048576), b''):
            h.update(chunk)
        return h.hexdigest()

def create(root):
    shutil.copytree(TEMPLATE,root,dirs_exist_ok=True)
    (root/'review'/'rounds.json').write_text(json.dumps(dict(status='pending',approvals=[],rounds=[],requirements=json.loads((root/'review'/'policy.json').read_bytes())),indent=2)+'\n')

def resolve(root,engine,station):
    lock=json.loads((TEMPLATE/'review/engine.lock.json').read_text())
    if lock!=json.loads((root/'review/engine.lock.json').read_text()):
        raise ValueError('Project and kit pins differ. Requalify upgrades.')
    for role,base in [('engine',engine),('station',station)]:
        for name,digest in lock[role].items():
            path=base/name
            if not path.is_file() or sha(path)!=digest:
                raise ValueError('Implementation drift '+role+'/'+name)
    report=json.loads((station/'proof/Arroyo-compact-compile.json').read_text())
    for key,h in lock['stages'].items():
        if [s['hash'] for s in report['steps'] if s['stage']==key]!=[h] or sha(station/'.cache'/h)!=h:raise ValueError('Arroyo stage drift '+key)
    for name in ['runtime','authoring','authoring/property.json','evidence','review']:
        if (root/name).resolve()!=root/name:raise ValueError('Linked project input')
    return lock

def build(root,engine,station,content,bake=False):
    lock=resolve(root,engine,station)
    data=json.loads((root/'authoring/property.json').read_text())
    if bool(data.get('courtyard')) == (data.get('kit')=='rooms-1'):
        raise ValueError('Choose exactly one approved content binding')
    if not data.get('courtyard'):
        for key in ('lightingProfile','coverage','zones','planting','fittings'):
            if not data.get(key):raise ValueError('Missing property bindings '+key)
        if (content/'src/render.js').exists():raise ValueError('Local renderer prohibited. Use the shared world.')
    # content is an operator-owned, reviewed source tree, never visitor input
    target=root/'runtime/docs'
    if (root/'evidence/inputs.json').exists():raise ValueError('Preserve the earlier build')
    target.mkdir(exist_ok=False)
    env={**os.environ,'PHOTO':str(station),'RF':str(engine),'CONTENT':str(content),'COMPACT':'1','REVIEW':'1','FIELD_MODE':'bake' if bake else 'verify'}
    subprocess.run(['node',station/'build.mjs',root],env=env,cwd=station.parent,check=True)
    graph=json.loads((root/'evidence/inputs.json').read_text())
    resolved={(station.parent/p).resolve() for p in graph}
    for path in [station/'src/main.js',station/'src/tour.js',engine/'src/backend.js',engine/'src/lighting.js',engine/'src/materials.js']:
        if path not in resolved:raise ValueError('Missing shared source '+path.name)
    if not data.get('courtyard'):
        for path in [station/'properties/world.js',engine/'kit/volume.js',engine/'src/hybrid.js',engine/'src/facade.js',engine/'src/look.js',engine/'src/perceptual.js',engine/'src/residency.js']:
            if path.resolve() not in resolved:raise ValueError('Missing standard path '+path.name)
    if content!=station and any((content/'src'/entry).resolve() in resolved for entry in ['main.js','render.js']):
        raise ValueError('Unexpected project player')
    (root/'evidence/offline.json').write_text(json.dumps(dict(status='review',order=lock['order'],sha256=sha(target/'index.html'),graph=sha(root/'evidence/inputs.json')),indent=2)+'\n')
    print('Review only',target/'index.html')

def prepare(source,station):
    # Take the preserved operator build as input. Never write to it.
    if station.is_relative_to(source): raise ValueError('Station must be isolated')
    if not (station.parent/'node_modules/three/package.json').is_file():
        raise ValueError('Install the locked dependencies at the shared project parent first')
    station.mkdir(parents=True,exist_ok=False)
    shutil.copytree(HERE/'photo',station,dirs_exist_ok=True)
    for name in ['.cache','.webp','proof','generated','maps','materials','gaussian','index.html','Arroyo-compact.html','package.json']:
        ref=source/name
        if not ref.exists():raise ValueError('Recover Photo before assembly. Missing '+name)
        (station/name).symlink_to(ref,target_is_directory=ref.is_dir())
