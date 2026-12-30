"""A brown leather coin purse that scuttles on crab legs and clutches a coin."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

LEATHER, LEATHER_DK, CLASP, LEG, COIN = '#8a5a3a~leather', '#6a4228~leather', '#e2b04a~gold', '#c98d6e', '#eab84e~gold'
m = Creature('penny_pincher').part('body')
body = m.egg((128, 156, 0), (84, 64, 48), LEATHER, 10, 6)
m.tube(spline([(62, 100, 0, 5), (90, 74, 0, 5), (128, 66, 0, 5), (166, 74, 0, 5), (194, 100, 0, 5)], 10), CLASP, 6)
m.ball((128, 62, 0), 12, CLASP, 9, 5)
m.ball((70, 96, 0), 8, CLASP, 7, 4)
m.ball((186, 96, 0), 8, CLASP, 7, 4)
m.eyes(body, [(104, 148), (152, 148)], 11, look=(1, 1), skin=LEATHER_DK)
m.part('ok_face')
m.tube(spline([(106, 176, 44, 2.6), (128, 170, 48, 2.6), (150, 176, 44, 2.6)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(106, 174, 44, 2.6), (128, 182, 48, 2.6), (150, 174, 44, 2.6)], 4), INK, 4)
m.part('body')
m.ball((158, 190, 46), (18, 18, 5), COIN, 10, 4)
for s in (-1, 1):
    m.limb('claw_' + ('l' if s < 0 else 'r'), 128 + s * 74, 176, 20)
    m.tube(spline([(128 + s * 72, 176, 20, 6), (128 + s * 92, 190, 28, 6), (128 + s * 84, 204, 34, 6)], 5), LEG, 6)
for i, s in enumerate((-1, 1)):
    for k in range(3):
        n = 'leg_%s%d' % ('l' if s < 0 else 'r', k)
        x0 = 128 + s * (46 + k * 14)
        m.limb(n, x0, 206, 10)
        m.tube(spline([(x0, 206, 10, 4.4), (x0 + s * 22, 226 + k * 2, 14, 4), (x0 + s * 26, 244, 14, 3.4)], 4), LEG, 4)
finish(m)
