"""The change, for Blender: move one sphere, make it larger and save."""
import bpy

ball = bpy.data.objects["Ball007"]
ball.location.z += 1
ball.scale = (1.2, 1.2, 1.2)
bpy.ops.wm.save_mainfile()
