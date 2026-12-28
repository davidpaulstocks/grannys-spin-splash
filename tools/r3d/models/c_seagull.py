"""A cheeky seagull with a stolen chip, wings out."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GREY, GREY_DK, BEAK, CHIP = '#9aa6bd', '#59647f', '#f6b23c', '#f4cd62'
m = Creature('seagull').part('body')
m.egg((128, 158, -12), (48, 50, 74), WHITE, 12, 8)
m.plate([(112, 146, -76), (144, 146, -76), (154, 132, -118), (102, 132, -118)], 8, GREY, 2)
m.tube([(128, 136, 26, 32), (128, 106, 36, 30)], WHITE, 10)
head = m.egg((128, 82, 40), (38, 36, 38), WHITE, 11, 7)
m.tube([(128, 48, 36, 6), (133, 38, 26, 3)], WHITE, 5)
m.eyes(head, ((110, 76), (146, 76)), 11, (0, 1), 0.62)
m.ball((128, 94, 84), (13, 8, 24), BEAK, 9, 5)
m.ball((128, 100, 102), (7, 8, 7), '#e0872a', 7, 4)
m.box((128, 104, 90), (74, 11, 11), CHIP, 0, (0, 0, -8))
for s in (-1, 1):
    m.ball((128 + s * 26, 94, 66), (7, 5, 5), '#f7b2a4', 6, 4)
    m.tube([(128 + s * 20, 202, 4, 5), (128 + s * 20, 226, 6, 4)], '#f0925c', 4)
    m.ball((128 + s * 20, 231, 16), (15, 5, 19), '#f0925c', 6, 4)
for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
    m.limb(n, 128 + s * 40, 140, -8)
    w = spline([(128 + s * 34, 142, -6, 25), (128 + s * 68, 126, -12, 25), (128 + s * 98, 122, -24, 19), (128 + s * 122, 130, -40, 7)], 5)
    m.tube([(x, y, z, r) for x, y, z, r in w], lambda i, j: GREY_DK if i >= 4 else GREY, 7, 0.32)
finish(m)
