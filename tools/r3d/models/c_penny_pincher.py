"""Penny pincher: a brown clasp purse with a scowl, a gold coin in two claws and eight spidery legs."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

LEATHER, LEATHER_D, LEG = '#8a4c34~leather', '#6e3a28~leather', '#a05a3c'
m = Creature('penny_pincher').part('body')
body = m.egg((128, 138, 0), (98, 70, 50), LEATHER, 10, 7)
m.ball((128, 160, 28), (74, 40, 22), LEATHER_D, 8, 5)
# The clasp: a brass bar over the top with two knobs.
m.tube(spline([(50, 90, 18, 6), (92, 66, 24, 7), (164, 66, 24, 7), (206, 90, 18, 6)], 6), GOLD, 6)
for x in (110, 146):
    m.ball((x, 56, 26), 10, GOLD, 8, 5)
m.eyes(body, ((98, 126), (158, 126)), 14, (-3, 1), 0.7, skin=LEATHER_D)
m.smile(body, 128, 160, 30, 12, INK, 3)
m.part('ok_face')
m.box((120, 163, 48), (20, 5, 4), WHITE, 1.2)
m.part('body')
for s in (-1, 1):
    m.limb('arm_l' if s < 0 else 'arm_r', 128 + s * 62, 160, 30)
    m.tube(spline([(128 + s * 62, 160, 30, 8), (128 + s * 70, 182, 46, 7), (128 + s * 42, 188, 62, 6)], 5), LEG, 5)
m.ball((140, 184, 66), (30, 30, 8), '#f2c548~gold', 10, 5)
m.ball((140, 184, 72), (20, 20, 3), '#eab84e~gold', 10, 4)
for s in (-1, 1):
    for i in range(4):
        x0 = 128 + s * (30 + i * 12)
        m.tube(spline([(x0, 182, 4, 4.4), (x0 + s * (24 + i * 4), 204 - i * 4, 14, 3.6), (x0 + s * (40 + i * 8), 232, 22, 3)], 3), LEG, 3)
finish(m)
