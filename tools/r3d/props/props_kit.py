"""Shared toon-prop kit (run inside Blender): a copy of the Garden's own helpers so a new world's props are drawn the same way
(three-tone toon in the painted palette, inked by a swollen back-face shell, rendered from the eye's height onto transparent).
`garden_props.py` is untouched; a world's script sets `INK` and builds its props from `Prop`.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

INK = (0.07, 0.13, 0.23)
LIGHT_DIR = Vector((-0.5, -0.75, 0.55))  # from the upper left and front
OUT = ''


def set_ink(c):
    global INK
    INK = c


def set_out(p):
    global OUT
    OUT = os.path.abspath(p)


def reset():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for block in (bpy.data.meshes, bpy.data.materials):
        for b in list(block):
            block.remove(b)


def lin(c):
    return tuple(v ** 2.2 for v in c)


def toon(name, base, backface=False):
    """Three tones from one colour: a cool shade, the colour, a warm light. `base` is as painted (sRGB)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    out = t.nodes.new('ShaderNodeOutputMaterial')
    if backface:
        e = t.nodes.new('ShaderNodeEmission')
        e.inputs['Color'].default_value = (*lin(INK), 1)
        e.inputs['Strength'].default_value = 1
        t.links.new(e.outputs[0], out.inputs[0])
        m.use_backface_culling = True
        return m
    d = t.nodes.new('ShaderNodeBsdfDiffuse')
    s2r = t.nodes.new('ShaderNodeShaderToRGB')
    ramp = t.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    e1 = ramp.color_ramp.elements.new(0.2)
    e1.color = (0.5, 0.5, 0.5, 1)
    e2 = ramp.color_ramp.elements.new(0.62)
    e2.color = (1, 1, 1, 1)
    shade = lin(tuple(min(1, c) for c in (base[0] * 0.68, base[1] * 0.8, base[2] * 0.78)))
    warm = lin(tuple(min(1, c) for c in (base[0] * 1.1 + 0.08, base[1] * 1.06 + 0.07, base[2] * 0.9 + 0.02)))
    base = lin(base)
    mix1 = t.nodes.new('ShaderNodeMix')
    mix1.data_type = 'RGBA'
    mix1.inputs['A'].default_value = (*shade, 1)
    mix1.inputs['B'].default_value = (*base, 1)
    mix2 = t.nodes.new('ShaderNodeMix')
    mix2.data_type = 'RGBA'
    # Two ramps: first picks shade/base, second base/warm.
    ramp2 = t.nodes.new('ShaderNodeValToRGB')
    ramp2.color_ramp.interpolation = 'CONSTANT'
    ramp2.color_ramp.elements[0].position = 0.0
    ramp2.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp2.color_ramp.elements[1].position = 0.55
    ramp2.color_ramp.elements[1].color = (1, 1, 1, 1)
    ramp.color_ramp.elements[1].position = 0.2
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    if len(ramp.color_ramp.elements) > 2:
        ramp.color_ramp.elements.remove(ramp.color_ramp.elements[2])
    mix2.inputs['A'].default_value = (*base, 1)
    mix2.inputs['B'].default_value = (*warm, 1)
    t.links.new(d.outputs[0], s2r.inputs[0])
    t.links.new(s2r.outputs[0], ramp.inputs[0])
    t.links.new(s2r.outputs[0], ramp2.inputs[0])
    t.links.new(ramp.outputs[0], mix1.inputs['Factor'])
    t.links.new(ramp2.outputs[0], mix2.inputs['Factor'])
    mix3 = t.nodes.new('ShaderNodeMix')
    mix3.data_type = 'RGBA'
    t.links.new(mix1.outputs['Result'], mix3.inputs['A'])
    t.links.new(mix2.outputs['Result'], mix3.inputs['B'])
    t.links.new(ramp2.outputs[0], mix3.inputs['Factor'])
    em = t.nodes.new('ShaderNodeEmission')
    t.links.new(mix3.outputs['Result'], em.inputs['Color'])
    t.links.new(em.outputs[0], out.inputs[0])
    return m


