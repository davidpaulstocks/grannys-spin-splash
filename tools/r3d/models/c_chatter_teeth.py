"""A pair of clockwork chattering teeth on little red shoes, with a key."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GUM, GUMDK, TOOTH, SHOE = '#e86f86', '#c24d68', '#fbf6e8', '#c43a44'
m = Creature('chatter_teeth').part('body')
# Upper and lower jaw: a dome of gum with a row of teeth.
m.lathe(128, [(70, 0), (74, 40), (88, 82), (108, 96), (128, 90)], GUM, 12, 0, 0.7)
m.lathe(128, [(150, 88), (158, 90), (178, 84), (196, 56), (206, 0)], GUM, 12, 0, 0.7)
m.ball((128, 138, -6), (46, 22, 40), GUMDK, 9, 5)
for k in range(8):
    x = 56 + k * 20
    m.box((x + 9, 124, 44 - abs(k - 3.5) * 4), (16, 30, 14), TOOTH, 0)
    m.box((x + 9, 158, 44 - abs(k - 3.5) * 4), (16, 28, 14), TOOTH, 0)
# Eyes on stalks.
head = Egg((128, 60, 0), (60, 26, 30))
for s in (-1, 1):
    m.ball((128 + s * 32, 52, 14), (22, 24, 16), WHITE, 9, 6)
    m.part('ok_face')
    m.ball((128 + s * 32 + 2, 56, 30), (8, 9, 4), INK, 6, 4)
    m.part('hit_face')
    m.tube([(128 + s * 24, 52, 34, 2.5), (128 + s * 40, 62, 34, 2.5)], INK, 3)
    m.tube([(128 + s * 24, 62, 34, 2.5), (128 + s * 40, 52, 34, 2.5)], INK, 3)
    m.part('body')
m.limb('key', 214, 140, -10)
m.tube([(196, 140, -10, 4), (222, 140, -10, 4)], GOLD_DK, 5)
m.ball((232, 132, -10), (14, 14, 4), GOLD, 8, 5)
m.ball((232, 150, -10), (14, 14, 4), GOLD, 8, 5)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 40, 206, 20)
    m.tube([(128 + s * 40, 204, 20, 5), (128 + s * 42, 224, 22, 5)], '#f4eee2', 4)
    m.ball((128 + s * 44, 236, 30), (22, 11, 26), SHOE, 8, 5)
finish(m)
