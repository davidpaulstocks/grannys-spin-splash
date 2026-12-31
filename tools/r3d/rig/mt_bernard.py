"""Big Bernard, the bruiser: a rescue dog who would sooner not. Jowls to his knees, a barrel under his chin with the crew's scarf tied on it.
Run: blender -b --python mt_bernard.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

TAN, TAN_DK, MASK, WHITE_, NOSE = '#d9803e~fur', '#a4552c~fur', '#5c3428~fur', '#fff8ec~fur', '#332338'
BONES = {
    'body': ((128, 196, -8), (128, 140, -8), None),
    'top': ((128, 122, 24), (128, 60, 34), 'body'),
    'jaw': ((128, 118, 36), (128, 132, 82), 'top'),
    'ear_l': ((90, 64, 18), (70, 110, 20), 'top'),
    'ear_r': ((166, 64, 18), (186, 110, 20), 'top'),
    'arm_l': ((92, 174, 22), (84, 232, 34), 'body'),
    'arm_r': ((164, 174, 22), (172, 232, 34), 'body'),
    'leg_l': ((96, 200, -30), (88, 236, -20), 'body'),
    'leg_r': ((160, 200, -30), (168, 236, -20), 'body'),
    'tail': ((128, 176, -60), (150, 130, -90), 'body'),
}


def build():
    m = BossModel('mt_bernard')
    m.part('body')
    trunk = m.egg((128, 168, -14), (62, 50, 54), TAN, 11, 6)
    m.tufts(trunk, 12, 24, 30, lambda i, ny: (TAN_DK, TAN, TAN)[i % 3], lambda x, y, z: z > 0.4, 0.35)
    m.ball((128, 170, 18), (44, 42, 34), WHITE_, 9, 5)
    m.part('top')
    skull = m.egg((128, 78, 20), (52, 44, 42), TAN, 11, 6)
    m.ball((128, 58, 26), (15, 28, 38), WHITE_, 8, 5)  # the blaze
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(23), 78, 40), (20, 19, 18), MASK, 7, 4)
        m.ball((X(18), 108, 54), (24, 22, 23), WHITE_, 8, 4)  # jowls
        m.tube([(X(30), 112, 58, 12), (X(38), 132, 56, 11), (X(37), 142, 55, 4)], WHITE_, 6)
        for d in (0, 1):
            m.ball((X(20 + d * 9), 108 + d * 7, 75 - d * 4), 2.2, MASK, 4, 2)
    m.ball((128, 92, 76), (16, 11, 10), NOSE, 8, 4)
    m.ball((123, 88, 84), (4, 2.4, 2), WHITE, 4, 2)
    eyes(m, 128, 74, 56, 22, 15, tilt=24)
    for s in (-1, 1):  # bags under them
        m.tube([(128 + s * 10, 90, 60, 2.6), (128 + s * 22, 93, 62, 3.4), (128 + s * 34, 88, 56, 2.6)], '#e58a86', 4)
    m.part('jaw')
    m.ball((128, 126, 46), (31, 11, 28), TAN_DK, 9, 4)
    m.ball((128, 120, 50), (24, 6, 25), GUM, 8, 3)
    m.tube(spline([(130, 118, 58, 11), (134, 122, 78, 12), (138, 142, 84, 10), (140, 152, 82, 5)], 2), '#f58a9c', 6, 0.5)
    for s in (-1, 1):
        fang(m, 128 + s * 24, 120, 68, 10, -17, WHITE)
    m.part('body')  # the barrel, bigger than any dog needs
    m.side_lathe(166, [(92, 0), (92, 19), (102, 24), (128, 27), (154, 24), (164, 19), (164, 0)], lambda i, j: WOOD if j % 2 else WOOD_LT, 11, 62)
    for x in (100, 156):
        m.tube([(x, 166 + math.cos(a) * 24, 62 + math.sin(a) * 24, 3) for a in (TAU * j / 11 for j in range(11))], BRASS, 3, 1.0, True)
    m.ball((128, 166, 88), (12, 12, 4), RED, 8, 3)
    for r in (0, 90):
        m.box((128, 166, 91), (15, 5, 3), WHITE, 0, (0, 0, r))
    scrap(m, 128, 138, 14, 46, 36, 0.95, 0.85, 1.2)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'ear_{n}')
        m.tube(spline([(X(40), 56, 16, 10), (X(60), 72, 20, 17), (X(62), 104, 24, 15), (X(56), 122, 28, 5)], 2), MASK, 6, 0.5)
        m.part(f'arm_{n}')
        m.tube([(X(42), 168, 14, 21), (X(46), 202, 24, 16), (X(46), 226, 26, 15)], TAN, 8)
        paw(m, X(47), 246, 24, 1.6, WHITE_, '#f1dcc0~fur')
        m.part(f'leg_{n}')
        m.ball((X(38), 206, -28), (24, 26, 28), TAN_DK, 7, 3)
        paw(m, X(42), 246, -26, 1.6, WHITE_)
    m.part('tail')
    m.tube(spline([(128, 184, -58, 14), (138, 168, -82, 16), (152, 138, -92, 13), (160, 112, -88, 2)], 2), lambda i, j: WHITE_ if i > 4 else TAN, 6)
    return m


def drool(p, busy):
    k = (0.6, 1.1, 1.2)[busy]
    e = bend(2 * p, 16 * k, .15)
    return dict(ear_l=(0, 8 * k + e, 0), ear_r=(0, -8 * k - e, 0), jaw=(4 + 9 * k * abs(bend(2 * p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=5, stride=34, arms=30, tail=24, own=drool, over_the_top=0.7))
