"""Dot, a poison-dart frog and the gang's fodder: electric blue with ink spots, orange hands, eyes like headlamps. Run: blender -b --python ju_frog.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

SKIN, SKIN_LT, BELLY, SPOT, PAD = '#2f7df2~rubber', '#5fa8ff~rubber', '#ffe27a', '#1f2138~rubber', '#ff8a2b~rubber'
BONES = {
    'body': ((128, 214, 0), (128, 160, 0), None),
    'top': ((128, 164, 0), (128, 100, 14), 'body'),
    'jaw': ((128, 148, 10), (128, 156, 60), 'top'),
    'tie': ((128, 170, 30), (128, 200, 40), 'body'),
    'arm_l': ((86, 176, 16), (62, 214, 30), 'body'),
    'arm_r': ((170, 176, 16), (194, 214, 30), 'body'),
    'leg_l': ((92, 208, -10), (46, 232, 6), 'body'),
    'leg_r': ((164, 208, -10), (210, 232, 6), 'body'),
}


def build():
    m = RigModel('ju_frog')
    m.part('body')
    m.ball((128, 192, -6), (48, 34, 42), SKIN, 11, 6)
    m.ball((128, 198, 10), (36, 27, 32), BELLY, 9, 5)
    m.part('tie')
    garland(m, 128, 170, 4, 44, 0.84, 5.5, 0.62, 17)
    m.part('top')
    m.egg((128, 130, 10), (62, 34, 46), SKIN, 13, 7)
    skull = Egg((128, 130, 10), (62, 34, 46))
    for x, y, r in ((128, 106, 9), (100, 112, 6), (160, 114, 7), (76, 128, 6.5), (182, 126, 6)):
        p = skull.front(x, y, -1)
        m.ball(p, (r, r * 0.8, 3.4), SPOT, 7, 3)
    for s in (-1, 1):
        # Eyes that stand up out of the head.
        m.ball((128 + s * 34, 94, 14), (25, 25, 24), SKIN_LT, 9, 5)
        eye(m, 128 + s * 34, 92, 28, 20, s, look=(0, 3), white='#fff6c8', tilt=24)
        m.ball((128 + s * 7, 124, 56), (2.4, 2.4, 2), INK, 5, 2)
        m.ball((128 + s * 46, 138, 36), (9, 6, 6), '#ff9ec4', 6, 3)
    m.part('jaw')
    m.ball((128, 150, 14), (56, 13, 42), BELLY, 12, 5)
    m.tube([(74, 138, 26, 3), (98, 146, 46, 3.4), (128, 149, 56, 3.4), (158, 146, 46, 3.4), (182, 138, 26, 3)], INK, 5)
    for s in (-1, 1):
        fang(m, 128 + s * 20, 147, 54, 9, -11)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(40), 178, 18, 11), (X(60), 194, 26, 9), (X(62), 214, 32, 8)], SKIN, 7)
        for d in (-1, 0, 1):
            m.tube([(X(62), 216, 32, 5), (X(62) + d * 13, 226, 44 - abs(d) * 3, 3.6)], PAD, 4)
            m.ball((X(62) + d * 15, 228, 47 - abs(d) * 3), (6.5, 6, 6.5), PAD, 6, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        # A folded spring of a leg.
        m.tube([(X(34), 208, -8, 17), (X(62), 196, 0, 18), (X(82), 200, 6, 13)], lambda i, j: SKIN if i % 2 == 0 else SPOT, 8)
        m.tube([(X(82), 202, 6, 11), (X(60), 226, -4, 9), (X(72), 234, 8, 8)], SKIN, 7)
        for d in (-1, 0, 1):
            m.tube([(X(70), 235, 8, 6), (X(76 + d * 13), 238, 30 - abs(d) * 4, 4)], PAD, 4, 0.7)
            m.ball((X(77 + d * 14), 238, 33 - abs(d) * 4), (6.5, 4.4, 6.5), PAD, 6, 3)
    return m


def croak(p, busy):
    k = (1, 1.4, 0.8)[busy]
    return dict(jaw=(5 * k + bend(2 * p, 6 * k), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=0, up=6, lean=6, own=croak, over_the_top=0.8))
