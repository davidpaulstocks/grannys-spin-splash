"""Garden gnome on a swing."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

HAT, HAT_DK, COAT, SKIN, BOOT, WOOD, ROPE = '#e0444c', '#c4333f', '#3f8fc4', '#f7c3a4', '#7d4f35', '#b98250', '#d9b27c'
m = Creature('gnome').part('body')
for s in (-1, 1):
    m.tube([(128 + s * 58, 8, 0, 3.2), (128 + s * 58, 212, 0, 3.2)], ROPE, 4)
m.box((128, 212, 4), (142, 13, 58), WOOD, 0)
m.lathe(128, [(132, 30), (150, 41), (184, 48), (206, 44)], COAT, 10, 0, 0.8)
m.lathe(128, [(180, 49.5), (194, 49)], '#4f3526', 10, 0, 0.82)
m.box((128, 187, 40), (18, 15, 5), GOLD, 0)
head = m.egg((128, 116, 8), (37, 34, 34), SKIN, 10, 6)
m.lathe(128, [(8, 0), (22, 8), (60, 24), (94, 41), (100, 43), (104, 38)], lambda i, j: HAT_DK if i >= 3 else HAT, 11, 6, 0.95)
# The beard: a full bib of rounded locks.
m.ball((128, 148, 34), (30, 32, 17), WHITE, 9, 5)
for x, y, r in ((103, 134, 13), (153, 134, 13), (112, 164, 13), (144, 164, 13), (128, 176, 11)):
    m.ball((x, y, 32), (r, r * 1.2, 12), WHITE, 6, 4)
for s in (-1, 1):
    m.ball((128 + s * 13, 128, 48), (16, 8, 8), WHITE, 6, 4)
    m.ball((128 + s * 15, 101, 40), (11, 5, 6), WHITE, 6, 3)
    m.ball((128 + s * 24, 118, 36), (8, 6, 5), '#f28c86', 6, 3)
    m.part('ok_face')
    m.tube([(128 + s * 22, 113, 40, 2), (128 + s * 15, 108, 43, 2), (128 + s * 8, 113, 43, 2)], INK, 3)
    m.part('hit_face')
    m.ball((128 + s * 15, 110, 40), (9, 10, 6), WHITE, 6, 4)
    m.ball((128 + s * 15, 110, 45), (4, 4, 3), INK, 6, 4)
    m.part('body')
    # Arms up to the ropes.
    m.tube([(128 + s * 36, 150, 8, 13), (128 + s * 56, 164, 16, 12), (128 + s * 58, 140, 8, 11)], COAT, 6)
    m.ball((128 + s * 58, 124, 6), (12, 13, 12), SKIN, 7, 4)
m.ball((128, 119, 50), (10, 9, 9), '#f2958c', 7, 4)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 22, 200, 34)
    m.tube([(128 + s * 22, 200, 26, 15), (128 + s * 24, 206, 52, 14), (128 + s * 25, 226, 58, 11)], '#94653f', 6)
    m.ball((128 + s * 26, 238, 66), (15, 12, 23), BOOT, 7, 4)
finish(m)
