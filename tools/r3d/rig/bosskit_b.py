"""What Jack Snap and Ringmaster Grimm share on top of the rig kit: paint that lies on a face, a white glove,
dizzy eyes that slide out of the head (a packed clip keeps no scale, so a face changes by moving its parts in
and out of the skull), and turns about any line."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403
from mathutils import Matrix, Vector  # noqa: E402

GLOVE, GLOVE_DK, LIP, MOUTH, TOOTH = '#fbfaf5', '#d3d3e0', '#c23a35', '#4a1420', '#fff6dc'
#: Pixels of the picture to the clips' hundredths of the box.
PX = 100 / 256


class BossModel(RigModel):
    def decal(self, on, line, colour, out=0.8, rows=2):
        """Paint on an egg: `line` is (x, top y, bottom y) from left to right; it follows the curve."""
        grid = [[on.front(x, t + (b - t) * r / rows, out) for r in range(rows + 1)] for x, t, b in line]
        verts = [p for col in grid for p in col]
        n, faces = rows + 1, []
        for i in range(len(line) - 1):
            for r in range(rows):
                a, b, c, d = i * n + r, (i + 1) * n + r, (i + 1) * n + r + 1, i * n + r + 1
                faces.append([a, d, c, b])
        self._add(verts, faces, colour if isinstance(colour, list) else [colour] * len(faces))

    def lie(self, on, pts, colour, thick, sides=4, out=0.4):
        """A painted line through picture points on an egg."""
        self.tube([(*on.front(x, y, out), thick if len(q) < 1 else q[0]) for x, y, *q in pts], colour, sides)

    def spiral_eye(self, on, x, y, r, back):
        """A goggling eye with a spiral, sunk `back` px inside the skull."""
        px, py, pz = on.front(x, y, -r * 0.2 - back)
        self.ball((px, py, pz), (r, r * 1.05, r * 0.5), '#eef3f6', 9, 4)
        pts = []
        for i in range(12):
            a = i / 11 * math.pi * 3.5
            k = r * (0.12 + 0.72 * i / 11)
            pts.append((px + math.sin(a) * k, py - math.cos(a) * k, pz + r * 0.5 * math.sqrt(max(0.05, 1 - (k / r) ** 2)) + 0.5, 1.25))
        self.tube(pts, INK, 3)

    def turned(self, at, axis, rows, colour, segs=14):
        """Turned about any line from `at` along `axis`: `rows` of (how far along, radius)."""
        o, d = Vector(at), Vector(axis).normalized()
        u = d.cross(Vector((0, 1, 0))).normalized()
        w = d.cross(u)
        self.rings([[tuple(o + d * t)] if r <= 0 else
                    [tuple(o + d * t + (u * math.cos(a) + w * math.sin(a)) * r) for a in (2 * math.pi * j / segs for j in range(segs))]
                    for t, r in rows], colour)

    def glove(self, wrist, palm, fan=(-52, -24, 2, 28), thumb=70, size=1.0, curl=5.0, s=1, long=17.0):
        """A white glove: a rolled cuff at `wrist`, a palm, four fingers fanned (degrees off the arm's line) and a thumb."""
        w, p = Vector(wrist), Vector(palm)
        d = (p - w).normalized()
        side = Vector((-d.y, d.x, 0)).normalized()
        front = d.cross(side)
        ring = []
        for j in range(7):
            a = 2 * math.pi * j / 7
            ring.append((*(w + (side * math.cos(a) + front * math.sin(a)) * 7.2 * size), 3.2 * size))
        self.tube(ring, GLOVE, 4, 1.0, True)
        self.ball(tuple(p), (9.4 * size, 9.8 * size, 7 * size), GLOVE, 8, 4)
        for a, l, r in [(f, long, 3.5) for f in fan] + [(thumb * s, long * 0.72, 3.7)]:
            t = math.radians(a)
            u = d * math.cos(t) + side * math.sin(t)
            b = p + u * 6 * size
            e = p + u * (6 + l) * size + Vector((0, 0, curl * size))
            self.tube([(*b, r * size), (*e, r * 0.92 * size)], GLOVE, 5)


class Face:
    """A turned solid read as an egg is: `front(x, y, out)`."""

    def __init__(self, lathe):
        self.lathe = lathe

    def front(self, x, y, out=0.0):
        return self.lathe.front(x, y, -out)


def about(axis, deg):
    """A turn of `deg` about a line (Blender's axes: x right, y away from the eye, z up) as the clips' three angles."""
    e = Matrix.Rotation(math.radians(deg), 3, Vector(axis).normalized()).to_euler('XYZ')
    return tuple(math.degrees(a) for a in e)


def over(*poses):
    """Several poses laid together: turns and shifts add up."""
    out = {}
    for p in poses:
        for n, v in p.items():
            v = tuple(v) + (0,) * (6 - len(v))
            out[n] = tuple(a + b for a, b in zip(out[n], v)) if n in out else v
    return out


def ends(module_build, bones, clips, ident):
    """The end of every rig's script."""
    module_build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), bones, clips)
