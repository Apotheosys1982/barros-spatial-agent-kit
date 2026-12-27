"""Verify matched capture sets. Flags discrepancies and never grants visual approval."""
import hashlib,json,sys,struct
from pathlib import Path
def digest(f):
    with f.open('rb') as src:return hashlib.file_digest(src,'sha256').hexdigest()
def jpeg_size(path):
    data=path.read_bytes()
    if data[:2]!=b'\xff\xd8':raise ValueError('Expected JPEG capture')
    offset=2
    while offset+8<len(data) and data[offset]==255:
        marker=data[offset+1]
        size=int.from_bytes(data[offset+2:offset+4],'big')
        if marker in (192,193,194):
            return struct.unpack('>HH',data[offset+5:offset+9])
        if size<2:break
        offset+=size+2
    raise ValueError('No frame size')
def read(path):
    root=path.parent
    data=json.loads(path.read_bytes())
    if data['errors']:raise ValueError('Runtime errors')
    poses={}
    for frame in data['views']:
        key=frame['id']
        if key in poses or not key.replace('-','').isalnum():raise ValueError('Ambiguous frame')
        file=root/(key+'.jpg')
        if digest(file)!=frame['sha256']:raise ValueError('Modified capture '+key)
        poses[key]=(frame['eye'],frame['quat'],frame['light'],frame['fov'],jpeg_size(file))
    if not poses:raise ValueError('Empty capture set')
    return data['artifact'],poses
def compare(paths):
    if len(paths)<4:raise ValueError('Supply a baseline and at least three assembled revisions')
    builds=set()
    pin=None
    for item in paths:
        path,artifact=item
        ref,poses=read(path)
        if ref!=digest(artifact) or ref in builds:raise ValueError('Stale or repeated build')
        builds.add(ref)
        if pin is None:pin=poses
        if poses!=pin:raise ValueError('Mismatched camera, lighting selection, dimensions or coverage')
    return dict(builds=len(builds),frames=len(pin),outcome='Comparable captures only',visualApproval=False)
if __name__=='__main__':
    args=list(map(Path,sys.argv[1:]))
    if len(args)%2:raise ValueError('Expected pairs of shots.json and built HTML')
    print(json.dumps(compare(list(zip(args[::2],args[1::2])))))
