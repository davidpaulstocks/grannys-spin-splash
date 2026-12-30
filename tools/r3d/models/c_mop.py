"""A tatty grey mop, a long wooden handle and a very sour face."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

STRAND, STRAND_DK, WOOD = '#cfcdc6', '#a6a39a', '#b98250~wood'
m = Creature('mop').part('body')
m.tube(spline([(128, 96, -4, 7), (128, 160, -4, 6), (130, 236, -4, 6)], 6), WOOD, 8)
m.ball((130, 236, -4), (9, 8, 9), '#8a5a38~wood', 7, 4)
head = m.egg((128, 86, 0), (68, 58, 48), STRAND, 10, 6)
m.tufts(head, 30, 40, 14, lambda i, ny: STRAND if i % 3 else STRAND_DK, lift=0.5)
m.eyes(head, [(108, 80), (148, 80)], 13, look=(1, 2), skin=STRAND_DK)
m.part('ok_face')
for s in (-1, 1):
    m.box((128 + s * 20, 58, 46), (32, 6, 4), INK, 1.5, (0, 0, s * 20))
m.tube(spline([(110, 112, 44, 2.6), (128, 104, 48, 2.6), (148, 112, 44, 2.6)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(110, 106, 44, 2.6), (128, 114, 48, 2.6), (148, 106, 44, 2.6)], 4), INK, 4)
m.part('body')
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 36, 124, 0)
    m.tube(spline([(128 + s * 34, 124, 0, 4), (128 + s * 60, 150, 6, 4), (128 + s * 62, 176, 10, 4)], 5), STRAND_DK, 6)
for s, n in ((-1, 'strand_l'), (1, 'strand_r')):
    m.limb(n, 128 + s * 30, 130, 10)
    m.tube(spline([(128 + s * 30, 130, 10, 7), (128 + s * 44, 160, 14, 6), (128 + s * 40, 192, 14, 4)], 5), STRAND, 6)
finish(m)
