"""Windup mouse: a blue-grey mouse hugging a gold coin, a tin key in its back. Funfair gang. Our own model."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

FUR, PALE, PINK, KEY = '#8f93b0', '#c4c7da', '#f4a8b4', '#eab84e~gold'
m = Creature('windup_mouse').part('body')
m.tube([(166, 220, -24, 7), (212, 232, -30, 5), (236, 214, -34, 4), (240, 190, -30, 3)], PINK, 6)
body = m.egg((128, 168, 0), (58, 62, 46), FUR, 8, 4)
m.ball((128, 190, 22), (38, 40, 30), PALE, 10, 6)
head = m.egg((128, 96, 14), (52, 46, 44), FUR, 8, 4)
m.ball((128, 112, 56), (14, 13, 14), PINK, 7, 4)
for s, n in ((-1, 'ear_l'), (1, 'ear_r')):
    m.limb(n, 128 + s * 34, 66, 10)
    m.ball((128 + s * 40, 54, 8), (28, 30, 9), FUR, 8, 4)
    m.ball((128 + s * 40, 56, 14), (19, 21, 6), PINK, 8, 4)
m.eyes(head, ((104, 92), (152, 92)), 11, (0, 1), 0.6, skin=FUR)
m.smile(head, 128, 124, 16, 5, INK, 2.4)
m.gape(head, 128, 126, 12, 9, True, 'hit_face')
for s in (-1, 1):
    m.ball((128 + s * 64, 154, 30), (14, 24, 16), FUR, 7, 4)
    m.ball((128 + s * 28, 236, 30), (22, 12, 26), PALE, 7, 4)
# The coin held to the chest.
m.ball((136, 172, 58), (30, 30, 7), GOLD, 8, 4)
m.ball((136, 172, 64), (21, 21, 3), '#f6d584~gold', 8, 4)
m.limb('key', 190, 150, -34)
m.tube([(180, 152, -30, 4), (206, 150, -34, 4)], KEY, 5)
m.box((214, 150, -34), (6, 34, 6), KEY, 0)
finish(m)
