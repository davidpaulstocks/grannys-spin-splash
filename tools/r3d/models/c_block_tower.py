"""A pyramid of toy bricks with a stud on every top."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

COLS = ['#f26aa8', '#4aa4de', '#f5c53c', '#7fd9a8', '#ff8a3d', '#f26aa8']
m = Creature('block_tower').part('body')


def brick(x, y, z, w, h, d, colour, studs=2):
    m.box((x, y, z), (w, h, d), colour, 3)
    for k in range(studs):
        sx = x - w / 2 + w * (k + 0.5) / studs
        m.lathe(sx, [(y - h / 2 - 8, 9), (y - h / 2 - 8, 9), (y - h / 2 + 1, 9)], colour, 8, z, 1.0)


# Bottom row of three, a middle of two, one on top.
brick(58, 214, 8, 72, 46, 78, COLS[0], 2)
brick(128, 214, 8, 72, 46, 78, COLS[2], 2)
brick(198, 214, 8, 72, 46, 78, COLS[3], 2)
brick(93, 168, 8, 72, 46, 78, COLS[1], 2)
brick(163, 168, 8, 72, 46, 78, COLS[4], 2)
brick(128, 122, 8, 72, 46, 78, COLS[5], 2)
face = Egg((128, 122, 8), (32, 23, 30))
m.eyes(face, ((115, 118), (141, 118)), 7, (0, 2), 0.55)
m.smile(face, 128, 134, 12, -3, '#5c1d2a', 2.4)
m.gape(face, 128, 134, 8, 7, False, 'hit_face')
finish(m)