class Prop:
    """One prop: solids added by name, joined, inked."""

    def __init__(self, name, palettes):
        self.name = name
        self.mats = []
        for i, pal in enumerate(palettes):
            for j, c in enumerate(pal):
                self.mats.append(toon(f'{name}_{i}_{j}', c))
        self.pal = palettes
        self.ink = toon(f'{name}_ink', INK, backface=True)
        self.objs = []

    def _mat(self, o, palette, tone):
        idx = sum(len(p) for p in self.pal[:palette]) + tone
        o.data.materials.append(self.mats[idx])

    def blob(self, at, size, palette=0, tone=0, squash=(1, 1, 1), subdiv=2, jitter=0.0, rng=None):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=1, location=at)
        o = bpy.context.active_object
        o.scale = (size * squash[0], size * squash[1], size * squash[2])
        if jitter and rng:
            for v in o.data.vertices:
                v.co *= 1 + rng.uniform(-jitter, jitter)
        bpy.ops.object.shade_smooth()
        self._mat(o, palette, tone)
        self.objs.append(o)
        return o

    def cyl(self, at, r0, r1, h, palette=0, tone=0, segs=14, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cone_add(vertices=segs, radius1=r0, radius2=r1, depth=h, location=at, rotation=rot)
        o = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        self._mat(o, palette, tone)
        self.objs.append(o)
        return o

    def box(self, at, size, palette=0, tone=0, rot=(0, 0, 0), bevel=0.02):
        bpy.ops.mesh.primitive_cube_add(location=at, rotation=rot)
        o = bpy.context.active_object
        o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
        bpy.ops.object.transform_apply(scale=True)
        if bevel:
            m = o.modifiers.new('b', 'BEVEL')
            m.width = bevel
            m.segments = 2
            bpy.ops.object.modifier_apply(modifier='b')
        bpy.ops.object.shade_smooth()
        self._mat(o, palette, tone)
        self.objs.append(o)
        return o

    def finish(self, ink):
        """Joins everything and swells an inked back shell over it."""
        for o in bpy.context.scene.objects:
            o.select_set(False)
        for o in self.objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = self.objs[0]
        # Bake every part's own turn in first, so the joined solid carries none (a turned first part would otherwise turn the whole).
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
        bpy.ops.object.join()
        ob = bpy.context.active_object
        ob.name = self.name
        n = len(ob.data.materials)
        ob.data.materials.append(self.ink)
        s = ob.modifiers.new('ink', 'SOLIDIFY')
        s.thickness = ink
        s.offset = 1
        s.use_flip_normals = True
        s.use_rim = False
        s.material_offset = n
        return ob


def scene_setup():
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    sc.eevee.taa_render_samples = 24
    sc.world = bpy.data.worlds.new('w') if not sc.world else sc.world
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    co = bpy.data.objects.new('cam', cam)
    sc.collection.objects.link(co)
    sc.camera = co
    return co


def render(name, ob, cam, px, down=12):
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    lo = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb)))
    hi = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
    mid = (lo + hi) / 2
    w, h = hi.x - lo.x, hi.z - lo.z
    # Eye looks along +y (front is -y), tilted down.
    a = math.radians(down)
    cam.rotation_euler = (math.radians(90) - a, 0, 0)
    dist = 20
    cam.location = (mid.x, mid.y - math.cos(a) * dist, mid.z + math.sin(a) * dist)
    span = max(w, h / math.cos(a)) * 1.08
    cam.data.ortho_scale = span
    sc = bpy.context.scene
    sc.render.resolution_x = px
    sc.render.resolution_y = int(px * (h * 1.0 + (hi.y - lo.y) * math.sin(a)) / span * 1.1) or px
    sc.render.resolution_y = max(8, min(px * 2, sc.render.resolution_y))
    sc.render.resolution_percentage = 100
    # Re-centre the frame vertically on the box.
    cam.data.sensor_fit = 'HORIZONTAL'
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)


