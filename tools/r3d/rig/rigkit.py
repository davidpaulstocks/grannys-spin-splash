"""Skinned creatures: the creature kit's solids (tools/r3d/models/creature.py) joined into one mesh, a small
armature, keyed clips, and a GLB with the skin and the animations. Run inside Blender by build-rig.mjs.

Bones are named after the parts they carry. Every vertex follows ONE bone (rigid skin): a cartoon bird needs
no more, and a single influence is the cheapest to store and to skin. A clip is written in world axes
(Blender: x right, y away from the eye, z up) and turned into each bone's own frame here.
"""
import math
import os
import sys

import bpy
from mathutils import Euler, Matrix, Vector

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'))
from creature import *  # noqa: E402,F401,F403
from kit import lin  # noqa: E402

FPS = 24


class RigModel(Creature):
    """A creature whose parts are named after bones. `bones`: name -> (head, tail, parent) in picture pixels."""

    def export_rig(self, path, bones, clips):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.fps = FPS
        mat = bpy.data.materials.new('toon')
        objs = []
        for name, (verts, faces, cols) in self.parts.items():
            me = bpy.data.meshes.new(name)
            me.from_pydata([self._own(v) for v in verts], [], faces)
            me.validate()
            me.update()
            print('PART', name, sum(len(f) - 2 for f in faces), 'tris')
            attr = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
            for poly, hexa in zip(me.polygons, cols):
                poly.use_smooth = True
                for k, li in enumerate(poly.loop_indices):  # one colour a face, or one a corner
                    attr.data[li].color = lin(hexa if isinstance(hexa, str) else hexa[k])
            me.color_attributes.active_color = attr
            me.materials.append(mat)
            ob = bpy.data.objects.new(name, me)
            scene.collection.objects.link(ob)
            vg = ob.vertex_groups.new(name=name)
            vg.add(list(range(len(me.vertices))), 1.0, 'REPLACE')
            mod = ob.modifiers.new('normals', 'WEIGHTED_NORMAL')
            mod.mode, mod.weight, mod.keep_sharp = 'FACE_AREA', 50, False
            objs.append(ob)
        for ob in objs:
            bpy.ops.object.select_all(action='DESELECT')
            bpy.context.view_layer.objects.active = ob
            bpy.ops.object.modifier_apply(modifier='normals')
        bpy.ops.object.select_all(action='DESELECT')
        for ob in objs:
            ob.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        body = bpy.context.view_layer.objects.active
        body.name = self.id

        arm_data = bpy.data.armatures.new('rig')
        arm = bpy.data.objects.new('rig', arm_data)
        scene.collection.objects.link(arm)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='EDIT')
        for name, (head, tail, parent) in bones.items():
            b = arm_data.edit_bones.new(name)
            b.head, b.tail = Vector(self._own(head)), Vector(self._own(tail))
            b.roll = 0.0
            if parent:
                b.parent = arm_data.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        body.parent = arm
        mod = body.modifiers.new('rig', 'ARMATURE')
        mod.object = arm

        rest = {n: arm_data.bones[n].matrix_local.to_3x3() for n in bones}
        # Bones a clip sizes (a seventh number in `key`: a thing put away is nearly 0): only they get scale keys.
        sized = {n for _, keys in clips.values() for pose in keys.values() for n, v in pose.items() if len(v) > 2}
        arm.animation_data_create()
        for pb in arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
        for clip, (length, keys) in clips.items():
            act = bpy.data.actions.new(clip)
            arm.animation_data.action = act
            for pb in arm.pose.bones:
                pb.rotation_quaternion = (1, 0, 0, 0)
                pb.location, pb.scale = (0, 0, 0), (1, 1, 1)
            for frame, pose in sorted(keys.items()):
                for pb in arm.pose.bones:
                    rot, move, *size = pose.get(pb.name, ((0, 0, 0), (0, 0, 0)))
                    r = Euler([math.radians(a) for a in rot], 'XYZ').to_matrix()
                    q = (rest[pb.name].inverted() @ r @ rest[pb.name]).to_quaternion()
                    pb.rotation_quaternion = q
                    pb.location = rest[pb.name].inverted() @ Vector([m / 100 for m in move])
                    pb.keyframe_insert('rotation_quaternion', frame=frame)
                    pb.keyframe_insert('location', frame=frame)
                    if pb.name in sized:
                        pb.scale = [size[0] if size else 1.0] * 3
                        pb.keyframe_insert('scale', frame=frame)
            track = arm.animation_data.nla_tracks.new()
            track.name = clip
            strip = track.strips.new(clip, 1, act)
            strip.name = clip
            arm.animation_data.action = None
        for pb in arm.pose.bones:
            pb.rotation_quaternion = (1, 0, 0, 0)
            pb.location, pb.scale = (0, 0, 0), (1, 1, 1)

        if os.environ.get('R3D_LOOK'):
            self._look(arm, clips, os.environ['R3D_LOOK'])
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(
            filepath=path, export_format='GLB', export_yup=True, export_apply=False,
            export_normals=True, export_texcoords=False, export_materials='NONE',
            export_vertex_color='ACTIVE', export_skins=True, export_animations=True,
            export_animation_mode='NLA_TRACKS', export_force_sampling=True,
            export_cameras=False, export_lights=False, export_morph=False)

    def _look(self, arm, clips, folder):
        """Flat-shaded stills of each clip's key frames (Blender's workbench, not the game): `<id>-<clip>-<frame>.png`."""
        scene = bpy.context.scene
        scene.render.engine = 'BLENDER_WORKBENCH'
        s = scene.display.shading
        s.light, s.color_type, s.show_object_outline = 'STUDIO', 'VERTEX', True
        scene.render.film_transparent = False
        scene.view_settings.view_transform = 'Standard'
        scene.render.resolution_x, scene.render.resolution_y = int(os.environ.get("R3D_PX", "300")), int(os.environ.get("R3D_PX", "300"))
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
        scene.collection.objects.link(cam)
        scene.camera = cam
        cam.data.angle = 0.7
        yaw = float(os.environ.get('R3D_YAW', '25'))
        cam.location = (math.sin(math.radians(yaw)) * 2.1, -math.cos(math.radians(yaw)) * 2.1, 0.0)
        cam.rotation_euler = (math.pi / 2, 0, math.radians(yaw))
        os.makedirs(folder, exist_ok=True)
        for clip, (length, keys) in clips.items():
            act = bpy.data.actions[clip]
            arm.animation_data.action = act
            for frame in sorted(keys):
                scene.frame_set(frame)
                scene.render.filepath = os.path.join(folder, f'{self.id}-{clip}-{frame:02d}.png')
                bpy.ops.render.render(write_still=True)
        arm.animation_data.action = None


