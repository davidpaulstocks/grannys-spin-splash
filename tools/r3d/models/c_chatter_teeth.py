"""Chatter teeth: a wind-up set of dentures on two little legs, eyes on top, a key in its side. Funfair gang (Ringmaster Grimm). Our own model."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GUM, GUM_DK, SKIN, SHOE, KEY = '#ee8fa0', '#d9667f', '#f3c1a6', '#d8434e', '#eab84e~gold'
m = Creature('chatter_teeth').part('body')
# Legs and shoes first (behind the jaws).
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 26, 168, 6)
    m.tube([(128 + s * 26, 166, 6, 9), (128 + s * 28, 206, 10, 8), (128 + s * 28, 226, 14, 7)], SKIN, 6)
    m.ball((128 + s * 28, 236, 24), (24, 13, 30), SHOE, 8, 5)
m.part('body')
# The lower jaw, the dark mouth and the upper jaw.
low = m.egg((128, 146, 4), (92, 24, 52), GUM, 8, 4)
m.ball((128, 120, -6), (82, 24, 42), '#5c2430', 8, 4)
up = m.egg((128, 98, 4), (92, 28, 54), GUM_DK, 8, 4)
for i in range(-3, 4):
    x = 128 + i * 24
    z = 50 - abs(i) * 6
    m.box((x, 122, z), (20, 20, 10), WHITE, 0)
    m.box((x, 112, z + 0), (20, 18, 10), WHITE, 0)
# Eyes on stalks standing on the top.
for s in (-1, 1):
    m.tube([(128 + s * 24, 78, 8, 5), (128 + s * 26, 56, 14, 4)], KEY, 5)
    m.ball((128 + s * 28, 44, 20), (22, 22, 16), WHITE, 10, 6)
    m.part('ok_face')
    m.ball((128 + s * 28 + s * 1, 46, 34), (10, 10, 6), INK, 8, 4)
    m.ball((128 + s * 28 + s * 0, 41, 39), 3.4, WHITE, 5, 3)
    m.part('hit_face')
    for t in (45, -45):
        m.box((128 + s * 28, 44, 36), (24, 5, 4), INK, 0, (0, 0, t))
    m.part('body')
# The wind-up key.
m.limb('key', 222, 120, 0)
m.tube([(212, 120, 0, 4), (236, 120, 0, 4)], KEY, 5)
m.box((244, 120, 0), (6, 38, 6), KEY, 0)
m.box((238, 104, 0), (14, 5, 5), KEY, 0)
m.box((238, 136, 0), (14, 5, 5), KEY, 0)
finish(m)
