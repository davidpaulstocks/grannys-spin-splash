"""Chatter teeth: a set of wind-up false teeth with goggle eyes, red shoes and a brass key. The lower jaw swings."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GUM, GUM_DK, SHOE = '#d9757a', '#b2525e', '#d6423f'
m = Creature('chatter_teeth').part('body')


def arc(y0, y1, up, name):
    """A row of teeth on a curved gum, from the left corner to the right."""
    pts = [(54 + 140 * i / 8, y0 + (y1 - y0) * ((i / 8 * 2 - 1) ** 2), 20 + 34 * (1 - (i / 8 * 2 - 1) ** 2), 12) for i in range(9)]
    m.tube(pts, GUM, 6, 0.9)
    for i, (x, y, z, r) in enumerate(pts):
        m.box((x, y + up * 14, z + 8), (17, 24, 10), WHITE, 0)


# Upper jaw.
arc(96, 78, 1, 'up')
m.part('jaw')
m.point('limb_jaw', 200, 134, 20)
m.limb('jaw', 200, 134, 20)
arc(152, 176, -1, 'low')
m.part('body')
m.ball((122, 122, 8), (60, 18, 22), '#9e3d52', 10, 4)
m.ball((122, 138, 14), (34, 10, 14), '#e8737c', 8, 4)
for x in (88, 158):
    m.tube([(x, 78, 30, 3), (x + 2, 52, 34, 3)], INK, 4)
    m.ball((x + 2, 40, 34), 17, WHITE, 9, 6)
    m.ball((x + 4, 41, 49), (9, 9, 4), INK, 7, 4)
    m.ball((x + 1, 38, 52), 3, WHITE, 5, 3)
m.limb('key', 214, 120, 10)
m.tube([(196, 124, 20, 4), (228, 120, 20, 4)], GOLD, 5)
m.ball((234, 104, 20), (11, 11, 5), GOLD, 8, 4)
m.ball((234, 136, 20), (11, 11, 5), GOLD, 8, 4)
m.part('body')
for x in (92, 150):
    m.tube([(x, 190, 30, 5), (x + 2, 214, 34, 5)], '#e8d8c0', 5)
    m.ball((x + 4, 224, 44), (22, 12, 24), SHOE, 8, 5)
finish(m)
