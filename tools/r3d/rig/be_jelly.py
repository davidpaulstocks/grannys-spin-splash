"""Stinger, the shooter: a jellyfish with a bell like a bad temper and four long arms that never hang still. Run: blender -b --python be_jelly.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

BELL, BELL_DK, BELL_LT, ARM, ARM_LT = '#b45cf0~wet', '#7a35c4~wet', '#e2a6ff~wet', '#ff6fb8~wet', '#ffb3dc~wet'
BONES = {
    'body': ((128, 130, 0), (128, 60, 0), None),
    'arm_l': ((84, 126, 14), (62, 190, 20), 'body'),
    'low_l': ((66, 180, 18), (54, 238, 14), 'arm_l'),
    'arm_r': ((172, 126, 14), (194, 190, 20), 'body'),
    'low_r': ((190, 180, 18), (202, 238, 14), 'arm_r'),
    'leg_l': ((112, 130, -10), (106, 200, -14), 'body'),
    'leg_r': ((146, 130, -10), (150, 200, -14), 'body'),
}


def build():
    m = BossModel('be_jelly')
    m.part('body')
    on = m.egg((128, 86, 0), (76, 66, 64), BELL, 16, 9)
    # The hem: a ring of frills.
    for j in range(14):
        a = TAU * j / 14
        m.ball((128 + math.sin(a) * 66, 122 + 4 * (j % 2), math.cos(a) * 56), (17, 13, 15), BELL_DK if j % 2 else BELL_LT, 6, 4)
    for x, y, r in ((86, 48, 11), (104, 34, 7), (170, 44, 9), (154, 30, 5)):
        m.ball(on.front(x, y, -1), (r, r * .8, 4), BELL_LT, 7, 3)
    eyes(m, 128, 80, 58, 27, 20, tilt=24, white='#fdfbe8')
    grin(m, on, 128, 112, 27, 15, 4, 1.8)
    towel(m, 128, 140, 0, 34, 0.9, 6.4, 34, 1)

    def ribbon(pts, n, c, r):
        m.tube(spline(pts, n), c, 5, 0.5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube(spline([(X(46), 126, 14, 11), (X(58), 150, 22, 10), (X(56), 170, 22, 9), (X(62), 186, 20, 8)], 5), ARM, 6)
        for k in range(3):
            m.ball((X(56 + (k == 2) * 2), 146 + k * 16, 30), (4, 4, 3), ARM_LT, 5, 3)
        m.part(f'low_{n}')
        m.tube(spline([(X(61), 180, 19, 8.4), (X(74), 200, 18, 7), (X(70), 222, 14, 6), (X(82), 236, 14, 5)], 5), ARM, 6)
        m.ball((X(84), 240, 14), (9, 9, 9), SUN, 7, 4)  # the sting glows
        m.part(f'leg_{n}')
        for d, l in ((10, 214), (28, 226)):
            ribbon([(X(d), 130, -14, 10), (X(d + 8), 156, -10, 12), (X(d - 4), 184, -16, 11), (X(d + 6), l, -12, 3)], 7, lambda i, j: ARM_LT if i % 2 else BELL_LT, 10)
    return m


def drift(p, busy):
    k = (1, 1.5, 1.7)[busy]
    return dict(arm_l=(bend(p, 14 * k), bend(p, 12 * k, .1), 0), low_l=(bend(p, 20 * k, -.2), bend(p, 22 * k, -.15), 0), arm_r=(bend(p, 14 * k, .5), -bend(p, 12 * k, .1), 0),
                low_r=(bend(p, 20 * k, .3), -bend(p, 22 * k, -.15), 0), leg_l=(bend(p, 12 * k, .3), bend(p, 9 * k, .4), 0), leg_r=(bend(p, 12 * k, .7), bend(p, 9 * k, .8), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=12, own=drift, throw=(
        dict(body=(-18, 0, 0, 0, 0, 3), arm_l=(-20, 70, 0), low_l=(0, 50, 0), arm_r=(-20, -70, 0), low_r=(0, -50, 0)),
        dict(body=(22, 0, 0, 0, -4, -1), arm_l=(80, 20, 0), low_l=(30, 0, 0), arm_r=(80, -20, 0), low_r=(30, 0, 0)))))
