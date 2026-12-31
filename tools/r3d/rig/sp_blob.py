"""Gloop, the fodder: a jelly alien in hot pink, one great eye on top of a grin, the bubbles still in him. Run: blender -b --python sp_blob.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

JELLY, JELLY_DK, JELLY_LT, SPOT = '#ff5fb0~wet', '#c93a92~wet', '#ff9ad2~wet', '#ffe45c~wet'
BONES = {
    'body': ((128, 224, 0), (128, 150, 0), None),
    'top': ((128, 120, 6), (128, 70, 8), 'body'),
    'tail': ((96, 56, 0), (74, 26, 0), 'top'),
    'tip': ((160, 56, 0), (184, 26, 0), 'top'),
    'arm_l': ((74, 160, 8), (40, 176, 24), 'body'),
    'arm_r': ((182, 160, 8), (216, 176, 24), 'body'),
    'leg_l': ((100, 214, 4), (92, 236, 14), 'body'),
    'leg_r': ((156, 214, 4), (164, 236, 14), 'body'),
}


def build():
    m = BossModel('sp_blob')
    m.part('body')
    m.lathe(128, [(116, 0), (117, 48), (140, 57), (170, 62), (198, 66), (216, 72), (228, 70), (234, 50), (235, 0)], lambda i, j: JELLY_DK if i >= 5 else JELLY, 16, 0, 0.86)
    for x, y, r in ((86, 178, 8), (166, 206, 10), (176, 176, 6), (98, 210, 6)):
        m.ball((x, y, 44 if abs(x - 128) < 45 else 34), (r, r, r * .7), SPOT, 7, 3)
    band(m, 128, 144, 0, 54, 0.88, 1.15)
    m.part('top')
    head = m.egg((128, 92, 6), (56, 50, 48), JELLY, 13, 8)
    m.ball((106, 58, 30), (13, 7, 8), JELLY_LT, 7, 3)
    eye(m, 128, 78, 46, 27, 1, look=(5, 3), brow=0)
    for s in (-1, 1):  # a brow in two halves over the one eye
        m.box((128 + s * 15, 50, 58), (36, 11, 13), INK, 1, (0, 0, -s * 24))
    grin(m, head, 128, 120, 36, 17, 5, 1.4)
    for s, n in ((-1, 'tail'), (1, 'tip')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube(spline([(X(28), 62, 2, 9), (X(40), 42, 4, 6.4), (X(56), 28, 6, 5)], 4), JELLY, 6)
        m.ball((X(58), 22, 6), 12, SPOT, 8, 5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limb2(m, (X(52), 158, 6), (X(76), 172, 16), (X(92), 164, 30), 11, JELLY, JELLY_LT, 1.4)
        for d in (-1, 0, 1):
            m.ball((X(94) + d * 11, 151 + abs(d) * 4, 34), 6, JELLY_LT, 6, 3)
        m.part(f'leg_{n}')
        m.ball((X(30), 228, 24), (24, 12, 22), JELLY, 8, 4)
        for d in (-1, 0, 1):
            m.ball((X(30) + d * 13, 233, 42 - abs(d) * 3), (8, 6, 8), JELLY_LT, 6, 3)
    return m


def wobble(p, busy):
    k = (0.8, 1.5, 1.4)[busy]
    return dict(tail=(bend(p, 10 * k, .1), 0, bend(2 * p, 16 * k, .2)), tip=(bend(p, 10 * k, .5), 0, bend(2 * p, 16 * k, .45)), top=(0, 0, bend(2 * p, 4 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6, lean=4, tail=0, own=wobble))
