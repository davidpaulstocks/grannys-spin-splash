"""Dust bunny: a round ball of grey fluff with floppy ears and a gappy grin."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

FUR, PALE, DARK, SKIN = '#bcbbc5', '#e2e1e8', '#a8a7b4', '#f6b0b4'
m = Creature('dust_bunny').part('body')
body = m.egg((128, 150, 0), (74, 82, 66), lambda i, j: PALE if i >= 4 and j in (0, 1, 10, 11) else FUR, 12, 8)
m.tufts(body, 32, 30, 31, lambda i, ny: (FUR, PALE, FUR, DARK)[i % 4],
        skip=lambda x, y, z: (z > 0.5 and -0.75 < y < 0.42) or y > 0.86)
for dx, dz, h in ((-7, 8, 44), (7, 6, 42)):
    m.tube([(128 + dx, 78, dz, 10), (128 + dx * 2.2, h + 8, dz + 5, 3)], PALE, 4)
for s in (-1, 1):
    x = 128 + s * 44
    m.ball((x - s * 6, 234, 26), (24, 13, 32), PALE, 7, 4)
m.ball((128, 196, -66), 24, WHITE, 7, 4)
for s, n in ((-1, 'ear_l'), (1, 'ear_r')):
    x = lambda dx: 128 + s * dx
    m.limb(n, x(28), 78, 0)
    ear = spline([(x(26), 82, 0, 13), (x(38), 44, 2, 17), (x(62), 20, 6, 18), (x(88), 30, 10, 21), (x(98), 62, 12, 15)], 5)
    m.tube(ear, FUR, 6, 0.55)
    m.tube([(px, py + 1.5, pz + pr * 0.36, pr * 0.55) for px, py, pz, pr in ear[1:5]], SKIN, 4, 0.6)
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 62, 158, 26)
    m.tube([(128 + s * 64, 156, 26, 13), (128 + s * 58, 178, 48, 14), (128 + s * 42, 186, 62, 13)], PALE, 5)
m.part('body')
m.eyes(body, ((102, 122), (154, 122)), 21, (0, 2), 0.5)
m.ball(body.front(128, 142, 1), (8, 6, 6), SKIN, 5, 3)
m.gape(body, 128, 160, 16, 13, True)
m.gape(body, 128, 164, 21, 18, True, 'hit_face')
finish(m)