# -- helpers shared by the rigged body plans (2026-12-30) ---------------------------------------------------
def key(**bones):
    """One pose: bone=(rx, ry, rz[, dx, dy, dz[, size]]); degrees, and shifts in hundredths of the box (world axes)."""
    return {n: ((v[0], v[1], v[2]), (v[3], v[4], v[5]) if len(v) > 3 else (0, 0, 0), *v[6:7]) for n, v in bones.items()}


def cycle(length, step, fn):
    """A looping clip of `length` frames: `fn(p)` (p from 0 to 1, last key = first) gives each bone's pose as a dict."""
    frames = {}
    for f in range(0, length + 1, step):
        frames[f] = key(**fn((f % length) / length))
    return (length, frames)


def once(length, poses):
    """A clip from (frame, pose dict) pairs."""
    return (length, {f: key(**p) for f, p in poses})


def sw(p, k=1.0, off=0.0):
    """sin of a turn p (0..1) times k."""
    return math.sin((p + off) * 2 * math.pi) * k


GONE = (0, 0, 0, 0, 0, 0, 0.002)  # put away: a bone this small is not seen


def shown_only(clips, *bones):
    """Puts these bones away in every pose that does not ask for them."""
    for _, frames in clips.values():
        for pose in frames.values():
            for b in bones:
                pose.setdefault(b, (GONE[:3], GONE[3:6], GONE[6]))
    return clips


def star_ring(m, at, around, n, r, colour):
    """`n` fat five-pointed stars standing in a ring about `at`, their faces outward: a dazed villain's, turned by their bone."""
    for k in range(n):
        a = 2 * math.pi * k / n
        c = (at[0] + math.sin(a) * around, at[1], at[2] + math.cos(a) * around)
        rim = []
        for i in range(10):
            b, w = math.pi * i / 5, r if i % 2 == 0 else r * 0.5
            rim.append((c[0] + math.cos(a) * math.sin(b) * w, c[1] - math.cos(b) * w, c[2] - math.sin(a) * math.sin(b) * w))
        thick = r * 0.5
        verts = rim + [(c[0] + math.sin(a) * t, c[1], c[2] + math.cos(a) * t) for t in (thick, -thick)]
        faces = [(10, i, (i + 1) % 10) for i in range(10)] + [(11, (i + 1) % 10, i) for i in range(10)]
        m.raw(verts, faces, colour)
