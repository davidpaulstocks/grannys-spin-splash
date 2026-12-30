"""A paper kite with a trailing ribbon tail."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

A, B, C, D = '#58b4e6', '#f26f9c', '#ff9a3c', '#4a9fd6'
m = Creature('kite').part('body')
top, left, right, bot = (130, 14, -20), (46, 128, -20), (226, 112, -20), (122, 214, -20)
mid = (128, 118, 50)
m.plate([(top[0], top[1], top[2]), (mid[0], mid[1], mid[2]), (left[0], left[1], left[2])], 5, A, 1.5)
m.plate([(top[0], top[1], top[2]), (right[0], right[1], right[2]), (mid[0], mid[1], mid[2])], 5, B, 1.5)
m.plate([(left[0], left[1], left[2]), (mid[0], mid[1], mid[2]), (bot[0], bot[1], bot[2])], 5, D, 1.5)
m.plate([(mid[0], mid[1], mid[2]), (right[0], right[1], right[2]), (bot[0], bot[1], bot[2])], 5, C, 1.5)
m.tube([(130, 14, -18, 3), (128, 118, 52, 3), (122, 214, -18, 3)], '#c89a62', 4)
m.tube([(46, 128, -18, 3), (128, 118, 52, 3), (226, 112, -18, 3)], '#c89a62', 4)
face = Egg((128, 118, 52), (22, 18, 6))
m.eyes(face, ((116, 112), (142, 110)), 7, (0, 2), 0.55)
m.smile(face, 128, 126, 10, 3, '#5c1d2a', 2.2)
m.gape(face, 128, 128, 7, 6, False, 'hit_face')
m.limb('tail', 122, 214, 6)
m.tube(spline([(122, 214, 6, 3), (96, 232, 6, 3), (74, 220, 6, 3), (52, 238, 6, 3)], 6), '#f26f9c', 4)
for x, y, c in ((98, 233, A), (76, 222, C), (54, 238, B)):
    m.ball((x, y, 6), (10, 7, 3), c, 7, 4)
finish(m)
