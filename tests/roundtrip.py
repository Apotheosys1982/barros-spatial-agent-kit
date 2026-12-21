"""Run in a fresh background Blender on the marker demo only."""
from pathlib import Path
import sys
import bpy

if not bpy.app.background:
    raise RuntimeError("Use background Blender")
path = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 24
bpy.ops.import_scene.gltf(filepath=str(path / "runtime/asset.glb"))
objects = bpy.context.scene.objects
assert len([o for o in objects if o.type == "MESH"]) == 8
assert len(bpy.data.materials) >= 3
assert objects["Pointer"].animation_data
positions = []
for frame in (1, 19, 55, 73):
    bpy.context.scene.frame_set(frame)
    positions.append(objects["Bar"].matrix_world.translation.copy())
assert (positions[1] - positions[2]).length > 0.1
assert (positions[0] - positions[3]).length < 0.001
print("PASS: marker reimport, materials, movement and loop closure")
