"""A brown bear in a mask and a striped jumper, a loot sack over its shoulder."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

FUR, FUR_DK, MUZZLE, SACK = '#a8703f', '#8c5a30', '#e8c79a', '#b79a6a'
m = Creature('bandit_teddy').part('body')
m.ball((128, 166, 0), (46, 52, 36), '#f4f0e6', 10, 7)
for k, y in enumerate(range(134, 200, 16)):
    m.strip((84, y, 36), (172, y, 36), 8, INK, 0.8)
head = m.egg((128, 78, 10), (50, 46, 42), FUR, 10, 7)
for s in (-1, 1):
    m.ball((128 + s * 40, 38, 2), (18, 18, 12), FUR, 8, 5)
    m.ball((128 + s * 40, 38, 8), (9, 9, 7), MUZZLE, 7, 4)
m.ball((128, 96, 44), (22, 17, 14), MUZZLE, 9, 6)
m.ball((128, 90, 56), (7, 5, 5), INK, 6, 4)
# The mask over the eyes.
m.box((128, 68, 44), (80, 17, 6), INK, 2)
m.tube([(88, 68, 40, 4), (62, 62, 20, 4), (60, 70, -10, 4)], INK, 4)
for s in (-1, 1):
    m.part('ok_face')
    m.ball((128 + s * 18, 68, 48), (9, 6, 3), WHITE, 7, 4)
    m.ball((128 + s * 18, 69, 51), (3.6, 3.6, 2), INK, 5, 3)
    m.part('hit_face')
    m.tube([(128 + s * 24, 64, 49, 2), (128 + s * 12, 72, 49, 2)], WHITE, 3)
    m.part('body')
m.gape(head, 128, 106, 9, 6, False, 'hit_face')
m.limb('sack', 60, 150, -24)
m.ball((52, 150, -28), (36, 40, 24), SACK, 9, 6)
m.ball((60, 116, -20), (13, 10, 11), SACK, 7, 4)
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 52, 138, 16)
    m.tube([(128 + s * 50, 140, 16, 11), (128 + s * 68, 156, 24, 10)], '#f4f0e6', 6)
    m.ball((128 + s * 72, 158, 28), (12, 11, 11), FUR, 7, 4)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 24, 206, 10)
    m.tube([(128 + s * 24, 206, 10, 14), (128 + s * 30, 232, 18, 13)], FUR_DK, 6)
    m.ball((128 + s * 32, 240, 24), (17, 11, 21), FUR, 7, 4)
finish(m)
