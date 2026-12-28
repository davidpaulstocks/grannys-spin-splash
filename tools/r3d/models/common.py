"""Shared kit of the 3D blasters (run inside Blender by build-models.mjs).

A model is drawn in the pixels of its painting (public/sprites/launchers/rig/<id>_a.webp: x right, y DOWN,
as read off the picture) plus z toward the eye, so it lies over the painting. `Model.export` turns that into
the launcher's own space of src/r3d/launcher/launcherPose.ts: the grip-end pivot (bottom middle of the
picture) at 0, the muzzle (the shot's seat) at y = 1, +z toward the eye.

Every solid is closed, every face has one flat colour, every point one smooth area-weighted normal, so the
toon ramp shades it cleanly and the swollen-back-face outline never tears at an edge.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *  # noqa: E402,F403

class Model:
    def __init__(self, ident, width, seat):
        """`width` of the painting, `seat` = the shot's place in it, as shares (newArt.data.ts)."""
        self.id, self.width = ident, width
        self.muzzle = (seat[0] * width, seat[1] * PIC_H, 0.0)
        self.parts, self.points = {}, {}
        self._in = 'body'
    # -- where things go -------------------------------------------------------------------------
    def part(self, name):
        """What is added next belongs to this named part."""
        self._in = name
        self.parts.setdefault(name, ([], [], []))
        return self
    def point(self, name, x, y, z=0.0):
        """A named empty at a picture point."""
        self.points[name] = (x, y, z)
    def raw(self, verts, faces, colours, closed=True):
        """Adds a mesh: `colours` one hex, or one a face. A closed one is turned to face outward."""
        if isinstance(colours, str):
            colours = [colours] * len(faces)
        if closed:
            bm = bmesh.new()
            vs = [bm.verts.new(v) for v in verts]
            fs = [bm.faces.new([vs[i] for i in f]) for f in faces]
            bmesh.ops.recalc_face_normals(bm, faces=fs)
            # Picture y runs down, which mirrors: an inside-out shell here is right side out in the model.
            if bm.calc_volume(signed=True) > 0:
                bmesh.ops.reverse_faces(bm, faces=fs)
            bm.verts.index_update()
            faces = [[v.index for v in f.verts] for f in fs]
            bm.free()
        self._add(verts, faces, colours)
    def _add(self, verts, faces, colours):
        self.parts.setdefault(self._in, ([], [], []))
        v, f, c = self.parts[self._in]
        n = len(v)
        v.extend(tuple(p) for p in verts)
        f.extend(tuple(i + n for i in q) for q in faces)
        c.extend(colours)

    def rings(self, rows, colour):
        """A closed skin over rings of points (each the same count; a ring of one is a pole). `colour`: hex or f(row, side)."""
        verts, start, faces, cols = [], [], [], []
        pick = colour if callable(colour) else (lambda i, j: colour)
        for r in rows:
            start.append(len(verts))
            verts.extend(r)
        for i, (a, b) in enumerate(zip(rows, rows[1:])):
            n = max(len(a), len(b))
            for j in range(n):
                k = (j + 1) % n
                p = start[i] + (j if len(a) > 1 else 0), start[i] + (k if len(a) > 1 else 0)
                q = start[i + 1] + (j if len(b) > 1 else 0), start[i + 1] + (k if len(b) > 1 else 0)
                face = [p[0], *([p[1]] if len(a) > 1 else []), *([q[1]] if len(b) > 1 else []), q[0]]
                faces.append(face)
                cols.append(pick(i, j))
        for end, i in ((0, 0), (-1, len(rows) - 2)):
            if len(rows[end]) > 1:
                s = start[end]
                faces.append([s + j for j in range(len(rows[end]))])
                cols.append(pick(i, 0))
        self.raw(verts, faces, cols)

    # -- solids ----------------------------------------------------------------------------------
    def lathe(self, cx, rows, colour, segs=20, cz=0.0, depth=1.0, ribs=0.0):
        """Turned about the upright line x = cx: `rows` of (y, radius), top to bottom. `ribs`: every other side sunk this share."""
        def ring(y, r):
            if r <= 0:
                return [(cx, y, cz)]
            out = []
            for j in range(segs):
                a = 2 * math.pi * j / segs
                k = r * (1 - (ribs if j % 2 else 0))
                out.append((cx + math.sin(a) * k, y, cz + math.cos(a) * k * depth))
            return out
        self.rings([ring(y, r) for y, r in rows], colour)
        return Lathe(cx, cz, rows, depth)

    def side_lathe(self, cy, rows, colour, segs=11, cz=0.0, mirror=None):
        """Turned about the level line y = cy: `rows` of (x, radius). `mirror`: also about picture x = mirror."""
        for flip in ((False, True) if mirror is not None else (False,)):
            out = []
            for x, r in rows:
                x = 2 * mirror - x if flip else x
                out.append([(x, cy, cz)] if r <= 0 else [
                    (x, cy + math.cos(2 * math.pi * j / segs) * r, cz + math.sin(2 * math.pi * j / segs) * r)
                    for j in range(segs)])
            self.rings(out, colour)

    def horn(self, cx, rows, colour, segs=22):
        """A bent horn: `rows` of (y, z, tilt degrees toward the eye, radius)."""
        out = []
        for y, z, tilt, r in rows:
            t = math.radians(tilt)
            if r <= 0:
                out.append([(cx, y, z)])
                continue
            out.append([(cx + math.sin(a) * r, y + math.cos(a) * r * math.sin(t), z + math.cos(a) * r * math.cos(t))
                        for a in (2 * math.pi * j / segs for j in range(segs))])
        self.rings(out, colour)

    def tube(self, pts, colour, sides=10, flat=1.0, loop=False):
        """A rod through `pts` of (x, y, z, radius), round-ended (`flat` squashes its depth). `loop` joins its ends."""
        ps = [Vector(p[:3]) for p in pts]
        n = len(ps)
        dirs = []
        for i in range(n):
            a = ps[(i - 1) % n] if loop or i else ps[i]
            b = ps[(i + 1) % n] if loop or i < n - 1 else ps[i]
            dirs.append((b - a).normalized())
        up = Vector((0, 0, 1)) if abs(dirs[0].z) < 0.9 else Vector((0, 1, 0))
        rows = []

        def ring(at, d, r):
            nonlocal up
            side = d.cross(up).normalized()
            up = side.cross(d).normalized()
            return [tuple(at + (side * math.cos(a) + up * math.sin(a) * flat) * r)
                    for a in (2 * math.pi * j / sides for j in range(sides))]
        body = [ring(p, d, q[3]) for p, d, q in zip(ps, dirs, pts)]
        if loop:
            verts = [v for r in body for v in r]
            faces, cols = [], []
            for i in range(n):
                for j in range(sides):
                    k, m = (j + 1) % sides, (i + 1) % n
                    faces.append([i * sides + j, i * sides + k, m * sides + k, m * sides + j])
                    cols.append(colour(i, j) if callable(colour) else colour)
            self.raw(verts, faces, cols)
            return
        def cap(at, d, r, sign):
            shrunk = [tuple(at + (Vector(v) - at) * 0.72 + d * sign * r * 0.62) for v in (body[0] if sign < 0 else body[-1])]
            return shrunk, [tuple(at + d * sign * r * 0.9)]
        h1, h0 = cap(ps[0], dirs[0], pts[0][3], -1)
        t1, t0 = cap(ps[-1], dirs[-1], pts[-1][3], 1)
        rows = [h0, h1, *body, t1, t0]
        self.rings(rows, (lambda i, j: colour(max(0, min(n - 2, i - 2)), j)) if callable(colour) else colour)

    def ball(self, at, r, colour, segs=12, rows=7, turn=0.0):
        """An egg at `at`, radii `r` = (x, y, z) or one number, turned `turn` degrees on the picture."""
        rx, ry, rz = (r, r, r) if isinstance(r, (int, float)) else r
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        out = []
        for i in range(rows + 1):
            t = math.pi * i / rows
            y, k = -math.cos(t) * ry, math.sin(t)
            if i in (0, rows):
                out.append([(at[0] - y * s, at[1] + y * c, at[2])])
                continue
            ring = []
            for j in range(segs):
                a = 2 * math.pi * j / segs
                x = math.sin(a) * k * rx
                ring.append((at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + math.cos(a) * k * rz))
            out.append(ring)
        self.rings(out, colour)

    def bubbles(self, on, spots, colour, shine=None):
        """Small domes standing out of a turned solid: `spots` of (x, y, r)."""
        for x, y, r in spots:
            at = on.front(x, y, r * 0.45)
            self.ball(at, r, colour, 8 if r > 6 else 6, 5 if r > 6 else 4)
            if shine and r > 6:
                self.ball((at[0] - r * 0.35, at[1] - r * 0.4, at[2] + r * 0.72), r * 0.26, shine, 5, 3)

    def solid(self, verts, faces, colour, bevel=0.0, segs=1):
        """A flat-sided solid with its edges bevelled by Blender. `colour` hex or f(normal) (model axes: y up)."""
        bm = bmesh.new()
        vs = [bm.verts.new(v) for v in verts]
        for f in faces:
            bm.faces.new([vs[i] for i in f])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if bevel:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=segs, profile=0.5,
                            affect='EDGES', clamp_overlap=True)
        bm.verts.index_update()
        bm.normal_update()
        out = [[v.index for v in f.verts] for f in bm.faces]
        cols = [colour((f.normal.x, -f.normal.y, f.normal.z)) if callable(colour) else colour for f in bm.faces]
        pts = [tuple(v.co) for v in bm.verts]
        bm.free()
        self.raw(pts, out, cols)

    def box(self, at, size, colour, bevel=3.0, turn=(0, 0, 0)):
        """A bevelled block, `turn` degrees about x, y, z."""
        m = Matrix.Rotation(math.radians(turn[2]), 3, 'Z') @ Matrix.Rotation(math.radians(turn[1]), 3, 'Y') \
            @ Matrix.Rotation(math.radians(turn[0]), 3, 'X')
        pts = [tuple(Vector(at) + m @ Vector((x * size[0] / 2, y * size[1] / 2, z * size[2] / 2)))
               for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        self.solid(pts, faces, colour, bevel)

    def plate(self, outline, thick, colour, bevel=1.5, mirror=None, swap=None):
        """A sheet `thick` px deep over picture points (x, y, z of its front). `mirror` adds its twin about that x.
        `swap` maps the points into the model another way (a fin standing on edge)."""
        for flip in ((False, True) if mirror is not None else (False,)):
            front = [((2 * mirror - x) if flip else x, y, z) for x, y, z in outline]
            back = [(x, y, z - thick) for x, y, z in front]
            if swap:
                front, back = [swap(*p) for p in front], [swap(*p) for p in back]
            n = len(front)
            faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
            faces += [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
            self.solid(front + back, faces, colour, bevel)

    def strip(self, a, b, width, colour, lift=0.6):
        """A painted line on a surface facing the eye, from a to b (x, y, z): one flat quad just above it."""
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        ox, oy = -dy / n * width / 2, dx / n * width / 2
        quad = [(a[0] + ox, a[1] + oy, a[2] + lift), (b[0] + ox, b[1] + oy, b[2] + lift),
                (b[0] - ox, b[1] - oy, b[2] + lift), (a[0] - ox, a[1] - oy, a[2] + lift)]
        self.disc(quad, colour)

    def disc(self, pts, colour):
        """One flat face over `pts`, turned to the eye."""
        area = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:] + pts[:1]))
        self._add(pts, [list(range(len(pts))) if area < 0 else list(range(len(pts)))[::-1]], [colour])

    def gauge(self, x, y, z, r, needle=38.0, segs=18, deep=10.0):
        """A round dial facing the eye: gold rim, white face, dark ticks, a red needle."""
        def ring(rr, zz):
            return [(x + math.sin(2 * math.pi * j / segs) * rr, y - math.cos(2 * math.pi * j / segs) * rr, zz)
                    for j in range(segs)]
        rows = [ring(r * 0.9, z - deep), ring(r, z - deep * 0.6), ring(r, z - 2), ring(r * 0.93, z),
                ring(r * 0.8, z), ring(r * 0.76, z - 3), [(x, y, z - 3)]]
        self.rings(rows, lambda i, j: WHITE if i >= 5 else (GOLD_DK if i in (0, 4) else GOLD))
        for k in range(-3, 4):
            a = math.radians(k * 42)
            red = RED if k == 3 else INK
            self.strip(*[(x + math.sin(a) * r * q, y - math.cos(a) * r * q, z - 2.8) for q in (0.52, 0.68)], r * 0.07, red)
        a = math.radians(needle)
        self.strip((x - math.sin(a) * r * 0.12, y + math.cos(a) * r * 0.12, z - 2),
                   (x + math.sin(a) * r * 0.52, y - math.cos(a) * r * 0.52, z - 2), r * 0.11, RED)
        self.ball((x, y, z - 2), (r * 0.14, r * 0.14, r * 0.12), RED, 6, 4)

    # -- the shot --------------------------------------------------------------------------------
    def ammo(self):
        """What is added next is the shot itself: 100 px are its radius, its middle is (0, 0), nose up."""
        return self.part('ammo')

    # -- out -------------------------------------------------------------------------------------
    def _own(self, p):
        """A picture point in Blender's axes (z up) of the launcher's own space."""
        unit = PIC_H - self.muzzle[1]
        x, y, z = (p[0] - self.muzzle[0]) / unit, (PIC_H - p[1]) / unit, p[2] / unit
        return (x, -z, y)

    def export(self, path):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        mat = bpy.data.materials.new('toon')
        for name, (verts, faces, cols) in self.parts.items():
            me = bpy.data.meshes.new(name)
            own = (lambda p: (p[0] / 100, -p[2] / 100, -p[1] / 100)) if name == 'ammo' else self._own
            me.from_pydata([own(v) for v in verts], [], faces)
            me.validate()
            me.update()
            attr = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
            for poly, hexa in zip(me.polygons, cols):
                poly.use_smooth = True
                for li in poly.loop_indices:
                    attr.data[li].color = lin(hexa)
            me.color_attributes.active_color = attr
            me.materials.append(mat)
            ob = bpy.data.objects.new(name, me)
            scene.collection.objects.link(ob)
            mod = ob.modifiers.new('normals', 'WEIGHTED_NORMAL')
            mod.mode, mod.weight, mod.keep_sharp = 'FACE_AREA', 50, False
        self.points.setdefault('muzzle', self.muzzle)
        for name, p in sorted(self.points.items()):
            ob = bpy.data.objects.new(name, None)
            ob.location = self._own(p)
            scene.collection.objects.link(ob)
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=True,
                                  export_normals=True, export_texcoords=False, export_materials='NONE',
                                  export_vertex_color='ACTIVE', export_animations=False, export_skins=False,
                                  export_morph=False, export_cameras=False, export_lights=False)
        if os.environ.get('R3D_LOOK'):
            import preview
            preview.shoot(self, os.environ['R3D_LOOK'])

def finish(model):
    """Writes the raw GLB where build-models.mjs asked (`blender -b --python x.py -- out.glb`)."""
    model.export(os.path.abspath(sys.argv[sys.argv.index('--') + 1]))
