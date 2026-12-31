"""A gang member's own still pictures, taken of its rig (the 2D game's sprite, and what shows before the rig has loaded):
`blender -b --python rig-picture.py -- <rig id> <folder>` renders the standing pose and the blow; rig-pictures.py cuts them."""
import importlib
import math
import os
import sys
import tempfile

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
rig, folder = sys.argv[sys.argv.index('--') + 1:][:2]
os.environ['R3D_LOOK'] = folder
import rigkit  # noqa: E402


def look(self, arm, clips, out):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    s = scene.display.shading
    s.light, s.color_type, s.show_cavity = 'STUDIO', 'VERTEX', True
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.exposure = 0.95
    scene.render.resolution_x = scene.render.resolution_y = 768
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.data.angle = 0.52
    yaw = math.radians(float(os.environ.get('R3D_PICTURE_YAW', '12')))  # a body that is all length (a fish) is taken from the side
    cam.location = (math.sin(yaw) * 2.5, -math.cos(yaw) * 2.5, 0.0)
    cam.rotation_euler = (math.pi / 2, 0, yaw)
    for name, clip, frame in (('stand', 'idle', 0), ('flung', 'hit', 2)):
        arm.animation_data.action = bpy.data.actions[clip]
        scene.frame_set(frame)
        scene.render.filepath = os.path.join(out, f'{rig}-{name}.png')
        bpy.ops.render.render(write_still=True)
    arm.animation_data.action = None


rigkit.RigModel._look = look
mod = importlib.import_module(rig)
sys.argv = [*sys.argv[:sys.argv.index('--')], '--', os.path.join(tempfile.mkdtemp(), 'x.glb')]
src = open(mod.__file__).read().split("if __name__ == '__main__':")[1].strip()
exec(compile(src, rig, 'exec'), mod.__dict__)
