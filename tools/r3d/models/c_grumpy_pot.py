"""A grumpy terracotta flowerpot with a seedling, arms and legs."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CLAY, CLAY_DK, SOIL, LEAF, LEAF_DK, BOOT = '#b6aca4', '#8e857e', '#4a3a30', '#6fae4f', '#4d8a3c', '#8a6f58'
m = Creature('grumpy_pot').part('body')
m.lathe(128, [(92, 66), (96, 72), (108, 72), (112, 64), (150, 58), (186, 44), (192, 40)], lambda i, j: CLAY_DK if i in (1, 2) else CLAY, 20, 0, 1.0, 0.04)
m.ball((128, 98, 0), (60, 8, 58), SOIL, 10, 5)
m.tube(spline([(128, 98, 0, 4), (128, 70, 2, 4), (130, 52, 4, 3.4)], 4), LEAF_DK, 6)
for s in (-1, 1):
    m.ball((128 + s * 24, 52, 4), (24, 9, 9), LEAF, 8, 4, turn=-s * 18)
face = Egg((128, 142, 0), (60, 52, 58))
m.eyes(face, [(106, 132), (150, 132)], 13, look=(0, 2))
m.part('ok_face')
for s in (-1, 1):
    m.box((128 + s * 22, 118, 58), (30, 6, 4), INK, 1.5, (0, 0, s * 22))
m.tube(spline([(110, 166, 52, 2.4), (128, 158, 58, 2.4), (146, 166, 52, 2.4)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(108, 162, 52, 2.4), (128, 168, 58, 2.4), (148, 162, 52, 2.4)], 4), INK, 4)
m.part('body')
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 58, 140, 0)
    m.tube(spline([(128 + s * 58, 140, 0, 6), (128 + s * 84, 158, 8, 6), (128 + s * 98, 178, 12, 6)], 5), CLAY_DK, 6)
    m.ball((128 + s * 100, 182, 12), 9, CLAY, 7, 4)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 24, 188, 0)
    m.tube([(128 + s * 24, 188, 0, 6), (128 + s * 28, 222, 4, 6)], CLAY_DK, 6)
    m.ball((128 + s * 32, 232, 12), (17, 10, 22), BOOT, 7, 4)
finish(m)
