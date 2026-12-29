"""Sponge knight: a yellow sponge with a colander for a helmet, a saucepan-lid shield and red shoes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403


class Flat:
    def __init__(self, z):
        self.z = z

    def front(self, x, y, out=0.0):
        return (x, y, self.z + out)


SPONGE, HOLE, STEEL_B, STEEL_L = '#f2d04a', '#d0a728', '#aeb7c4~gold', '#d5dbe4'
m = Creature('sponge_knight').part('body')
m.box((124, 134, 0), (92, 100, 58), SPONGE, 8)
for x, y, r in ((98, 108, 6), (146, 122, 5), (104, 160, 7), (152, 170, 5), (86, 140, 4), (142, 100, 4)):
    m.ball((x, y, 32), (r, r * 0.8, 3), HOLE, 5, 3)
face = Flat(31)
m.eyes(face, ((106, 116), (142, 116)), 12, (-2, 1), 0.55, skin='#dcb838')
m.smile(face, 126, 148, 14, 7, INK, 2.8)
# The colander helmet.
m.lathe(124, [(38, 6), (46, 34), (62, 50), (82, 58)], STEEL_B, 10, 0, 1.0)
m.tube(spline([(66, 82, 0, 4), (124, 86, 20, 5), (182, 82, 0, 4)], 6), STEEL_L, 5)
for i in range(7):
    a = i * 0.9
    m.ball((124 + (i - 3) * 14, 66 - abs(i - 3) * 3, 36 - abs(i - 3) * 6), 3.2, '#566074', 4, 3)
m.tube(spline([(180, 60, 0, 3), (196, 78, 0, 5), (190, 116, 0, 4)], 4), STEEL_L, 4)
# Shield on the left arm.
m.limb('arm_l', 78, 142, 14)
m.tube(spline([(78, 142, 14, 8), (60, 156, 26, 7), (62, 172, 34, 7)], 4), SPONGE, 5)
m.ball((50, 168, 38), (36, 40, 7), STEEL_B, 10, 5)
m.ball((50, 168, 44), (11, 11, 4), STEEL_L, 7, 4)
m.limb('arm_r', 170, 142, 14)
m.tube(spline([(170, 142, 14, 8), (196, 150, 24, 7), (214, 132, 26, 7)], 5), SPONGE, 5)
for s in (-1, 1):
    m.limb('leg_l' if s < 0 else 'leg_r', 124 + s * 24, 184, 10)
    m.tube([(124 + s * 24, 184, 10, 8), (124 + s * 26, 224, 18, 7)], '#e8c244', 5)
    m.ball((124 + s * 30, 238, 30), (20, 10, 24), '#d6423f', 6, 4)
finish(m)
