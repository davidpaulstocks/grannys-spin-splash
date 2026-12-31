"""Private Waddle, the fodder: a penguin with a chip on his shoulder and the Admiral's cap over one eye. Run: blender -b --python an_penguin.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

COAT, COAT_DK, BIB, BLUSH = '#34437e~wet', '#232c5a~wet', '#fff4dc', '#ffb347'
BONES = {
    'body': ((128, 206, 0), (128, 140, 0), None),
    'top': ((128, 122, 4), (128, 60, 8), 'body'),
    'jaw': ((128, 104, 40), (128, 110, 74), 'top'),
    'arm_l': ((82, 140, 0), (54, 194, 8), 'body'),
    'arm_r': ((174, 140, 0), (202, 194, 8), 'body'),
    'tail': ((128, 208, -36), (128, 226, -60), 'body'),
    'tie': ((128, 130, 40), (128, 164, 46), 'body'),
    **legs(22),
}


def build():
    m = BossModel('an_penguin')
    m.part('body')
    m.egg((128, 170, -2), (56, 54, 46), COAT, 14, 9)
    m.egg((128, 176, 12), (42, 46, 39), BIB, 13, 8)
    m.part('top')
    head = m.egg((128, 88, 2), (47, 43, 42), COAT, 14, 9)
    for s in (-1, 1):  # the white of his face runs up round each eye, a gold blaze behind it
        m.ball((128 + s * 19, 90, 24), (23, 26, 23), BIB, 10, 6)
        m.tube([(128 + s * 42, 84, 12, 5), (128 + s * 44, 100, 12, 8), (128 + s * 36, 114, 16, 4)], BLUSH, 6)
    eyes(m, 128, 82, 41, 19, 17, tilt=26)
    m.tube([(128, 97, 38, 14), (128, 99, 56, 11), (128, 104, 72, 4)], BEAK, 8, 0.7)
    cap(m, 134, 52, 6, 1.08, 13)
    m.part('jaw')
    m.tube([(128, 108, 36, 11), (128, 111, 52, 8), (128, 112, 64, 3)], BEAK_DK, 7, 0.6)
    m.part('tie')
    scarf(m, 128, 130, 2, 40, 0.95, 0.92, out=15)
    m.part('tail')
    for d in (-1, 0, 1):
        m.tube([(128 + d * 7, 206, -34, 10), (128 + d * 14, 228, -58, 3)], COAT_DK, 5, 0.5)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        flipper(m, s, [(44, 142, 0, 14), (62, 164, 4, 17), (76, 192, 8, 13), (80, 208, 12, 5)], COAT, COAT_DK)
        m.part(f'leg_{n}')
        m.tube([(128 + s * 22, 206, 4, 11), (128 + s * 24, 228, 8, 8)], COAT_DK, 6)
        web(m, 128 + s * 24, 236, 10, s, BEAK, 1.15)
    return m


def waddle(p, busy):
    k = (0.3, 1, 0.8)[busy]
    f = bend(p, 1)
    return dict(body=(0, 0, 11 * k * f), arm_l=(0, 20 * k + 14 * k * bend(2 * p, 1), 0), arm_r=(0, -20 * k - 14 * k * bend(2 * p, 1, .5), 0), jaw=(4 + 7 * k * abs(bend(2 * p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=5, stride=34, arms=14, own=waddle))
