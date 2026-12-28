"""Models and renders the Carnival's stand-in pictures (run in Blender by build.sh; no AI, no download).

    Blender --background --factory-startup --python tools/standins/render_standins.py -- OUT [name ...]

Every surface is painted by one shader (`paint`): the light's angle goes through a colour ramp of washes
with a noise that makes the wash edges wander, creases darken (ambient occlusion) and a soft highlight sits
toward the light. No lamps. `finish.py` then adds the paper grain and the Ink line.
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT, ONLY = ARGS[0], set(ARGS[1:])
LIGHT = Vector((-0.55, -0.62, 0.8)).normalized()
HALF = (LIGHT + Vector((0, -1, 0))).normalized()


def rgb(hexa):
    v = [int(hexa[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (1,)


def reset(w, h):
    """A clean scene seen straight on."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising = 48, False
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.type = 'ORTHO'
    cam.location, cam.rotation_euler = (0, -20, 0), (math.pi / 2, 0, 0)
    s.collection.objects.link(cam)
    s.camera = cam


def paint(name, stops, noise=0.16, scale=1.6, ao=0.45, ao_col='56608f', ao_far=0.5, gloss=0.0, glint='ffffff', rise=0.0):
    """The painted look: `stops` = [(0..1 dark to lit, hex)]."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    new = t.nodes.new
    link = t.links.new

    def maths(op, a, b, clamp=False):
        n = new('ShaderNodeMath')
        n.operation, n.use_clamp = op, clamp
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                link(v, n.inputs[i])
        return n.outputs[0]

    geo = new('ShaderNodeNewGeometry')

    def dot(v):
        n = new('ShaderNodeVectorMath')
        n.operation = 'DOT_PRODUCT'
        link(geo.outputs['Normal'], n.inputs[0])
        n.inputs[1].default_value = v
        return n.outputs['Value']

    nz = new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = scale, 5
    link(geo.outputs['Position'], nz.inputs['Vector'])
    wander = maths('MULTIPLY', maths('SUBTRACT', nz.outputs['Fac'], 0.5), noise * 2)
    # `rise`: higher up is lighter, whichever way it faces (a cloud's sunlit crown and shaded belly).
    split = new('ShaderNodeSeparateXYZ')
    link(geo.outputs['Position'], split.inputs[0])
    lift = maths('ADD', maths('MULTIPLY', split.outputs['Z'], rise), 0.5 - rise * 0.15)
    lit = maths('ADD', maths('ADD', maths('MULTIPLY', dot(LIGHT), 0.5), lift), wander, True)
    ramp = new('ShaderNodeValToRGB')
    e = ramp.color_ramp.elements
    while len(e) < len(stops):
        e.new(0.5)
    for el, (at, col) in zip(e, stops):
        el.position, el.color = at, rgb(col)
    link(lit, ramp.inputs['Fac'])
    occ = new('ShaderNodeAmbientOcclusion')
    occ.inputs['Distance'].default_value, occ.samples = ao_far, 16
    crease = maths('MULTIPLY', maths('SUBTRACT', 1, occ.outputs['AO']), ao, True)

    def mix(fac, a, col):
        n = new('ShaderNodeMixRGB')
        link(fac, n.inputs[0])
        link(a, n.inputs[1])
        n.inputs[2].default_value = rgb(col)
        return n.outputs[0]

    out = mix(crease, ramp.outputs[0], ao_col)
    if gloss:
        g = maths('SUBTRACT', maths('ADD', dot(HALF), maths('MULTIPLY', wander, 0.12)), 0.945)
        out = mix(maths('MULTIPLY', maths('MULTIPLY', g, 40, True), gloss), out, glint)
    em = new('ShaderNodeEmission')
    link(out, em.inputs[0])
    o = new('ShaderNodeOutputMaterial')
    link(em.outputs[0], o.inputs[0])
    return m


def smooth(o, m=None):
    if m:
        o.data.materials.clear()
        o.data.materials.append(m)
    if hasattr(o.data, 'polygons'):
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def ball(at, r, m, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=at, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    return smooth(o, m)


def tube(points, r, m, cyclic=False):
    c = bpy.data.curves.new('tube', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', r, 5
    s = c.splines.new('POLY')
    s.points.add(len(points) - 1)
    s.use_cyclic_u = cyclic
    for p, q in zip(s.points, points):
        p.co = (*q, 1)
    o = bpy.data.objects.new('tube', c)
    bpy.context.collection.objects.link(o)
    c.materials.append(m)
    return o


def skin(rows, mats, pick, closed=True):
    """A mesh over rings of points; `pick(row, side)` names each face's material."""
    n = len(rows[0])
    verts = [p for r in rows for p in r]
    faces, mi = [], []
    for i in range(len(rows) - 1):
        for j in range(n if closed else n - 1):
            k = (j + 1) % n
            faces.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
            mi.append(pick(i, j))
    me = bpy.data.meshes.new('skin')
    me.from_pydata(verts, [], faces)
    for m in mats:
        me.materials.append(m)
    for p, i in zip(me.polygons, mi):
        p.material_index, p.use_smooth = i, True
    me.validate()
    o = bpy.data.objects.new('skin', me)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return o


