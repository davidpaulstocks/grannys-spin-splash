"""The Funfair diorama's pop-up flats (run inside Blender by `node tools/r3d/build-models.mjs funfair_stage`).

Each painted cut-out (tools/r3d/diorama/worlds/make_funfair.py) becomes a card: a front to paint on and an edge as
thick as mounting board. The game's reader knows positions, normals and colours only, so a point's colour
carries its place in the atlas (red, green) and, in blue, which flat it is and whether it is the edge:
(flat * 2 + edge) / 255. Lengths are thousandths of the painting's px: x from the flat's middle, y up from
its foot, the front at z = 0. src/r3d/diorama/flats.ts reads this.
"""
import json
import os
import sys

import bpy
from mathutils.geometry import tessellate_polygon

THICK = 0.014
HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, '..', 'worlds', 'funfair_cuts.json')) as f:
    DATA = json.load(f)
SIZE = DATA['atlas']


def build(name, number, cut):
    x0, y0, w, h = cut['box']
    unit = 1 / (cut['scale'] * 1000)
    verts, faces, cols = [], [], []

    def point(p, z, edge):
        verts.append(((p[0] - x0 - w / 2) * unit, (y0 + h - p[1]) * unit, z))
        cols.append((p[0] / SIZE, p[1] / SIZE, (number * 2 + edge) / 255, 1))
        return len(verts) - 1
    # The edge first: the front is painted over it.
    for loop in cut['edges']:
        n = len(loop)
        for i in range(n):
            a, b = loop[i], loop[(i + 1) % n]
            q = [point(a, 0, 1), point(b, 0, 1), point(b, -THICK, 1), point(a, -THICK, 1)]
            faces.append(q)
    for loop in cut['loops']:
        ids = [point(p, 0, 0) for p in loop]
        for t in tessellate_polygon([[(p[0], -p[1], 0) for p in loop]]):
            a, b, c = (loop[i] for i in t)
            turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            faces.append([ids[i] for i in (t if turn < 0 else t[::-1])])
    mesh = bpy.data.meshes.new(name)
    # Blender's own up is z; the exporter turns it back.
    mesh.from_pydata([(x, -z, y) for x, y, z in verts], [], faces)
    layer = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols):
        layer.data[i].color = c
    mesh.color_attributes.active_color = layer
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)


bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
for number, name in enumerate(sorted(n for n in DATA['cuts'] if DATA['cuts'][n]['loops'])):
    build(name, number, DATA['cuts'][name])
bpy.ops.export_scene.gltf(filepath=os.path.abspath(sys.argv[sys.argv.index('--') + 1]), export_format='GLB', export_yup=True,
                          export_normals=True, export_texcoords=False, export_materials='NONE', export_vertex_color='ACTIVE',
                          export_animations=False, export_cameras=False, export_lights=False)
