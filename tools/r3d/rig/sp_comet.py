"""Zip, the thief: an ice comet with sticky hands, tail streaming, off with a gold coin. Run: blender -b --python sp_comet.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

ICE, ICE_DK, ICE_LT, FROST = '#6fd8ff~wet', '#3b9ae0~wet', '#d6f8ff~wet', '#ffffff'
BONES = {
    'body': ((128, 150, 0), (128, 100, 0), None),
    'jaw': ((128, 156, 20), (128, 168, 60), 'body'),
    'tail': ((128, 84, -26), (128, 40, -60), 'body'),
    'tip': ((128, 44, -56), (128, 0, -84), 'tail'),
    'arm_l': ((74, 156, 14), (44, 182, 36), 'body'),
    'arm_r': ((182, 156, 14), (212, 182, 36), 'body'),
}


def build():
    m = BossModel('sp_comet')
    m.part('body')
    head = m.egg((128, 142, 0), (62, 56, 54), ICE, 14, 8)
    for x, y, z, r in ((84, 112, 26, 15), (172, 108, 26, 13), (92, 180, 26, 13), (168, 182, 24, 14), (128, 94, 28, 12)):  # lumps of ice
        m.ball((x, y, z), (r, r * .86, r * .8), ICE_LT, 5, 3)
    eyes(m, 128, 128, 48, 25, 20, tilt=26)
    m.ball((128, 160, 36), (31, 13, 20), GUM, 9, 4)
    for k in range(4):
        fang(m, 128 + (k - 1.5) * 14, 151, 55 - abs(k - 1.5) * 4, 12, 13)
    m.part('jaw')
    m.ball((128, 176, 28), (38, 14, 30), ICE, 10, 4)
    m.ball((128, 170, 36), (28, 7, 22), GUM, 8, 3)
    for k in range(3):
        fang(m, 128 + (k - 1) * 17, 170, 56 - abs(k - 1) * 5, 11, -10)
    m.part('tail')  # hair of frost, blown up and back
    for x, x1, col in ((-34, -46, ICE_DK), (34, 46, ICE_DK), (-14, -20, FROST), (14, 20, ICE_LT)):
        m.tube(spline([(128 + x, 108, -14, 23), (128 + x * 1.2, 66, -40, 19), (128 + x1, 30, -62, 11)], 4), col, 6, 0.7)
    m.tube([(128 + math.sin(a) * 47, 92 + 4 * math.cos(a), -8 + math.cos(a) * 38, 6.4) for a in (TAU * j / 12 for j in range(12))], lambda i, j: VIOLET if j in (0, 1, 4) else VIOLET_DK, 5, 1.0, True)
    medal(m, 128, 94, 38, 12)
    m.part('tip')
    for x, x1, y1, col in ((-46, -34, -8, ICE_DK), (46, 62, -4, ICE_DK), (-20, -4, -18, FROST), (20, 24, -22, ICE_LT)):
        m.tube(spline([(128 + x, 34, -60, 12), (128 + (x + x1) / 2, 12, -72, 8), (128 + x1, y1, -84, 2)], 3), col, 5, 0.7)
    for x, y, r in ((78, 6, 9), (150, -14, 10), (196, 22, 8)):
        star(m, (x, y, -66), r * 1.5, r * .5, BRASS)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limb2(m, (X(52), 158, 10), (X(82), 176, 24), (X(90), 192, 48), 9, ICE_DK, ICE_LT, 1.7)
        for d in (-1, 0, 1):
            m.ball((X(90) + d * 10, 203, 57 - abs(d) * 4), (5, 8, 5), ICE_LT, 5, 3)
    m.part('arm_r')  # the coin it has just had away
    m.turned((222, 202, 64), (0.2, 0, 1), [(-5, 0), (-5, 23), (-2, 26), (3, 26), (6, 22), (4, 18), (4, 0)], lambda i, j: BRASS_DK if i in (1, 4) else BRASS, 14)
    star(m, (223, 202, 68), 12, 4, '#fff0a0~gold')
    return m


def stream(p, busy):
    k = (0.7, 1.3, 1.0)[busy]
    return dict(tail=(bend(2 * p, 8 * k), bend(p, 9 * k), bend(p, 12 * k, .1)), tip=(bend(2 * p, 14 * k, .2), 0, bend(p, 20 * k, .3)), jaw=(3 + bend(2 * p, 6 * k), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=16, own=stream, tail=0, over_the_top=0.8))
