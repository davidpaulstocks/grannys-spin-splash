"""Racket, the gang's flyer: a scarlet macaw with yellow and blue in his wings, a white cheek and a beak like a bolt cutter. Run: blender -b --python ju_macaw.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

RED_, RED_D, YEL, BLU, BLU_D = '#ee3b34~fur', '#b92431~fur', '#ffc933~fur', '#2f86e8~fur', '#1f56b4~fur'
CHEEK, BEAK, BEAK_D, CLAW = '#fff3e4', '#33364f', '#1f2138', '#6b6f8c'
BONES = {
    'body': ((128, 190, 0), (128, 120, 0), None),
    'top': ((128, 128, 14), (128, 60, 30), 'body'),
    'jaw': ((128, 104, 44), (128, 116, 74), 'top'),
    'tie': ((128, 140, 34), (128, 180, 44), 'body'),
    'arm_l': ((92, 140, -6), (8, 108, -16), 'body'),
    'arm_r': ((164, 140, -6), (248, 108, -16), 'body'),
    'leg_l': ((112, 196, 6), (108, 226, 20), 'body'),
    'leg_r': ((144, 196, 6), (148, 226, 20), 'body'),
    'tail': ((128, 190, -30), (128, 246, -90), 'body'),
}


def build():
    m = RigModel('ju_macaw')
    m.part('body')
    belly = m.egg((128, 164, 0), (42, 42, 38), RED_, 10, 6)
    m.tufts(belly, 14, 20, 17, lambda i, ny: (RED_D, RED_)[i % 2], lambda x, y, z: z < -0.2 or y < -0.4, 0.3)
    m.part('tie')
    garland(m, 128, 138, 8, 34, 0.95, 5, 0.55, 16)
    m.part('top')
    m.ball((128, 86, 18), (43, 40, 40), RED_, 12, 7)
    for k in range(4):  # a crest thrown back
        leaf(m, (128 + (k - 1.5) * 8, 54, 14 - k % 2 * 6), (128 + (k - 1.5) * 20, 20 + 6 * abs(k - 1.5), -14), 17, (RED_, YEL, RED_D, YEL)[k], (0, -0.4, 1))
    for s in (-1, 1):
        m.ball((128 + s * 24, 94, 40), (21, 24, 15), CHEEK, 9, 5)
        for q in range(3):
            m.strip((128 + s * (24 + q * 2), 104 + q * 5, 55 - q * 2), (128 + s * (38 - q), 101 + q * 5, 47 - q * 2), 2, RED_D, 1)
    # The beak: a great hook, its ridge pale.
    m.tube(spline([(128, 82, 52, 18), (128, 84, 74, 17), (128, 98, 91, 12), (128, 118, 94, 3)], 6), lambda i, j: CHEEK if i < 2 else BEAK, 9)
    eyes(m, 128, 76, 50, 24, 13, look=(0, 2), tilt=26, white='#fff8c4')
    m.part('jaw')
    m.tube([(128, 106, 44, 12), (128, 113, 66, 11), (128, 111, 78, 5)], BEAK_D, 8, 0.8)
    m.ball((128, 104, 66), (6, 4, 11), '#ff7f96', 6, 3)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        X = lambda d: 128 + s * d
        m.tube([(X(26), 140, -4, 15), (X(60), 118, -8, 14), (X(92), 112, -12, 8)], RED_, 7, 0.7)
        for k in range(7):  # flight feathers: yellow within, then blue, the longest outside
            q = k / 6
            root = (X(34 + 58 * q), 130 - 14 * q, -10)
            tip = (X(46 + 78 * q), 200 - 96 * q ** 1.5, -18 - 5 * q)
            leaf(m, root, tip, 27, BLU_D if k % 2 else BLU, (0, 0, 1), 0.6, 0.12)
        for k in range(5):
            q = k / 4
            leaf(m, (X(32 + 54 * q), 128 - 12 * q, -1), (X(40 + 62 * q), 166 - 44 * q, -6), 22, YEL, (0, 0, 1), 0.6, 0.14)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.ball((128 + s * 16, 200, 8), (12, 12, 12), RED_D, 7, 4)
        for d in (-1, 0, 1):
            m.tube([(128 + s * 17, 210, 12, 5), (128 + s * 17 + d * 9, 222, 24, 4), (128 + s * 17 + d * 10, 230, 22, 2)], CLAW, 4)
    m.part('tail')
    for k in range(5):
        d = k - 2
        leaf(m, (128 + d * 5, 186, -26), (128 + d * 17, 250 - 6 * abs(d), -96 + 8 * abs(d)), 18, (BLU, RED_, YEL, RED_D, BLU_D)[k], (0, -0.6, 1), 0.7, 0.16)
    return m


def squawk(p, busy):
    k = (1, 1.4, 1)[busy]
    return dict(jaw=(8 + bend(3 * p, 10 * k), 0, 0), top=(bend(2 * p, 6, .2), 0, bend(p, 7)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=12, flap=50, own=squawk, over_the_top=0.7, throw=(
        dict(body=(-26, 0, 0, 0, 2, 3), arm_l=(0, 62, 0), arm_r=(0, -62, 0), top=(-26, 0, 0), jaw=(24, 0, 0)),
        dict(body=(30, 0, 0, 0, -6, -3), arm_l=(0, -30, 0), arm_r=(0, 30, 0), top=(26, 0, 0), jaw=(30, 0, 0)))))