# -- clouds ------------------------------------------------------------------------------------------
FAIR = [(0.0, '7f9cc9'), (0.27, 'a9c6e6'), (0.42, 'd3e6f5'), (0.55, 'f6fafc'), (0.72, 'ffffff'), (0.88, 'fffdf7'), (1.0, 'fff4e2')]
RAINY = [(0.0, '4d5f90'), (0.27, '6d86b6'), (0.43, '9ab6da'), (0.57, 'cfe0f0'), (0.72, 'f6fafc'), (0.86, 'fffefb'), (1.0, 'fff4e2')]


def cloud(seed, stops, wide, lobes):
    """Cauliflower billows: big balls along a flat base, two generations of lesser ones budding from them, melted where they meet."""
    rnd = random.Random(seed)
    floor = -0.5

    def puff(x, y, z, r):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r, location=(x, y, max(z, floor + r * 0.62)))

    for x, z, r in lobes:
        x *= wide
        puff(x, 0, z, r)
        for i in range(6):
            a, b = (i / 5 * 1.3 - 0.15 + rnd.uniform(-0.06, 0.06)) * math.pi, rnd.uniform(0.0, 0.75)
            k = r * rnd.uniform(0.5, 0.7)
            q = (x + math.cos(a) * r * 0.74 * math.cos(b), -math.sin(b) * r * 0.9, z + math.sin(a) * r * 0.74 * math.cos(b))
            puff(*q, k)
            if i % 3 == 1:
                g, h = a + rnd.uniform(-0.7, 0.7), rnd.uniform(0.1, 0.8)
                puff(q[0] + math.cos(g) * k * 0.72, q[1] - math.sin(h) * k * 0.6, q[2] + math.sin(g) * k * 0.72, k * rnd.uniform(0.5, 0.68))
    bpy.ops.object.select_by_type(type='MESH')
    bpy.ops.object.join()
    o = bpy.context.object
    r = o.modifiers.new('melt', 'REMESH')
    r.mode, r.voxel_size = 'VOXEL', 0.022
    sm = o.modifiers.new('soft', 'SMOOTH')
    sm.factor, sm.iterations = 0.5, 22
    dark = '88a3d2' if stops is FAIR else '51629a'
    smooth(o, paint('cloud', stops, 0.09, 2.1, 0.8, dark, 0.34, rise=0.26))
    r.use_smooth_shade = True


