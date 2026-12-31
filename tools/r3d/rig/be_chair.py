"""Snap, the sneak: a deckchair that folds up on people. The canvas is his face and the seat his lower jaw. Run: blender -b --python be_chair.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

WOOD, WOOD_DK, WOOD_LT = '#b5713a~wood', '#7f4a26~wood', '#d99a58~wood'
A, B = '#ff8a2e', '#ff4f8e'
BONES = {
    'body': ((128, 214, 0), (128, 130, -10), None),
    'top': ((128, 128, -6), (128, 30, -30), 'body'),
    'jaw': ((128, 156, 0), (128, 176, 74), 'body'),
    'leg_l': ((72, 176, 0), (66, 240, 18), 'body'),
    'leg_r': ((184, 176, 0), (190, 240, 18), 'body'),
    'arm_l': ((62, 126, -2), (56, 136, 52), 'body'),
    'arm_r': ((194, 126, -2), (200, 136, 52), 'body'),
}


def cloth(m, rows, n=7, thick=5.0, wide=44.0):
    """A striped canvas over (y, z) rows: `n` stripes across, sagging in the middle."""
    k = [i / n * 2 - 1 for i in range(n + 1)]
    ring = [[(128 + a * wide, y, z - 7 * (1 - a * a)) for a in k] + [(128 + a * wide, y + 1, z - 7 * (1 - a * a) - thick) for a in reversed(k)] for y, z in rows]
    m.rings(ring, lambda i, j: (A, CREAM, B)[(j if j < n else 2 * n - j) % 3] if j != n and j != 2 * n + 1 else WOOD_DK)


def build():
    m = BossModel('be_chair')
    m.part('top')
    back = lambda y: -4 - (128 - y) * 0.22
    cloth(m, [(y, back(y) + 4) for y in (34, 56, 80, 104, 132)])
    for s in (-1, 1):
        X = 128 + s * 54
        m.box((X, 82, -14), (12, 122, 12), WOOD, 1.5, (-12, 0, 0))
        m.ball((X, 21, back(21)), (9, 8, 9), WOOD_LT, 7, 4)
    m.tube([(70, 32, -24, 7), (186, 32, -24, 7)], WOOD_LT, 7)
    eyes(m, 128, 74, 0, 23, 19, tilt=26)
    for s in (-1, 1):
        m.ball((128 + s * 40, 96, 0), (8, 6, 3), '#ffb1c4', 6, 3)
    fangs(m, 128, 122, 6, 82, 7, 20, 4)
    m.tube([(86, 122, 4, 4), (128, 119, -1, 4.6), (170, 122, 4, 4)], WOOD_LT, 5)
    m.part('body')
    m.tube([(66, 214, -22, 6), (190, 214, -22, 6)], WOOD_DK, 6)
    for s in (-1, 1):
        X = 128 + s * 62
        m.tube([(X, 124, -4, 6.4), (X, 176, -14, 6.4), (X, 240, -34, 6.4)], WOOD_DK, 6)
    m.ball((128, 150, -2), (46, 16, 12), GUM, 9, 4)
    towel(m, 128, 134, -8, 58, 0.34, 6.4, 34, 1)
    m.part('jaw')
    ring = [(158, 2), (166, 26), (170, 50), (166, 76)]
    k = [i / 6 * 2 - 1 for i in range(7)]
    m.rings([[(128 + a * 44, y + 5 * (1 - a * a), z) for a in k] + [(128 + a * 44, y + 6 + 5 * (1 - a * a), z) for a in reversed(k)] for y, z in ring], lambda i, j: (A, CREAM, B)[(j if j < 7 else 13 - j) % 3])
    for s in (-1, 1):
        m.tube([(128 + s * 50, 160, 0, 6), (128 + s * 50, 170, 78, 6)], WOOD, 6)
    m.tube([(74, 170, 80, 7), (182, 170, 80, 7)], WOOD_LT, 7)
    fangs(m, 128, 166, 80, 88, 7, -18, 0)
    m.tube([(128, 164, 20, 14), (128, 162, 46, 14), (128, 162, 64, 9)], CORAL, 7, 0.4)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')
        m.tube([(X(58), 172, 0, 6.6), (X(60), 206, 12, 6.6), (X(62), 232, 20, 6.6)], WOOD, 6)
        m.ball((X(62), 236, 26), (11, 7, 15), WOOD_DK, 7, 4)
        m.part(f'arm_{n}')  # the armrests end in pegs like claws
        m.box((X(68), 128, 22), (14, 9, 58), WOOD_LT, 1.5, (6, 0, 0))
        for d in (-1, 1):
            m.tube([(X(68) + d * 5, 130, 48, 6), (X(68) + d * 11, 128, 62, 5), (X(68) + d * 4, 130, 74, 1.6)], WOOD, 5)
    return m


def chomp(p, busy):
    k = (0.5, 1, 0.7)[busy]
    return dict(jaw=(8 - 16 * k * abs(bend(p, 1)), 0, 0), top=(-6 * k * abs(bend(p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=4, stride=36, arms=12, own=chomp, over_the_top=0.8, throw=(
        dict(body=(-12, 0, 0, 0, 0, -1), top=(-24, 0, 0), jaw=(26, 0, 0), arm_l=(-30, 0, 0), arm_r=(-30, 0, 0)),
        dict(body=(24, 0, 0, 0, -6, 2), top=(26, 0, 0), jaw=(-26, 0, 0), arm_l=(20, 0, 0), arm_r=(20, 0, 0)))))
