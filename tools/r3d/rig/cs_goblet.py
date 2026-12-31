"""Slosh, the fodder: the feast's golden goblet, full to the brim and tipping as it comes. Run: blender -b --python cs_goblet.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 206, 0), (128, 130, 0), None),
    'tail': ((128, 52, 0), (128, 20, 0), 'body'),
    'leg_l': ((112, 214, 0), (104, 236, 6), 'body'),
    'leg_r': ((144, 214, 0), (152, 236, 6), 'body'),
    'arm_l': ((66, 96, 0), (30, 130, 16), 'body'),
    'arm_r': ((190, 96, 0), (226, 130, 16), 'body'),
}
DRINK, DRINK_LT = '#ff5fa0~wet', '#ffa3c8~wet'


def build():
    m = BossModel('cs_goblet')
    m.part('body')
    cup = Face(m.lathe(128, [(48, 0), (48, 58), (44, 66), (50, 71), (58, 68), (96, 70), (126, 62), (148, 42), (160, 20), (164, 15), (176, 14), (182, 24), (188, 15), (196, 18), (206, 46), (214, 50), (218, 0)],
                             lambda i, j: '#ffe08a~gold' if i in (1, 2, 3, 11, 14) else (BRASS if j % 3 else '#ffdb6b~gold'), 18, 0))
    eyes(m, 128, 84, 62, 24, 18, tilt=26)
    grin(m, cup, 128, 122, 34, 22, 4, 1.4, 0.12)
    for s in (-1, 1):  # jewels
        m.ball(cup.front(128 + s * 53, 104, 1), (8, 9, 8), '#3fc0e0~wet' if s > 0 else '#7fdc8a~wet', 6, 4)
    tabard(m, 128, 168, 0, 20, 34, 1.0, 21)
    m.part('tail')  # what is in it: a wave standing up over the brim, and drops off it
    m.ball((128, 48, 0), (56, 11, 56), DRINK, 13, 4)
    m.tube(spline([(84, 46, 8, 13), (104, 26, 14, 16), (130, 30, 16, 14), (154, 12, 8, 12), (176, 18, 0, 4)], 4), lambda i, j: DRINK_LT if j in (0, 1) else DRINK, 7)
    for x, y, z, r in ((190, 8, 0, 6), (98, 8, 18, 5), (150, -4, 10, 4.4)):
        m.ball((x, y, z), r, DRINK_LT, 6, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # its handles are its arms, a fist on the end of each
        m.tube(spline([(X(64), 74, 0, 7), (X(92), 74, 6, 8), (X(104), 104, 14, 8), (X(94), 130, 26, 7)], 4), BRASS_DK, 6)
        m.ball((X(92), 138, 28), (14, 13, 12), BRASS, 7, 5)
        m.part(f'leg_{n}')
        leg(m, s, X(18), X(24), 212, 240, BRASS_DK, 8, 1.0)
    return m


def slop(p, busy):
    k = (0.8, 1.5, 1.2)[busy]
    return dict(tail=(bend(p, 9 * k, .2), 0, bend(p, 13 * k, .35)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6, lean=5, tail=14, own=slop))
