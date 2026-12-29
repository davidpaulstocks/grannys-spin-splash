"""Plug imp: a cream wall plug with three brass prongs, a salute and a cheeky grin."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403


class Flat:
    """A flat front: where a face lies on a block."""

    def __init__(self, z):
        self.z = z

    def front(self, x, y, out=0.0):
        return (x, y, self.z + out)


CREAM, SHADE, BRASS, CORD = '#f1ead9', '#d9cfb8', GOLD, '#e8dfc9'
m = Creature('plug_imp').part('body')
m.box((112, 126, 0), (138, 130, 100), CREAM, 12)
m.box((112, 78, 0), (120, 28, 94), SHADE, 8)
# Three brass prongs standing out of the top.
for x, h in ((72, 74), (112, 84), (146, 76)):
    m.box((x, 66 - (h - 74) / 2 - 18, 0), (12, h, 9), BRASS, 2.5)
    m.ball((x, 22, 0), (7, 3, 4), BRASS, 5, 3)
face = Flat(48)
m.eyes(face, ((92, 120), (134, 120)), 15, (1, 1), 0.55, skin=SHADE)
m.smile(face, 114, 152, 22, 11, INK, 3.4)
m.part('ok_face')
m.box((114, 156, 52), (34, 7, 4), WHITE, 1.5)
# Arms: one saluting, one on the hip.
m.limb('arm_l', 52, 130, 0)
m.tube(spline([(52, 130, 4, 9), (36, 118, 12, 8), (40, 96, 20, 8), (62, 86, 30, 8)], 5), CREAM, 6)
m.ball((64, 86, 31), 9, CREAM, 6, 4)
m.limb('arm_r', 172, 130, 0)
m.tube(spline([(172, 130, 4, 9), (194, 150, 12, 8), (176, 168, 20, 8)], 4), CREAM, 6)
for s in (-1, 1):
    m.tube([(112 + s * 24, 186, 0, 9), (112 + s * 24, 216, 4, 8)], CREAM, 6)
    m.ball((112 + s * 26, 230, 14), (16, 9, 20), CREAM, 7, 4)
m.tube(spline([(166, 190, -20, 4), (190, 200, -16, 4), (208, 190, -10, 4), (214, 204, -4, 4)], 8), CORD, 5)
finish(m)