CLOUDS = {
    'cloud_a': (3, FAIR, 1.0, [(-1.05, -0.2, 0.42), (-0.45, 0.12, 0.6), (0.3, 0.26, 0.66), (0.95, -0.08, 0.5), (0.0, -0.2, 0.5)]),
    'cloud_b': (8, FAIR, 1.05, [(-1.0, -0.12, 0.48), (-0.3, 0.3, 0.62), (0.42, 0.06, 0.58), (1.05, -0.22, 0.4), (0.1, -0.2, 0.48)]),
    'cloud_c': (15, FAIR, 1.0, [(-0.75, -0.05, 0.52), (0.05, 0.3, 0.7), (0.8, -0.05, 0.5), (0.0, -0.2, 0.5)]),
    'rain_a': (21, RAINY, 1.05, [(-1.05, -0.15, 0.45), (-0.5, 0.18, 0.6), (0.22, 0.32, 0.66), (0.92, 0.0, 0.52), (0.1, -0.2, 0.52)]),
    'rain_b': (34, RAINY, 1.0, [(-1.0, -0.05, 0.5), (-0.2, 0.28, 0.68), (0.55, 0.14, 0.6), (1.1, -0.2, 0.4), (0.0, -0.2, 0.5)]),
}

# -- the set pieces and the surprises ----------------------------------------------------------------
PAPER = {
    'pink': [(0.0, '8f2a68'), (0.35, 'd9488c'), (0.65, 'ff6ba8'), (0.9, 'ffa9cb'), (1.0, 'ffc9dc')],
    'gold': [(0.0, 'a35a16'), (0.35, 'e09a24'), (0.62, 'ffc93c'), (0.88, 'ffe38a'), (1.0, 'fff1ba')],
    'blue': [(0.0, '235a92'), (0.35, '3390c8'), (0.62, '4db3e5'), (0.9, '9bdaf5'), (1.0, 'c6ebfa')],
    'mint': [(0.0, '2c7a66'), (0.35, '51b28a'), (0.62, '7fd9a8'), (0.9, 'b9f0cf'), (1.0, 'd8f8e2')],
}
WHITE = [(0.0, '9aa6c4'), (0.4, 'd9deea'), (0.7, 'f7f4ec'), (1.0, 'fffdf6')]
INKY = [(0.0, '15172b'), (0.6, '1f2138'), (1.0, '3c4066')]
GOLD = [(0.0, '8a4413'), (0.25, 'c97a1c'), (0.48, 'f0ad2c'), (0.68, 'ffcf4a'), (0.88, 'ffe88f'), (1.0, 'fff6cc')]


def fringe(at, axis, r0, r1, length, rows, mats, start, sides=26, seed=0):
    """Tissue paper wound round a cone from `at` along `axis`: overlapping frills, each row its own colour, its edge cut."""
    rnd = random.Random(seed)
    axis = Vector(axis).normalized()
    u = axis.orthogonal().normalized()
    w = axis.cross(u)
    for i in range(rows):
        a, b = i / rows, (i + 1.35) / rows
        ra, rb = r0 + (r1 - r0) * a, (r0 + (r1 - r0) * min(1, b)) + 0.035
        ring = []
        for t, r in ((min(1.04, b), max(0.012, rb * 0.8)), (a, ra)):
            row = []
            for j in range(sides * 2):
                g = 2 * math.pi * j / (sides * 2)
                cut = 0.05 if (t == a and j % 2) else 0
                rr = r + (0.055 if t == a else 0) + rnd.uniform(-0.008, 0.008)
                p = Vector(at) + axis * (length * (t + cut)) + (u * math.cos(g) + w * math.sin(g)) * rr
                row.append(tuple(p))
            ring.append(row)
        k = (start + i) % len(mats)
        skin(ring, [mats[k]], lambda *_: 0)


