"""Coo-Coo, the Train gang's flyer: a stout station pigeon in a porter's cap with somebody's ticket in its beak. Run: blender -b --python tr_pigeon.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

GREY, GREY_DK, GREY_LT, SLATE = '#93a3c4', '#6d7ca3', '#c9d3e8', '#434c70'
GREEN, PURPLE, LEG = '#3fae92~wet', '#a765b8~wet', '#ef7a6e'
BONES = {
    'body': ((128, 178, 0), (128, 130, 0), None),
    'top': ((128, 118, 10), (128, 70, 14), 'body'),
    'tie': ((128, 104, 58), (128, 136, 72), 'top'),
    'arm_l': ((92, 136, 0), (30, 120, -8), 'body'),
    'arm_r': ((164, 136, 0), (226, 120, -8), 'body'),
    'tail': ((128, 176, -34), (128, 190, -78), 'body'),
    'leg_l': ((112, 206, 4), (112, 232, 10), 'body'),
    'leg_r': ((144, 206, 4), (144, 232, 10), 'body'),
}


def build():
    m = RigModel('tr_pigeon')
    m.part('body')
    m.ball((128, 168, 0), (47, 46, 45), GREY, 12, 7)
    m.ball((128, 176, 18), (36, 34, 30), GREY_LT, 11, 6)
    # The neck shines green, then purple.
    m.lathe(128, [(108, 24), (118, 28), (127, 32)], GREEN, 11, 8)
    m.lathe(128, [(126, 32), (136, 37), (146, 41)], PURPLE, 11, 6)
    m.part('top')
    m.ball((128, 88, 14), (32, 31, 30), GREY, 11, 6)
    eyes(m, 128, 82, 36, 15, 12.5, white='#ffcf5a')
    fang(m, 128, 102, 46, 26, 14, '#5a5470', 22)
    m.tube([(128, 96, 42, 9), (128, 100, 56, 6.4), (128, 107, 66, 2.2)], '#5a5470', 6)
    for s in (-1, 1):
        m.ball((128 + s * 6, 93, 46), (7, 5, 6), WHITE, 7, 4)
    cap(m, 128, 66, 10, 25, 0.6)
    m.part('tie')
    m.box((128, 112, 66), (58, 26, 3), '#ffd84d', 1.5, (0, 0, 8))
    m.box((128, 112, 68), (42, 14, 1.6), '#fff3c4', 0, (0, 0, 8))
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        # A real wing: the arm, then three rows of feathers with two dark bars.
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(34), 138, 0, 12), (X(62), 124, -4, 10), (X(98), 118, -8, 5)], GREY, 7)
        for k in range(5):
            a = 45 + k * 14
            top, foot = (X(a), 126 - k * 1.2, -4 - k), (X(a + 5 + k * 2.2), 178 - k * 6.6, -8 - k)
            m.tube([(*top, 8), (*[(p + q) / 2 for p, q in zip(top, foot)], 10), (*foot, 3.6)], GREY_LT if k % 2 else GREY, 5, 0.42)
            m.ball((X(a + 4 + k * 1.4), 160 - k * 5, -1.6 - k), (7.6, 4.4, 3), SLATE, 5, 2)
        for k in range(3):
            m.tube([(X(100 + k * 3), 120 + k * 4, -9, 5), (X(118 + k * 2), 124 + k * 11, -10, 2)], GREY_DK, 5, 0.5)
    m.part('tail')
    for k in range(-2, 3):
        m.tube([(128 + k * 7, 176, -36, 6), (128 + k * 13, 188, -62, 8), (128 + k * 17, 196, -82, 5)], SLATE if k % 2 else GREY_DK, 5, 0.4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 16, 206, 4, 5), (128 + s * 16, 228, 8, 4)], LEG, 5)
        for k in (-1, 0, 1):
            m.tube([(128 + s * 16, 228, 8, 3.6), (128 + s * 16 + k * 10, 234, 24, 2.4)], LEG, 4)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=48, tail=12, own=lambda p, busy: dict(top=(0, 0, 0, 0, -3 * abs(bend(2 * p, 1)), 0))))
