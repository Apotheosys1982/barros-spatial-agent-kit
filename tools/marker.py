"""Run only through spatial.py demo in an isolated Blender background process."""
import bpy
from pathlib import Path
import json
import math
import sys

if not bpy.app.background:
    raise RuntimeError("Use a fresh background process")
root = Path(sys.argv[sys.argv.index("--")+1])
brief = json.loads((root / "brief.json").read_text())
height = brief["height"]
hexcolor = brief["color"]
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 73
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()


def material(name, color):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    return m


def linear(c):
    v = int(c,16)/255
    return v/12.92 if v<=0.04045 else ((v+0.055)/1.055)**2.4


paint = material("Enamel",[linear(hexcolor[i:i+2]) for i in (0,2,4)])
iron = material("Graphite",(0.035,0.056,0.08))
snow = material("Reflective paint",(0.97,0.94,0.81))


def shape(name, pos, dims, mat, parent=None, tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.name=name
    obj.parent=parent
    obj.location=pos
    obj.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler.y=tilt
    bevel=obj.modifiers.new("Soft edge","BEVEL")
    bevel.width=min(dims)*0.12
    bevel.segments=3
    obj.data.materials.append(mat)


shape("Foot",(0,0,0.045),(0.42,0.42,0.09),iron)
shape("Post",(0,0,height/2),(0.095,0.095,height),iron)
for n in range(2):
    shape("Band"+str(n),(0,0,0.37+n*0.10),(0.106,0.106,0.042),paint)
bpy.ops.object.empty_add(type="PLAIN_AXES",location=(0,0,height-0.22))
pivot=bpy.context.object
pivot.name="Pointer"
shape("Panel",(0,-0.10,0),(1.02,0.086,0.33),paint,pivot)
shape("Bar",(-0.02,-0.152,0),(0.64,0.022,0.046),snow,pivot)
for side in (-1,1):
    shape("Chevron"+str(side),(0.257,-0.152,side*0.049),(0.165,0.022,0.045),snow,pivot,side*0.70)
for frame,angle in ((1,0),(19,35),(37,0),(55,-35),(73,0)):
    pivot.rotation_euler.z=math.radians(angle)
    pivot.keyframe_insert("rotation_euler",index=2,frame=frame)
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"master/asset.blend"))
bpy.ops.export_scene.gltf(filepath=str(root/"runtime/asset.glb"),export_format="GLB",
                          export_apply=True,export_animations=True,export_yup=True)
(root/"provenance.json").write_text(json.dumps(dict(inputs=[],method="Procedural Blender primitives from tools/marker.py",
    blender=bpy.app.version_string,parameters=brief,distribution="Operator review pending"),indent=2)+"\n")
