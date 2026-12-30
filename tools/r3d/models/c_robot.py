"""Bolt Bot: a round blue robot with a visored head, a claw hand and an arm held up with a gold coin, riding on one wheel."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

BODY, BODY_D, GLASS_D, METAL = '#5da1de', '#3f78b8', '#172a52', '#7c86a6'
m = Creature('robot').part('body')
m.ball((120, 184, 0), (50, 58, 44), BODY, 12, 8)
m.box((120, 190, 44), (36, 30, 5), BODY_D, 3)
m.ball((130, 192, 49), 4, GOLD, 5, 3)
head = m.egg((120, 112, 0), (62, 54, 52), BODY, 14, 9)
m.ball((120, 112, 30), (48, 36, 28), GLASS_D, 12, 7)
m.part('ok_face')
for x in (106, 134):
    m.ball((x, 108, 54), (7, 9, 4), '#7ce4ff', 7, 4)
m.tube(spline([(108, 128, 56, 1.8), (120, 134, 58, 1.8), (132, 128, 56, 1.8)], 4), '#7ce4ff', 4)
m.part('hit_face')
for x in (106, 134):
    m.tube([(x - 6, 102, 54, 2), (x + 6, 114, 54, 2)], '#7ce4ff', 4)
    m.tube([(x - 6, 114, 54, 2), (x + 6, 102, 54, 2)], '#7ce4ff', 4)
m.part('body')
m.tube([(120, 62, 0, 3), (120, 50, 0, 3)], METAL, 4)
m.ball((120, 44, 0), 7, '#f07f33', 7, 4)
for s, n in ((1, 'arm_r'), (-1, 'arm_l')):
    m.limb(n, 120 + s * 56, 170, 0)
    if s == 1:
        m.tube(spline([(176, 170, 0, 8), (204, 154, 6, 7), (206, 104, 8, 7)], 5), METAL, 6)
        m.ball((208, 90, 10), (30, 30, 8), '#f2c548~gold', 12, 6)
        m.ball((208, 90, 16), (20, 20, 3), '#eab84e~gold', 10, 4)
    else:
        m.tube(spline([(64, 170, 0, 8), (40, 196, 6, 7), (30, 224, 10, 6)], 5), METAL, 6)
        for t in (-1, 1):
            m.tube([(30, 224, 10, 4), (30 + t * 14, 242, 12, 3)], METAL, 4)
m.ball((120, 238, 0), (36, 17, 28), '#27325a', 10, 5)
finish(m)
