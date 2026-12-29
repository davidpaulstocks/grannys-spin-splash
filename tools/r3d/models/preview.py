"""A quick look at a model while it is being drawn (Blender's own flat shading, not the game's): with
R3D_LOOK=<folder> set, build-models.mjs leaves <id>.png there: the game's lean, a side turn, a full pull,
and the shot. contact-sheet.mjs is the true picture; this one needs no browser."""
import math
import os

import bpy
from mathutils import Euler, Matrix, Vector

LEAN = -0.5
# What a full pull does to a part, as in src/r3d/launcher/moves.data.ts: axis (own space), turn, slide, squash.
PULLED = {'crank': ('z', -1.2, 0, 0), 'plunge': ('z', 0, .1, 0), 'squash': ('z', 0, 0, .38), 'cock': ('x', .85, 0, 0),
          'nod': ('x', .22, 0, 0), 'wag': ('z', .3, 0, 0), 'flapl': ('z', .34, 0, 0), 'flapr': ('z', -.34, 0, 0),
          'lid': ('x', -.9, 0, 0), 'swell': ('z', 0, 0, -.13), 'spinz': ('z', -.6, 0, 0)}


def shoot(model, folder):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    s = scene.display.shading
    s.light, s.color_type, s.show_object_outline = 'STUDIO', 'VERTEX', True
    s.show_cavity, s.cavity_type = True, 'BOTH'
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    scene.render.resolution_x, scene.render.resolution_y = 260, 340
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.data.lens_unit = 'FOV'
    meshes = [o for o in scene.objects if o.type == 'MESH']
    home = {o: o.matrix_world.copy() for o in meshes}

    def view(name, lean, yaw, pulled=False, ammo=False):
        for o in meshes:
            shot = o.name == 'ammo'
            o.hide_render = shot != ammo
            m = home[o].copy()
            if pulled and o.name.startswith('mv_'):
                rest = o.name[3:]
                kind = rest.split('_')[0]
                axis, turn, down, short = PULLED.get(kind, ('z', 0, 0, 0))
                p = bpy.data.objects.get('pv_' + rest)
                at = p.location if p else Vector((0, 0, 0))
                if kind == 'ride':
                    down = .38 * (1 - at.z)
                # Own z is Blender's -y, own y its z.
                spin = Matrix.Rotation(turn, 4, 'X') if axis == 'x' else Matrix.Rotation(-turn, 4, 'Y')
                size = Matrix.Diagonal((1 / math.sqrt(1 - short),) * 2 + (1 - short, 1))
                m = Matrix.Translation(at - Vector((0, 0, down))) @ spin @ size @ Matrix.Translation(-at) @ m
            tilt = Euler((lean, 0, 0)).to_matrix().to_4x4()
            o.matrix_world = tilt @ Matrix.Rotation(yaw, 4, 'Z') @ m
        if ammo:
            cam.data.angle = 0.5
            cam.location, cam.rotation_euler = (0, -9.5, 0), (math.pi / 2, 0, 0)
        else:
            cam.data.angle = 0.62
            cam.location, cam.rotation_euler = (0, -2.5, 0.5), (math.pi / 2, 0, 0)
        scene.render.filepath = os.path.join(folder, f'{model.id}-{name}.png')
        bpy.ops.render.render(write_still=True)

    view('0', LEAN, 0)
    view('1', LEAN, 0.8)
    view('2', LEAN * .4, 0, pulled=True)
    if 'ammo' in model.parts:
        view('3', 0.35, 0.5, ammo=True)
