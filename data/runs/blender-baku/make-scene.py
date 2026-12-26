"""Makes the scene: 400 spheres in a grid. Run: blender -b --python make-scene.py -- scene.blend"""
import sys

import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
for i in range(400):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=((i % 20) * 3, (i // 20) * 3, 0))
    bpy.context.object.name = f"Ball{i:03d}"
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
