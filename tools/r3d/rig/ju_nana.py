"""The Bunch, three bananas in one skin's worth of trouble: the middle one does the shouting, the outer two flap. Run: blender -b --python ju_nana.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

SKIN, SKIN_DK, SKIN_LT, TIP, STEM, GREEN = '#ffd02e', '#e8a41f', '#ffe88a', '#6b4526', '#8a6a35', '#c6d44a'
BONES = {
    'body': ((128, 226, 0), (128, 130, 0), None),
    'top': ((128, 92, 10), (128, 40, 0), 'body'),
    'tie': ((128, 66, 20), (128, 96, 30), 'body'),
    'arm_l': ((114, 62, -6), (50, 160, 6), 'body'),
    'arm_r': ((142, 62, -6), (206, 160, 6), 'body'),
    'leg_l': ((108, 214, 4), (104, 238, 10), 'body'),
    'leg_r': ((148, 214, 4), (152, 238, 10), 'body'),
}


def banana(m, pts, n=7):
    """A banana along `pts`: six flats round it, two of them its darker edge."""
    m.tube(spline(pts, n), lambda i, j: TIP if i >= n - 1 else (GREEN if i == 0 else (SKIN, SKIN_LT, SKIN, SKIN_DK, SKIN, SKIN_DK)[j % 6]), 6)


def build():
    m = RigModel('ju_nana')
    m.part('body')
    # The middle one stands on its tip, its belly to the eye.
    banana(m, [(128, 52, -4, 12), (128, 84, 16, 31), (128, 136, 32, 42), (128, 186, 22, 36), (128, 218, 2, 13), (128, 228, -4, 6)], 9)
    m.part('top')
    m.tube([(128, 66, -4, 15), (128, 40, -6, 13), (130, 20, -8, 15)], STEM, 7)
    m.ball((130, 13, -8), (16, 6, 15), TIP, 8, 3)
    m.part('tie')
    garland(m, 128, 72, -2, 31, 0.95, 5, 0.7, 16, 5)
    m.part('body')
    eyes(m, 128, 118, 62, 20, 17, look=(0, 3), tilt=24)
    mouth(m, 128, 158, 62, 22, 14)
    fangs(m, 128, 148, 69, 32, 3, 9)
    for s in (-1, 1):
        m.ball((128 + s * 32, 146, 52), (8, 5, 5), '#ff9d6b', 6, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        banana(m, [(X(8), 54, -10, 10), (X(38), 82, -8, 22), (X(66), 124, -2, 29), (X(80), 168, 4, 23), (X(80), 194, 8, 9), (X(79), 202, 9, 5)], 7)
        # The outer two have half a face each.
        for q in (-1, 1):
            m.ball((X(64) + q * 10, 118, 23), (8, 9, 5), WHITE, 7, 3)
            m.ball((X(64) + q * 10 - s, 120, 27), (3.6, 4.2, 2), INK, 5, 2)
            m.box((X(64) + q * 10, 109, 26), (18, 5, 5), INK, 0, (0, 0, -q * 22))
        m.tube([(X(58), 142, 24, 2.4), (X(67), 138, 26, 2.6), (X(77), 143, 22, 2.4)], INK, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 17, 206, 6, 7), (128 + s * 23, 228, 10, 6)], TIP, 6)
        m.ball((128 + s * 25, 234, 17), (14, 8, 19), '#ff6a3d~rubber', 8, 4)
    return m


def flap(p, busy):
    k = (1, 1.7, 1)[busy]
    return dict(arm_l=(0, 9 + bend(2 * p, 9 * k), 0), arm_r=(0, -9 - bend(2 * p, 9 * k, .15), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=0, up=5.5, lean=4, own=flap, over_the_top=0.8))
