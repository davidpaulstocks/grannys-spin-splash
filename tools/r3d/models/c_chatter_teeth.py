"""Wind-up chattering teeth on little red shoes, with eyes on stalks."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GUM, GUM_DK, KEY, SHOE = '#e8878e', '#c9606c', '#d8a63e~gold', '#d0403f'
m = Creature('chatter_teeth').part('body')
m.ball((128, 168, 0), (78, 12, 44), '#5c2430', 10, 5)
m.limb('jaw', 128, 150, 0)
m.ball((128, 168, 2), (78, 26, 40), GUM, 10, 6)
for i in range(7):
    x = 76 + i * 19.7
    m.box((x, 150, 38), (16, 22, 10), WHITE, 0)
m.part('body')
m.ball((128, 112, 0), (80, 30, 42), GUM, 10, 6)
for i in range(7):
    x = 76 + i * 19.7
    m.box((x, 140, 38), (16, 22, 10), WHITE, 0)
m.tube(spline([(196, 128, 6, 4), (214, 124, 6, 4), (222, 116, 6, 4)], 3), KEY, 5)
m.ball((224, 108, 6), (14, 14, 3), KEY, 10, 4)
for s in (-1, 1):
    m.tube(spline([(128 + s * 30, 94, 8, 3), (128 + s * 34, 62, 10, 3)], 3), STEEL, 5)
    eye = m.egg((128 + s * 34, 52, 10), (17, 17, 15), WHITE, 9, 6)
    m.part('ok_face')
    m.ball((128 + s * 34, 52, 24), (8, 8, 3), INK, 7, 4)
    m.part('hit_face')
    m.box((128 + s * 34, 52, 24), (22, 4, 3), INK, 0, (0, 0, 45))
    m.box((128 + s * 34, 52, 24), (22, 4, 3), INK, 0, (0, 0, -45))
    m.part('body')
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 34, 192, 0)
    m.tube([(128 + s * 34, 190, 0, 4), (128 + s * 36, 226, 4, 4)], INK, 5)
    m.ball((128 + s * 40, 244, 10), (20, 10, 24), SHOE, 8, 4)
finish(m)
