"""Shared kit of the 3D props that stand where a painted picture did (the cage, the padlock, the chest).

A prop is drawn like a creature, in the pixels of its painting (x right, y DOWN, z toward the eye), but on
a canvas of any shape: `mid` is the canvas's middle and `unit` how many of its px are one unit across.
`limb_<part>` is the point a part swings about; which parts show in which state is in their names
(`ok_`, `hit_`, `sad_`, `wind_`: src/r3d/creatures/creatureShape.ts).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F401,F403


class Prop(Creature):
    def __init__(self, ident, width, height, unit):
        super().__init__(ident)
        self.mid, self.unit = (width / 2, height / 2), unit
        self.muzzle = (*self.mid, 0.0)

    def _own(self, p):
        return ((p[0] - self.mid[0]) / self.unit, -p[2] / self.unit, (self.mid[1] - p[1]) / self.unit)
