"""What the caged singers share: sunglasses, a happy and a weeping face, a gold chain, feet.

`ok_` parts show while a singer plays, `sad_` ones while it waits to be woken (creatures.data.ts, FACES).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CHAIN, TEAR = '#f2c14b', '#8ed3f2'


class Singer(Creature):
    def shades(self, part, x, y, z, w, turn=0.0, frame=INK):
        """Dark glasses, `w` across, their middle at (x, y, z)."""
        here = self._in
        self.part(part)
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        for k in (-1, 1):
            dx = k * w * 0.27
            at = (x + dx * c, y + dx * s, z)
            self.box(at, (w * 0.46, w * 0.27, 9), frame, 2.5, (0, 0, turn))
            self.box((at[0], at[1] + 1, z + 5), (w * 0.35, w * 0.17, 3), '#454a72', 0, (0, 0, turn))
            self.box((at[0] - w * 0.06, at[1] - 2, z + 7), (w * 0.05, w * 0.15, 2), '#c9d3ee', 0, (0, 0, turn + 24))
            self.tube([(x + k * w * 0.5 * c, y + k * w * 0.5 * s - 2, z, 3.4), (x + k * w * 0.52, y - 2, z - w * 0.34, 3)], frame, 4)
        self.box((x, y - 3, z), (w * 0.16, 7, 7), frame, 0, (0, 0, turn))
        self.part(here)

    def weep(self, on, spots, r, brow, iris=INK):
        """Big wet eyes, brows up in the middle, and tears down the cheeks."""
        here = self._in
        self.part('sad_face')
        mid = sum(x for x, _ in spots) / len(spots)
        for x, y in spots:
            k = -1 if x < mid else 1
            p = on.front(x, y, -r * 0.25)
            self.ball(p, (r, r * 1.12, r * 0.55), WHITE, 9, 5)
            f = p[2] + r * 0.42
            self.ball((x - k * r * 0.08, y + r * 0.1, f), (r * 0.7, r * 0.8, r * 0.26), iris, 8, 4)
            if iris != INK:
                self.ball((x - k * r * 0.08, y + r * 0.1, f + r * 0.12), (r * 0.44, r * 0.54, r * 0.24), INK, 7, 4)
            self.ball((x - r * 0.24, y - r * 0.3, f + r * 0.3), r * 0.24, WHITE, 5, 3)
            self.ball((x + r * 0.22, y + r * 0.36, f + r * 0.28), r * 0.13, WHITE, 4, 3)
            self.box((x, y - r * 1.3, f + 1), (r * 1.7, r * 0.34, r * 0.4), brow, 0, (0, 0, k * 22))
            q = on.front(x + k * r * 0.5, y + r * 1.5, 0)
            self.tube([(x + k * r * 0.45, y + r * 0.95, f, r * 0.16), (q[0], q[1], max(q[2], f - r * 0.4) + 2, r * 0.3)], TEAR, 5)
        self.part(here)

    def chain(self, x, y, z, rx, rz, drop, n=11, r=4.4):
        """A gold chain round a neck, hanging lower at the front."""
        self.tube([(x + math.sin(a) * rx, y + math.cos(a) * drop, z + math.cos(a) * rz, r * (1.25 if j % 2 else 0.8))
                   for j, a in enumerate(2 * math.pi * j / n for j in range(n))], CHAIN, 4, 1.0, True)

    def brows(self, on, spots, w, colour, part='ok_face', tilt=18):
        """Cheeky brows, down toward the middle."""
        here = self._in
        self.part(part)
        mid = sum(x for x, _ in spots) / len(spots)
        for x, y in spots:
            self.box(on.front(x, y, 1), (w, w * 0.28, 6), colour, 0, (0, 0, -tilt if x > mid else tilt))
        self.part(here)
