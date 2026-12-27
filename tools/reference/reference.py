"""Paired scalar Mitsuba transport, adapted from RenderForge/V2/reference/trace.py."""
import json,numpy as np,mitsuba as mi,drjit as dr,sys,time,resource,hashlib
from pathlib import Path
mi.set_variant("scalar_rgb")
dr.set_thread_count(2)
base=Path(sys.argv[1])
data=json.loads((base/'geometry.json').read_bytes())
rgb=lambda v:dict(type='rgb',value=list(map(float,v)))
S=mi.ScalarTransform4f
def render(name,spp):
 start=time.monotonic()
 phase,cam=data['cameras'][name]['light'],name
 rig=data['rig'][phase]
 c=data['cameras'][cam]
 world=dict(type='scene',transport=dict(type='path',max_depth=10,rr_depth=5),
  camera=dict(type='perspective',to_world=S.look_at(origin=c['eye'],target=c['target'],up=c.get('up',[0,1,0])),fov=c['fov'],fov_axis='y',near_clip=.04,far_clip=180,film=dict(type='hdrfilm',width=550,height=334,rfilter=dict(type='box'))),
  sky=dict(type='constant',radiance=rgb(np.array(rig['sky'])*.6+np.array(rig['horizon'])*.4)),
  sun=dict(type='directional',direction=(-np.array(rig['sun'][:3],dtype=float)).tolist(),irradiance=rgb(np.array([1,.91,.8])*rig['sun'][4])))
 for j,(pos,energy) in enumerate(data['lights']):world['light%d'%j]=dict(type='point',position=pos,intensity=rgb(np.array(energy)*rig['power']))
 triangles=0
 with (base/'geom.bin').open('rb') as f:
  for j,p in enumerate(data['parts']):
   k='part%d'%j
   n=p['n']
   pos,norm=[np.fromfile(f,'f4',3*n) for _ in range(2)]
   faces=np.fromfile(f,'u4',p['indices'])
   multi=len(p['matrices'])>1
   if not multi:
    M=np.array(p['matrices'][0]).reshape(4,4).T
    pos=np.einsum('ij,kj->ki',M[:3,:3],pos.reshape(-1,3))+M[:3,3]
    norm=np.einsum('ki,ij->kj',norm.reshape(-1,3),np.linalg.inv(M[:3,:3]))
    norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1.e-10)
   assert np.isfinite(pos).all() and np.isfinite(norm).all() and faces.max()<n
   prop=mi.Properties()
   prop['bsdf']=mi.load_dict(dict(type='thindielectric',int_ior=1.51) if p['glass'] else dict(type='twosided',material=dict(type='diffuse',reflectance=rgb(np.clip(p['color'],.003,.95)))))
   if max(p['em'])>0:prop['emitter']=mi.load_dict(dict(type='area',radiance=rgb(np.array(p['em'])*rig['bulb'])))
   mesh=mi.Mesh(k,n,len(faces)//3,prop,True,False)
   a=mi.traverse(mesh)
   for field,v in zip(('vertex_positions','vertex_normals','faces'),(pos,norm,faces)):a[field]=v.ravel()
   a.update()
   triangles+=len(faces)//3*len(p['matrices'])
   if multi:
    world[k]=dict(type='shapegroup',shape=mesh)
    for i,m in enumerate(p['matrices']):world[k+'i'+str(i)]=dict(type='instance',group=dict(type='ref',id=k),to_world=S(np.array(m).reshape(4,4).T))
   else:world[k]=mesh
  assert not f.read()
 scene=mi.load_dict(world)
 image=np.zeros((334,550,3))
 for step in range(0,spp,4):
  image+=np.asarray(mi.render(scene,spp=4,seed=823+step))
  raw=image/(step//4+1)
  assert np.isfinite(raw).all()
  # Fixed photographic display transform. Preserve unclipped linear radiance.
  v=raw*(3 if name in ('bed','glazing','kitchen') else 1.15)
  display=np.clip((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0,1)
  mi.Bitmap(display.astype('f4')).convert(mi.Bitmap.PixelFormat.RGB,mi.Struct.Type.UInt8,True).write(str(base/('ref-'+name+'.png')))
 np.save(base/('linear-'+name),raw.astype('f4'))
 report=dict(artifact=data['artifact'],camera=c,phase=phase,seconds=time.monotonic()-start,peakBytes=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,spp=spp,triangles=triangles,engine=mi.__version__,mesh=hashlib.sha256((base/'geom.bin').read_bytes()).hexdigest())
 (base/('ref-'+name+'.json')).write_text(json.dumps(report,indent=2))
 print(name,report['seconds'],flush=True)
spp=int(sys.argv[2])
if spp<4 or spp%4:raise ValueError('Use groups of four samples')
for name in sys.argv[3:]:
 if not name.replace('-','').isalnum():raise ValueError('Unknown frame')
 render(name,spp)
