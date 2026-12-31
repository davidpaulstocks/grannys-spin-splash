"""Wobblegum, the flyer: a pink jellyfish with a pleated skirt, heavy eyelids and eight thin curly legs. Run: blender -b --python se_jelly.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

BELL, BELL_D, BELL_L, SKIRT, LEG, LEG_L = '#ff84bb~wet', '#e2528f~wet', '#ffd2e6~wet', '#ffb0d3~wet', '#f0609e~wet', '#ff9ccb~wet'
BONES = {
    'body': ((128, 128, 0), (128, 60, 0), None),
    'hem': ((128, 122, 0), (128, 148, 0), 'body'),
    'tie': ((128, 34, 4), (128, 8, 8), 'body'),
    'arm_l': ((92, 136, 12), (76, 196, 16), 'body'),
    'low_l': ((78, 188, 16), (62, 244, 14), 'arm_l'),
    'arm_r': ((164, 136, 12), (180, 196, 16), 'body'),
    'low_r': ((178, 188, 16), (194, 244, 14), 'arm_r'),
    'leg_l': ((114, 138, -8), (110, 210, -10), 'body'),
    'leg_r': ((142, 138, -8), (146, 210, -10), 'body'),
}


def build():
    m = BossModel('se_jelly')
    m.part('body')
    on = m.lathe(128, [(28, 0), (31, 26), (42, 49), (60, 64), (82, 72), (104, 74), (122, 70), (132, 56), (134, 0)], lambda i, j: BELL_L if i == 0 else BELL_D if i > 5 else BELL, 18, 0, 0.9)
    f = type('F', (), {'front': lambda s, x, y, out=0.0: on.front(x, y, -out)})()
    for x, y, r in ((82, 62, 12), (98, 46, 7), (178, 58, 8)):
        m.ball(f.front(x, y, -1), (r, r * .85, 4), BELL_L, 7, 3)
    eyes(m, 128, 88, 60, 26, 20, tilt=18)
    for s in (-1, 1):  # sleepy lids: half of each eye, with lashes
        m.ball((128 + s * 26, 80, 60.5), (21.4, 13, 14.5), BELL_D, 9, 4)
        for k in (0, 1):
            m.tube([(128 + s * (44 + k * 3), 86 + k * 6, 58, 2.6), (128 + s * (55 + k * 2), 84 + k * 11, 60, 1.6)], INK, 4)
    m.tube([(128 + x, 114 + 5 * math.sin(x / 14 + .6), 66 - abs(x) * .2, 3.2) for x in (-18, -9, 0, 9, 18)], '#8a1f50', 5)
    m.ball((92, 110, 56), (9, 6, 4), '#ff5a9e', 6, 3)
    m.ball((164, 110, 56), (9, 6, 4), '#ff5a9e', 6, 3)
    m.part('tie')
    lure(m, 128, 32, 4, 0.95, 1, 0.5)
    m.part('hem')  # the pleated skirt
    n = 22
    ring = lambda y, r, w: [(128 + math.sin(TAU * j / n) * (r + (w if j % 2 else -w)), y + (4 if j % 2 else 0), math.cos(TAU * j / n) * (r + (w if j % 2 else -w)) * .9) for j in range(n)]
    m.rings([[(128, 124, 0)], ring(120, 66, 0), ring(134, 76, 4), ring(152, 84, 7), ring(150, 76, 7), [(128, 134, 0)]], lambda i, j: BELL_L if i in (2, 3) and j % 2 else SKIRT if i < 3 else BELL_D)
    for s, k in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{k}')
        m.tube(spline([(X(38), 140, 12, 8), (X(52), 160, 20, 7), (X(42), 178, 18, 6.4), (X(50), 192, 16, 6)], 6), LEG, 6)
        m.tube(spline([(X(56), 140, -8, 7), (X(70), 162, -4, 6), (X(60), 184, -6, 5), (X(74), 206, -4, 3)], 6), LEG_L, 5)
        m.part(f'low_{k}')
        m.tube(spline([(X(50), 188, 16, 6), (X(62), 206, 14, 5.4), (X(50), 222, 14, 5), (X(60), 238, 18, 4.4), (X(72), 232, 20, 3)], 8), LEG, 6)
        m.part(f'leg_{k}')
        m.tube(spline([(X(16), 140, 0, 8), (X(26), 164, 4, 7), (X(12), 188, 2, 6), (X(24), 212, 2, 5), (X(14), 230, 6, 3)], 8), LEG_L, 6)
        m.tube(spline([(X(28), 140, -20, 7), (X(16), 170, -22, 6), (X(30), 198, -20, 5), (X(20), 220, -20, 3)], 6), LEG, 5)
    return m


def drift(p, busy):
    k = (1, 1.5, 1.7)[busy]
    squeeze = bend(2 * p, 3.2 * k)
    return dict(hem=(0, 0, bend(p, 5 * k), 0, 0, squeeze), arm_l=(bend(p, 12 * k), bend(p, 14 * k, .1), 0), low_l=(bend(p, 16 * k, -.2), bend(p, 26 * k, -.15), 0), arm_r=(bend(p, 12 * k, .5), -bend(p, 14 * k, .1), 0),
                low_r=(bend(p, 16 * k, .3), -bend(p, 26 * k, -.15), 0), leg_l=(bend(p, 14 * k, .3), bend(p, 11 * k, .4), 0), leg_r=(bend(p, 14 * k, .7), bend(p, 11 * k, .8), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=12, own=drift))