def pinata():
    mats = [paint(k, v, 0.12, 5, 0.6, '4a2b5e', 0.2) for k, v in PAPER.items()]
    n = 7
    for i in range(n):
        a = math.pi / 2 + i * 2 * math.pi / n
        d = (math.cos(a), 0, math.sin(a))
        fringe(tuple(c * 0.56 for c in d), d, 0.34, 0.03, 0.64, 5, mats, i, seed=i)
    # The body: frilled rows of paper from the rim to the face.
    for i in range(6):
        a, b = math.radians(8 + i * 12), math.radians(8 + (i + 1.5) * 12)
        rows = []
        for t, lift in ((b, 0), (a, 0.05)):
            rows.append([(math.cos(g) * math.cos(t) * (0.74 + lift), -math.sin(t) * (0.74 + lift) * 0.8,
                          math.sin(g) * math.cos(t) * (0.74 + lift))
                         for g in (2 * math.pi * j / 72 + (0.03 if j % 2 and lift else 0) for j in range(72))])
        skin(rows, [mats[(i * 3 + 1) % 4]], lambda *_: 0)
    ball((0, -0.1, 0), 0.62, mats[1], (1, 0.86, 1))
    white, ink = paint('white', WHITE, 0.05, 3, 0.3), paint('ink', INKY, 0.03, 3, 0, gloss=0.0)
    for x in (-0.2, 0.2):
        ball((x, -0.62, 0.12), 0.155, white, (0.92, 0.5, 1.12))
        ball((x + 0.012, -0.7, 0.1), 0.085, ink, (0.95, 0.4, 1.1))
        ball((x - 0.02, -0.745, 0.145), 0.028, paint('glint', [(0, 'ffffff'), (1, 'ffffff')], 0, 1, 0), (1, 0.4, 1))
        ball((x * 2.05, -0.55, -0.1), 0.085, mats[0], (1.15, 0.35, 0.8))
    smile = [(0.23 * math.cos(g), -0.67 - 0.03 * math.sin(-g), -0.08 + 0.2 * math.sin(g)) for g in
             (math.pi + math.pi * i / 24 for i in range(25))]
    tube(smile, 0.026, ink)


def balloon():
    gold = paint('gold', GOLD, 0.09, 1.2, 0.3, '8a4413', 0.4)
    rows = []
    for i in range(41):
        t = math.pi * i / 40
        r = math.sin(t) * (1 - 0.13 * (1 - math.cos(t)) / 2 * 1.6)
        rows.append([(0.92 * max(r, 0.001) * math.cos(g), 0.92 * max(r, 0.001) * math.sin(g), 0.12 + 0.94 * math.cos(t))
                     for g in (2 * math.pi * j / 64 for j in range(64))])
    skin(rows, [gold], lambda *_: 0)
    knot = [[(r * math.cos(g), r * math.sin(g), z) for g in (2 * math.pi * j / 24 for j in range(24))]
            for z, r in ((-0.78, 0.03), (-0.86, 0.06), (-0.93, 0.14), (-0.95, 0.12))]
    skin(knot, [gold], lambda *_: 0)
    tube([(0.05 * math.sin(i * 0.42), 0, -0.93 - i * 0.02) for i in range(11)], 0.018, paint('string', PAPER['pink'], 0, 1, 0))
    # A window of sky on the lit shoulder, bent with the skin.
    w = paint('window', [(0, 'fff8dc'), (1, 'fffef6')], 0, 1, 0)
    for ta, tb, ga, gb in ((0.62, 1.12, 222, 250), (1.2, 1.32, 220, 232)):
        rows = []
        for i in range(9):
            t = ta + (tb - ta) * i / 8
            r = 0.937 * math.sin(t) * (1 - 0.13 * (1 - math.cos(t)) / 2 * 1.6)
            sq = 1 - 0.55 * abs(i / 4 - 1) ** 3
            mid, half = math.radians((ga + gb) / 2), math.radians((gb - ga) / 2) * sq
            rows.append([(r * math.cos(mid + half * (j / 6 - 1)), r * math.sin(mid + half * (j / 6 - 1)), 0.12 + 0.957 * math.cos(t))
                         for j in range(13)])
        skin(rows, [w], lambda *_: 0, False)


