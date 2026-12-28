"""Hand-modelled garden props, rendered to flat sprites (run inside Blender: `blender -b -P garden_props.py -- <outdir> [name ...]`).

Every prop is built from primitives by code (clumps of leaves, a tapered trunk, turned bowls), shaded as a
three-tone toon in the painted Garden's own colours and inked by a swollen back-face shell, then rendered
from the eye's height (a slight look down) onto a transparent frame. `tools/r3d/props/pack_props.py` packs
the frames into the two atlases the diorama reads. Hand-made: no scan, no AI, no download. Licence: ours.
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

OUT = os.path.abspath(sys.argv[sys.argv.index('--') + 1])
ONLY = sys.argv[sys.argv.index('--') + 2:]
INK = (0.07, 0.13, 0.23)
# The painted Garden's leaf washes (src/r3d/paint, tools/r3d/diorama/paint_cover.py), light to deep.
LEAF = [(0.72, 0.91, 0.52), (0.56, 0.81, 0.46), (0.42, 0.67, 0.40)]
BARK = [(0.78, 0.55, 0.36), (0.62, 0.41, 0.30)]
STONE = [(0.80, 0.77, 0.70), (0.64, 0.62, 0.60)]
METAL = [(0.62, 0.60, 0.56), (0.46, 0.44, 0.42)]
WOOD = [(0.82, 0.60, 0.38), (0.66, 0.45, 0.30)]
RED = [(0.86, 0.36, 0.30), (0.70, 0.26, 0.26)]
WATER = [(0.55, 0.80, 0.92), (0.42, 0.68, 0.84)]
SOIL = [(0.50, 0.36, 0.28), (0.40, 0.28, 0.24)]
FLOWER = [(0.98, 0.78, 0.30), (0.93, 0.50, 0.22)]
LIGHT_DIR = Vector((-0.5, -0.75, 0.55))  # from the upper left and front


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


def leafy(p, rng, centre, rx, ry, rz, n, size, floor=0.0, tones=None, subdiv=3, core=True, pal=0):
    """A mound of leaf clumps: a hidden core, then scallops over its skin, lit on the upper left and deep low on the right."""
    if core:
        for _ in range(max(3, n // 5)):
            p.blob((centre[0] + rng.uniform(-.5, .5) * rx, centre[1], max(floor + size, centre[2] + rng.uniform(-.4, .3) * rz)),
                   size * 1.5, pal, 1, squash=(1, 1, 0.9), subdiv=subdiv)
    for _ in range(n):
        a = rng.uniform(0, math.tau)
        b = math.acos(rng.uniform(-0.25, 1))
        x = centre[0] + math.cos(a) * math.sin(b) * rx
        y = centre[1] + math.sin(a) * math.sin(b) * ry
        z = centre[2] + math.cos(b) * rz
        z = max(z, floor + size * 0.5)
        k = rng.uniform(0.6, 1.1) * size
        lit = (-(x - centre[0]) / max(rx, 1e-3)) * 0.5 + ((z - centre[2]) / max(rz, 1e-3)) * 0.6 - (y - centre[1]) / max(ry, 1e-3) * 0.15
        lit += rng.uniform(-0.28, 0.28)
        tone = 0 if lit > 0.42 else (2 if lit < -0.05 else 1)
        if tones:
            tone = rng.choice(tones)
        p.blob((x, y, z), k, pal, tone, squash=(1, 1, 0.8), subdiv=subdiv)


def build_bush(name, seed, wide, tall, n):
    rng = random.Random(seed)
    p = Prop(name, [LEAF])
    leafy(p, rng, (0, 0, tall * 0.5), wide * 0.5, wide * 0.3, tall * 0.5, n * 2, wide * 0.11, floor=0.0)
    return p.finish(0.035)


def build_hedge(name, seed):
    rng = random.Random(seed)
    p = Prop(name, [LEAF])
    for i in range(7):
        x = (i - 3) * 0.55
        leafy(p, rng, (x, 0, 0.5), 0.34, 0.22, 0.42, 12, 0.17, floor=0.0)
    return p.finish(0.035)


def build_tree(name, seed):
    rng = random.Random(seed)
    p = Prop(name, [LEAF, BARK])
    p.cyl((0, 0, 0.8), 0.28, 0.16, 1.6, palette=1, tone=0, segs=14)
    p.cyl((0, 0, 0.1), 0.42, 0.26, 0.22, palette=1, tone=1, segs=14)
    p.cyl((-0.3, 0, 1.75), 0.08, 0.04, 0.9, palette=1, tone=1, segs=8, rot=(0, math.radians(-30), 0))
    p.cyl((0.3, 0, 1.72), 0.08, 0.04, 0.85, palette=1, tone=0, segs=8, rot=(0, math.radians(32), 0))
    leafy(p, rng, (0, 0, 2.6), 1.45, 0.95, 1.05, 90, 0.3, floor=1.5)
    leafy(p, rng, (-0.5, 0.1, 3.0), 0.75, 0.45, 0.5, 26, 0.24, floor=1.9, core=False)
    return p.finish(0.04)


def build_stones(name, seed):
    rng = random.Random(seed)
    p = Prop(name, [STONE])
    for i, (x, y, r) in enumerate(((0, 0, 0.5), (1.15, 0.28, 0.42), (2.2, -0.18, 0.46))):
        p.cyl((x, y, 0.08), r, r * 0.92, 0.16, palette=0, tone=i % 2, segs=11)
    return p.finish(0.025)


def build_birdbath(name, seed):
    p = Prop(name, [STONE, WATER])
    p.cyl((0, 0, 0.1), 0.42, 0.34, 0.2, 0, 1, segs=16)
    p.cyl((0, 0, 0.62), 0.14, 0.2, 0.85, 0, 0, segs=14)
    p.cyl((0, 0, 1.12), 0.2, 0.62, 0.22, 0, 1, segs=18)
    p.cyl((0, 0, 1.29), 0.6, 0.56, 0.12, 0, 0, segs=20)
    p.cyl((0, 0, 1.32), 0.5, 0.5, 0.08, 1, 0, segs=20)
    return p.finish(0.03)


def build_barrow(name, seed):
    rng = random.Random(seed)
    p = Prop(name, [RED, METAL, SOIL, LEAF, FLOWER])
    # tray: a tapered tub; a wheel; two handles and legs; soil with a clump of plants
    p.box((0, 0, 0.62), (1.2, 0.7, 0.4), 0, 0, bevel=0.07)
    p.box((0.05, 0, 0.84), (1.05, 0.56, 0.06), 2, 0, bevel=0.02)
    for sx in (-1, 1):
        p.box((-0.3, sx * 0.3, 0.38), (0.9, 0.06, 0.06), 1, 1, rot=(0, math.radians(-10), 0), bevel=0.01)
        p.cyl((0.35, sx * 0.3, 0.22), 0.05, 0.05, 0.45, 1, 0, rot=(0, math.radians(0), 0), segs=6)
    wheel = p.cyl((0.78, 0, 0.3), 0.3, 0.3, 0.14, 1, 1, segs=18, rot=(math.radians(90), 0, 0))
    p.cyl((0.78, 0, 0.3), 0.1, 0.1, 0.2, 1, 0, segs=10, rot=(math.radians(90), 0, 0))
    for sx in (-1, 1):
        p.box((-1.0, sx * 0.3, 0.52), (0.7, 0.05, 0.05), 1, 0, rot=(0, math.radians(14), 0), bevel=0.01)
    leafy(p, rng, (0.0, 0, 1.0), 0.4, 0.2, 0.22, 10, 0.13, floor=0.85, tones=(0, 1), subdiv=2, pal=3)
    for i in range(6):
        p.blob((rng.uniform(-0.4, 0.4), rng.uniform(-0.15, 0.15), 1.2 + rng.uniform(0, 0.14)), 0.075, 4, i % 2)
    return p.finish(0.03)


def build_fartrees(name, seed):
    """A hazy tree line: round crowns with no trunks showing, one soft shade (the stage hazes them blue)."""
    rng = random.Random(seed)
    p = Prop(name, [LEAF])
    for i, (x, r) in enumerate(((-2.6, 0.9), (-1.2, 1.15), (0.2, 0.8), (1.4, 1.2), (2.7, 0.95))):
        leafy(p, rng, (x, 0, r), r * 0.9, 0.4, r * 0.8, 12, r * 0.3, floor=0.0, tones=(1, 2), subdiv=2)
    return p.finish(0.0001)


BUILDERS = {
    'bush_a': lambda: build_bush('bush_a', 5, 3.0, 1.9, 22),
    'bush_b': lambda: build_bush('bush_b', 9, 3.6, 1.5, 24),
    'bush_c': lambda: build_bush('bush_c', 13, 2.2, 1.6, 15),
    'hedge': lambda: build_hedge('hedge', 21),
    'tree': lambda: build_tree('tree', 3),
    'stones': lambda: build_stones('stones', 1),
    'birdbath': lambda: build_birdbath('birdbath', 1),
    'barrow': lambda: build_barrow('barrow', 4),
    'fartrees': lambda: build_fartrees('fartrees', 8),
}
# Render size in px of the longest side, and the look down in degrees.
SIZES = {'bush_a': 760, 'bush_b': 760, 'bush_c': 560, 'hedge': 900, 'tree': 900, 'stones': 360, 'birdbath': 420,
         'barrow': 560, 'fartrees': 900}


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


def main():
    os.makedirs(OUT, exist_ok=True)
    names = ONLY or list(BUILDERS)
    for name in names:
        reset()
        cam = scene_setup()
        sun = bpy.data.lights.new('sun', 'SUN')
        so = bpy.data.objects.new('sun', sun)
        bpy.context.scene.collection.objects.link(so)
        ob = BUILDERS[name]()
        ob.rotation_euler = (0, 0, 0)
        # Light follows the toon's diffuse: from the upper left and front.
        d = LIGHT_DIR.normalized()
        so.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        so.location = (-4, -6, 8)
        sun.energy = 3.0
        render(name, ob, cam, SIZES[name])
        print('rendered', name, flush=True)


main()
