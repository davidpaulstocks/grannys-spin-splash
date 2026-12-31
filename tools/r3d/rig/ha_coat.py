"""Hatty Rack, the bruiser: the coat-stand in the hall, which had a coat on it and nobody in the coat. Run: blender -b --python ha_coat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

COAT, COAT_DK, COAT_LT, LINING, FELT, FELT_DK = '#2fa3a0', '#1f6f78', '#5cc7bd', '#ffb347', '#e0506e', '#a83454'
PINE, PINE_DK, PINE_LT = '#cdb8f2', '#9a7fd0', '#e6d8ff'
BONES = {
    'body': ((128, 196, 0), (128, 120, 0), None),
    'top': ((128, 98, 0), (128, 30, 0), 'body'),
    'hat': ((128, 40, 0), (128, 0, 0), 'top'),
    'tail': ((128, 160, 0), (128, 222, 4), 'body'),
    'arm_l': ((82, 112, 6), (30, 150, 22), 'body'),
    'arm_r': ((174, 112, 6), (226, 150, 22), 'body'),
    'leg_l': ((110, 206, 8), (94, 238, 18), 'body'),
    'leg_r': ((146, 206, 8), (162, 238, 18), 'body'),
}


def build():
    m = BossModel('ha_coat')
    m.part('body')
    # A big coat buttoned round a post, its collar up.
    r = lambda y, w, d: [(128 + math.sin(TAU * j / 12) * w, y, math.cos(TAU * j / 12) * d) for j in range(12)]
    m.rings([[(128, 96, 0)], r(98, 30, 24), r(108, 54, 32), r(130, 56, 36), r(160, 52, 37), r(190, 58, 42), r(190, 20, 20), [(128, 186, 0)]], lambda i, j: (LINING if i > 4 else (COAT_DK if j in (0, 11) else COAT)))
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.plate([(X(4), 110, 36), (X(10), 92, 28), (X(40), 88, 24), (X(44), 104, 28), (X(24), 124, 36), (X(12), 142, 39)][::-s], 7, COAT_LT, 1)
        m.ball((X(12), 156, 37), (5.4, 5.4, 4), BRASS, 5, 2)
        m.ball((X(12), 176, 40), (5.4, 5.4, 4), BRASS, 5, 2)
        m.box((X(36), 164, 32), (24, 8, 9), COAT_LT, 1, (0, s * 28, 0))
    batbow(m, 128, 112, 44, 0.9)
    m.tube([(128, 188, 0, 9), (128, 214, 0, 9)], PINE_DK, 6)
    m.part('top')  # the post's turned end is its head: painted lilac, two rings on it
    m.tube([(128, 104, 0, 11), (128, 90, 0, 11)], PINE_DK, 7)
    on = Face(m.lathe(128, [(28, 0), (28, 34), (34, 40), (39, 36), (44, 41), (84, 39), (89, 34), (93, 39), (98, 34), (102, 14), (102, 0)], lambda i, j: BAT if i in (1, 8) else (PINE_DK if i in (3, 6) else (PINE_LT if j % 3 == 0 else PINE)), 11, 0))
    eyes(m, 128, 58, 36, 19, 16, tilt=26)
    grin(m, on, 128, 78, 21, 9, 4, 2.0)
    for s in (-1, 1):  # its hooks, brass, a ball on each
        m.tube(spline([(128 + s * 34, 92, -4, 5), (128 + s * 60, 96, 0, 5), (128 + s * 76, 78, 4, 4.6), (128 + s * 74, 58, 6, 4.6)], 3), BRASS_DK, 5)
        m.ball((128 + s * 74, 54, 6), 8, BRASS, 6, 3)
    m.part('hat')
    m.lathe(128, [(-14, 0), (-14, 22), (-10, 29), (18, 33), (30, 35), (33, 58), (39, 60), (41, 34), (41, 0)], lambda i, j: FELT_DK if i in (0, 5, 6) else ('#ffc93c' if i == 3 else FELT), 11, 0)
    m.tube(spline([(158, 28, 8, 5), (172, 6, 4, 8), (166, -16, -2, 6), (152, -22, -4, 1.5)], 4), '#fff4da~fur', 6, 0.4)
    m.part('tail')
    m.rings([[(128, 176, 0)], r(180, 50, 36), r(204, 64, 44), r(222, 70, 48), r(222, 34, 26), [(128, 204, 0)]], lambda i, j: (LINING if i > 2 else (COAT_DK if j in (0, 11, 4, 7) else COAT)))
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # empty sleeves, a glove at the end of each
        m.tube([(X(44), 112, 4, 17), (X(74), 134, 14, 17), (X(94), 142, 26, 18)], COAT, 7)
        m.tube([(X(90), 141, 23, 19.4), (X(97), 143, 28, 19.4)], COAT_LT, 7)
        m.ball((X(110), 146, 36), (15, 14, 13), '#fff4da', 7, 4)
        for d in (-1, 0, 1):
            m.tube([(X(114), 144 + d * 7, 40, 6), (X(127), 142 + d * 11, 46, 5)], '#fff4da', 4)
        m.part(f'leg_{n}')
        m.tube(spline([(X(8), 204, 6, 8), (X(28), 208, 14, 9), (X(38), 234, 24, 7)], 4), PINE_DK, 6)
        m.ball((X(40), 238, 30), (12, 8, 14), PINE, 7, 3)
    return m


def flapping(p, busy):
    k = (0.5, 1.3, 1.0)[busy]
    return dict(hat=(bend(2 * p, 4 * k), 0, bend(p, 5 * k), 0, 0, 2.4 * k * max(0.0, bend(2 * p, 1, .2))), tail=(bend(2 * p, 7 * k, .2), 0, bend(p, 9 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=5, stride=34, arms=30, tail=0, own=flapping, over_the_top=0.8))
