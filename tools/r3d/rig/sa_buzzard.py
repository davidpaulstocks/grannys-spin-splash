"""Bart's Buzzard, the gang's flyer: a scruffy plum vulture with a bald pink head and a long neck. Run: blender -b --python sa_buzzard.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

DOWN, DOWN_DK, DOWN_LT, RUFF = '#5d4a78~fur', '#40335c~fur', '#8a74a8~fur', '#f4ecdc~fur'
SKIN, SKIN_DK, BEAK, BEAK_DK = '#f08f8f', '#cf6670', '#ffbf3f', '#d98a2b'
BONES = {
    'body': ((128, 190, 0), (128, 120, 0), None),
    'top': ((128, 122, 30), (128, 60, 60), 'body'),
    'tie': ((128, 132, 44), (128, 180, 50), 'body'),
    'arm_l': ((94, 134, -6), (10, 110, -16), 'body'),
    'arm_r': ((162, 134, -6), (246, 110, -16), 'body'),
    'leg_l': ((110, 196, 0), (106, 236, 10), 'body'),
    'leg_r': ((146, 196, 0), (150, 236, 10), 'body'),
    'tail': ((128, 188, -34), (128, 216, -84), 'body'),
}


def build():
    m = RigModel('sa_buzzard')
    m.part('body')
    belly = m.egg((128, 164, 0), (45, 46, 40), DOWN, 10, 6)
    m.tufts(belly, 12, 24, 18, lambda i, ny: (DOWN_LT, DOWN, DOWN_DK)[i % 3], lambda x, y, z: z < -0.3 or y < -0.5, 0.35)
    for j in range(9):  # the white ruff
        a = TAU * j / 9
        m.ball((128 + math.sin(a) * 27, 128 + 4 * math.cos(a), 10 + math.cos(a) * 24), (16, 11, 15), RUFF, 5, 2)
    m.part('tie')
    bandana(m, 128, 136, 12, 34, 44, True, 0.95, 7)
    m.part('top')
    m.tube(spline([(128, 134, 14, 13), (128, 108, 30, 11.5), (128, 88, 28, 11), (128, 70, 34, 13)], 6), SKIN_DK, 8)
    m.ball((128, 58, 42), (28, 25, 28), SKIN, 10, 6)
    # The hooked beak, and a heavy upper lid of a brow.
    m.tube([(128, 62, 60, 13), (128, 64, 82, 10.5), (128, 74, 98, 7), (128, 90, 101, 1.6)], BEAK, 7)
    m.tube([(128, 74, 60, 9), (128, 79, 78, 6.4), (128, 80, 88, 2)], BEAK_DK, 6)
    eyes(m, 128, 48, 60, 15, 12, look=(0, 2), tilt=28)
    for k in range(2):  # two hairs
        m.tube([(122 + k * 6, 36, 38, 2), (116 + k * 12, 16 - (k % 2) * 6, 32, 1)], DOWN_DK, 3)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        X = lambda d: 128 + s * d
        m.tube([(X(28), 136, -4, 13), (X(60), 118, -8, 12), (X(90), 116, -12, 8)], DOWN_LT, 7, 0.7)
        # Flight feathers like fingers, longest in the middle.
        for k in range(6):
            q = k / 5
            root = (X(40 + 50 * q), 126 - 8 * q, -10)
            tip = (X(58 + 64 * q), 196 - 88 * q ** 1.4, -18 - 5 * q)
            mid = [(a + b) / 2 for a, b in zip(root, tip)]
            m.tube([(*root, 7), (mid[0], mid[1], mid[2] + 2, 11), (*tip, 4)], DOWN if k % 2 else DOWN_DK, 4, 0.4)
        for k in range(4):
            m.ball((X(44 + 14 * k), 124 - 3 * k, 2), (12, 13, 6), DOWN_LT, 5, 2)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.ball((128 + s * 18, 202, 2), (13, 14, 13), DOWN_DK, 7, 4)
        m.tube([(128 + s * 19, 208, 4, 4), (128 + s * 21, 232, 6, 4)], BEAK_DK, 5)
        for d in (-1, 0, 1):
            m.tube([(128 + s * 21, 232, 6, 4), (128 + s * 21 + d * 11, 238, 22, 2)], BEAK, 4)
    m.part('tail')
    for k in range(5):
        d = k - 2
        m.tube([(128 + d * 6, 190, -32, 6), (128 + d * 13, 206, -58, 9), (128 + d * 19, 220, -84, 4)], DOWN_DK if k % 2 else DOWN, 4, 0.45)
    return m


def crane(p, busy):
    return dict(top=(bend(2 * p, 7, .2), 0, bend(p, 6)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=12, flap=46, own=crane, over_the_top=0.7, throw=(
        dict(body=(-26, 0, 0, 0, 2, 3), arm_l=(0, 62, 0), arm_r=(0, -62, 0), top=(-30, 0, 0)),
        dict(body=(30, 0, 0, 0, -6, -3), arm_l=(0, -30, 0), arm_r=(0, 30, 0), top=(34, 0, 0)))))