def crown():
    gold = paint('gold', GOLD, 0.1, 2.5, 0.5, '8a4413', 0.3, gloss=0.7, glint='fffbe6')
    inner = paint('inner', [(0, '7a3b12'), (0.5, 'b8701c'), (1, 'e0a030')], 0.1, 2, 0.5, '5a2a10')
    n, pts = 120, 5

    def at(g, z, r):
        return (r * math.cos(g), r * math.sin(g), z)

    def top(g):
        k = (g / (2 * math.pi) * pts + 0.25) % 1
        return 0.05 + 0.62 * (abs(k - 0.5) * 2) ** 1.25
    ring = [2 * math.pi * j / n for j in range(n)]
    lean = lambda z: 0.86 + 0.16 * (z + 0.5)
    rows = [[at(g, -0.5 + (top(g) + 0.5) * i / 14, lean(-0.5 + (top(g) + 0.5) * i / 14)) for g in ring] for i in range(15)]
    o = skin(rows, [gold], lambda *_: 0)
    s = o.modifiers.new('thick', 'SOLIDIFY')
    s.thickness = 0.05
    back = skin([[(x * 0.93, y * 0.93, z - 0.01) for x, y, z in r] for r in rows], [inner], lambda *_: 0)
    parts = [o, back]
    for z in (-0.5, -0.24):
        parts.append(tube([at(g, z, lean(z) + 0.02) for g in ring], 0.05, gold, True))
    for i in range(pts):
        g = 2 * math.pi * (i + 0.75) / pts
        parts.append(ball(at(g, 0.74, lean(0.7)), 0.105, gold))
    gem = {k: paint('gem' + k, PAPER[k], 0.05, 3, 0.2, gloss=1.0) for k in ('pink', 'blue', 'mint')}
    for i, (deg, k) in enumerate(((270, 'pink'), (232, 'blue'), (308, 'mint'), (200, 'pink'), (340, 'pink'))):
        g = math.radians(deg)
        parts.append(ball(at(g, -0.37, lean(-0.37) + 0.03), 0.1 if i else 0.12, gem[k], (1, 1, 1.05)))
    pivot(parts, 0.3)


def hat():
    mats = [paint(k, PAPER[k], 0.1, 3, 0.45, '4a2b5e', 0.3) for k in ('pink', 'gold')]
    n, m = 240, 240
    rows = []
    for i in range(m + 1):
        z = -0.72 + 1.5 * i / m
        r = 0.62 * (1 - i / m) + 0.012
        rows.append([(r * math.cos(g), r * math.sin(g), z) for g in (2 * math.pi * j / n for j in range(n))])
    parts = [skin(rows, mats, lambda i, j: int(((i / m) * 4.2 + j / n) % 1 > 0.62))]
    mint = paint('mint', PAPER['mint'], 0.14, 6, 0.6, '2c7a66', 0.2)
    rnd = random.Random(5)
    parts.append(ball((0, 0, 0.78), 0.15, mint))
    for _ in range(70):
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
        parts.append(ball(tuple(v * 0.15 + Vector((0, 0, 0.78))), 0.055, mint))
    for j in range(22):
        g = 2 * math.pi * j / 22
        parts.append(ball((0.63 * math.cos(g), 0.63 * math.sin(g), -0.72), 0.085, mint))
    pivot(parts, 0.18)


def frame(w, h, margin=0.05):
    """Centres the eye on what was built and fits it in the picture."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE'):
            e = o.evaluated_get(dg)
            me = e.to_mesh()
            pts += [e.matrix_world @ v.co for v in me.vertices]
            e.to_mesh_clear()
    x0, x1 = min(p.x for p in pts), max(p.x for p in pts)
    z0, z1 = min(p.z for p in pts), max(p.z for p in pts)
    cam = bpy.context.scene.camera
    cam.location = ((x0 + x1) / 2, -20, (z0 + z1) / 2)
    unit = max((x1 - x0) / w, (z1 - z0) / h) * (1 + 2 * margin)
    cam.data.ortho_scale = unit * max(w, h)


def pivot(parts, tip):
    """Tips the whole thing toward the eye, so its top or its mouth shows."""
    e = bpy.data.objects.new('pivot', None)
    bpy.context.collection.objects.link(e)
    bpy.context.view_layer.update()
    for p in parts:
        p.parent = e
    e.rotation_euler = (tip, 0, 0)


JOBS = {k: (640, 400, lambda v=v: cloud(*v)) for k, v in CLOUDS.items()}
JOBS.update(pinata=(720, 720, pinata), balloon=(480, 640, balloon),
            crown=(480, 384, crown), hat=(384, 480, hat))
for name, (w, h, build) in JOBS.items():
    if ONLY and name not in ONLY:
        continue
    reset(w, h)
    build()
    frame(w, h)
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
