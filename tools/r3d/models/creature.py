"""Shared kit of the 3D creatures (run inside Blender by build-models.mjs).

A creature is drawn in the pixels of its painting (public/sprites/visitors/<id>.webp, 256 square: x right,
y DOWN) plus z toward the eye. It is modelled FACING THE EYE, and the game turns it the way it travels.
`export` puts the middle of the picture at 0 with the whole picture one unit across, y up.

Parts whose names start `ok_` show while it is happy, `hit_` once it is splashed. A part with a point
called `limb_<part>` swings about that point (how far is in src/r3d/creatures/creatures.data.ts).
"""
import math
import os
import sys

from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Model, finish  # noqa: E402,F401
from kit import *  # noqa: E402,F403

BOX = 256.0


class Egg:
    """An egg already added: tells where its front is, so a face can sit on it."""

    def __init__(self, at, r):
        self.at, self.r = at, r

    def front(self, x, y, out=0.0):
        rx, ry, rz = self.r
        k = 1 - ((x - self.at[0]) / rx) ** 2 - ((y - self.at[1]) / ry) ** 2
        return (x, y, self.at[2] + math.sqrt(max(0.0, k)) * rz + out)


class Creature(Model):
    def __init__(self, ident):
        super().__init__(ident, BOX, (0.5, 0.5))
        self.muzzle = (BOX / 2, BOX / 2, 0.0)

    def _own(self, p):
        return ((p[0] - BOX / 2) / BOX, -p[2] / BOX, (BOX / 2 - p[1]) / BOX)

    def limb(self, name, x, y, z=0.0):
        """What is added next swings about this point."""
        self.part(name)
        self.point('limb_' + name, x, y, z)
        return self

    def egg(self, at, r, colour, segs=12, rows=8):
        r = (r, r, r) if isinstance(r, (int, float)) else r
        self.ball(at, r, colour, segs, rows)
        return Egg(at, r)

    def eyes(self, on, spots, r, look=(0, 2), pupil=0.55, skin=None):
        """Two round eyes on a face: white, a pupil (ok_) and a dizzy cross (hit_). `skin`: a lid's colour, for a sly look."""
        here = self._in
        for n, (x, y) in enumerate(spots):
            self.part(here)
            p = on.front(x, y, -r * 0.2)
            self.ball(p, (r, r * 1.08, r * 0.55), WHITE, 8, 5)
            front = p[2] + r * 0.5
            self.part('ok_face')
            self.ball((x + look[0], y + look[1], front), (r * pupil, r * pupil * 1.1, r * 0.2), INK, 7, 4)
            self.ball((x + look[0] - r * 0.2, y + look[1] - r * 0.25, front + r * 0.18), r * 0.17, WHITE, 5, 3)
            if skin:
                tilt = 24 if n == 0 else -24
                self.box((x, y - r * 0.85, front - r * 0.1), (r * 2.3, r * 0.75, r * 0.7), skin, 1.5, (0, 0, tilt))
            self.part('hit_face')
            for turn in (45, -45):
                self.box((x, y, front), (r * 1.35, r * 0.3, r * 0.28), INK, 0, (0, 0, turn))
        self.part(here)

    def smile(self, on, x, y, w, drop, colour=INK, thick=2.4, part='ok_face'):
        """A drawn smile lying on a face."""
        here = self._in
        self.part(part)
        pts = []
        for i in range(5):
            k = i / 4 * 2 - 1
            p = on.front(x + k * w, y + drop * (1 - k * k), thick * 0.3)
            pts.append((*p, thick))
        self.tube(pts, colour, 4)
        self.part(here)

    def gape(self, on, x, y, w, h, teeth=False, part='ok_face', tongue='#ef8f96'):
        """An open mouth: a dark hollow, a tongue, and two front teeth if asked."""
        here = self._in
        self.part(part)
        z = on.front(x, y, 0)[2]
        self.ball((x, y, z), (w, h, 5), '#5c2430', 9, 4)
        self.ball((x, y + h * 0.45, z + 3), (w * 0.55, h * 0.42, 4), tongue, 6, 3)
        if teeth:
            self.box((x, y - h * 0.66, z + 5), (w * 0.62, h * 0.62, 4), WHITE, 1)
        self.part(here)

    def tufts(self, on, n, long, wide, colour, skip=None, lift=0.45, comb=(0, 1, 0)):
        """Locks of fur all over an egg, combed along `comb` (picture axes) and standing out by `lift`. `skip(nx, ny, nz)`: where none grow."""
        c, r = Vector(on.at), Vector(on.r)
        gold = math.pi * (3 - math.sqrt(5))
        for i in range(n):
            ny = 1 - 2 * (i + 0.5) / n
            k = math.sqrt(1 - ny * ny)
            out = Vector((math.cos(i * gold) * k, ny, math.sin(i * gold) * k))
            if skip and skip(*out):
                continue
            down = Vector(comb)
            along = down - out * down.dot(out)
            along = along.normalized() if along.length > 0.15 else Vector((out.z, 0, -out.x)).normalized()
            side = along.cross(out).normalized()
            size = 0.85 + 0.3 * ((i * 7) % 5) / 4
            root = c + Vector(a * b for a, b in zip(out, r)) * 0.96
            tip = root + (along + out * lift).normalized() * long * size
            back = root - along * long * 0.35 - out * 2
            ring = [back, root + side * wide * size / 2 - out * 3, root + out * wide * 0.22 + along * long * 0.1,
                    root - side * wide * size / 2 - out * 3]
            under = root - out * wide * 0.3
            shade = colour(i, ny) if callable(colour) else colour
            pts = [tuple(v) for v in (*ring, tip, under)]
            self.raw(pts, [(0, 1, 2), (0, 2, 3), (1, 4, 2), (2, 4, 3), (0, 5, 1), (0, 3, 5), (1, 5, 4), (3, 4, 5)], shade)
