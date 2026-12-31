"""Corky Swipe, the thief: a cormorant who dives into pockets, on the run with a coin in his beak. Run: blender -b --python sb_corm.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

F_, F_DK, F_LT, BIB, BEAK_, FOOT = '#3f5296~fur', '#2a3768~fur', '#6d86cf~fur', '#fbf1dc~fur', '#ff9a2b', '#48a9e6'
BONES = {
    'body': ((128, 200, 0), (128, 140, 0), None),
    'top': ((128, 112, 8), (128, 50, 14), 'body'),
    'jaw': ((128, 88, 40), (128, 98, 90), 'top'),
    'arm_l': ((92, 142, 0), (56, 196, 0), 'body'),
    'arm_r': ((164, 142, 0), (200, 196, 0), 'body'),
    'leg_l': ((112, 194, 0), (108, 236, 6), 'body'),
    'leg_r': ((144, 194, 0), (148, 236, 6), 'body'),
    'tail': ((128, 190, -28), (128, 214, -64), 'body'),
    'tie': ((128, 126, 34), (128, 176, 40), 'body'),
}


def build():
    m = BossModel('sb_corm')
    m.part('body')
    m.egg((128, 168, -4), (41, 42, 38), F_, 9, 6)
    m.ball((128, 174, 10), (28, 34, 29), BIB, 9, 5)
    m.tube([(128, 142, 0, 25), (128, 122, 4, 20), (128, 104, 6, 21)], F_, 9)
    m.part('tie')
    jacket(m, 128, 131, 4, 28, 0.95, 44, 0.95)
    m.part('top')
    m.egg((128, 74, 8), (36, 34, 34), F_, 10, 6)
    m.ball((128, 92, 18), (27, 20, 26), BIB, 9, 4)
    for k in range(4):  # a wet crest blown straight back
        m.tube([(128 - 15 + k * 10, 50, -2, 6), (128 - 21 + k * 14, 30 - (k % 2) * 6, -14, 5), (128 - 26 + k * 18, 20 - (k % 2) * 8, -30, 1.6)], F_LT if k % 2 else F_DK, 5, 0.7)
    lamp(m, 128, 46, 6, 0.95, 0, 26)
    eyes(m, 128, 70, 36, 17, 16, tilt=26, white='#fff8e2')
    # The hooked beak, a coin across it.
    m.tube(spline([(128, 86, 34, 13), (128, 88, 60, 10), (128, 90, 82, 7.4), (128, 98, 90, 4), (128, 106, 88, 1.6)], 4), BEAK_, 7, 0.62)
    m.part('jaw')
    m.tube([(128, 99, 34, 10), (128, 103, 58, 7), (128, 102, 76, 4)], '#d96f16', 7, 0.6)
    m.tube([(122, 95, 66, 18), (134, 95, 66, 18)], GOLD, 10)
    m.tube([(120.4, 95, 66, 12), (135.6, 95, 66, 12)], '#ffe07a~gold', 8)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(34), 140, -2, 13), (X(48), 160, -2, 17), (X(60), 184, 0, 13)], F_DK, 7, 0.5)
        for k in range(3):
            m.tube([(X(44 + k * 9), 164 + k * 8, 2, 9), (X(54 + k * 13), 196 + k * 2, 5, 3)], F_LT if k == 1 else F_, 5, 0.45)
        m.part(f'leg_{n}')
        m.tube([(X(16), 196, 0, 8), (X(18), 222, 4, 5.4)], FOOT, 6)
        for d in (-1, 0, 1):
            m.tube([(X(18), 230, 4, 6), (X(18) + d * 11, 236, 28 - abs(d) * 4, 4.6)], FOOT, 5, 0.6)
        m.ball((X(18), 235, 14), (12, 4, 12), '#2c84c2', 7, 3)
    m.part('tail')
    for d in (-1, 0, 1):
        m.tube([(128 + d * 6, 188, -30, 10), (128 + d * 20, 214, -62, 5)], F_DK if d else F_, 5, 0.5)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=20, stride=64, arms=20, tail=12, throw=(
        dict(body=(-20, 0, 10, 0, 2, 2), top=(-20, 0, 0), arm_l=(0, 80, 0), arm_r=(0, -80, 0)),
        dict(body=(36, 0, -6, 0, -4, -2), top=(20, 0, 0), jaw=(16, 0, 0), arm_l=(30, 40, 0), arm_r=(30, -40, 0)))))
