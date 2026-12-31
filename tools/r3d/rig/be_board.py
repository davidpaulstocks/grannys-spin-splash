"""Wipeout, the carrier: a surfboard with a fin, a bite out of its rail and its own set of jaws. Run: blender -b --python be_board.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

DECK, DECK_DK, STRIPE, PALE = '#16b0b8~wet', '#0d7f8c~wet', '#ffd23f~wet', '#f7fbf4~wet'
BONES = {
    'body': ((128, 214, 0), (128, 160, 0), None),
    'top': ((128, 126, -14), (128, 40, -10), 'body'),
    'leg_l': ((108, 206, 0), (102, 238, 6), 'body'),
    'leg_r': ((148, 206, 0), (154, 238, 6), 'body'),
    'arm_l': ((86, 162, 4), (46, 186, 16), 'body'),
    'arm_r': ((170, 162, 4), (210, 186, 16), 'body'),
    'tail': ((128, 150, -14), (128, 150, -60), 'body'),
}


def half(y):
    """Half the board's width at height y."""
    t = min(1.0, max(0.0, (y - 4) / 212))
    return 49 * math.sin(math.pi * min(1, t ** 0.7 * 0.92 + 0.02)) ** 0.8


def slab(m, ys, curve):
    """The board between heights: a rounded slab whose deck is toward the eye; stripes run its length."""
    ks = (-1, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 1)
    rows = []
    for y in ys:
        w, z = half(y), curve(y)
        rows.append([(128 + k * w, y, z + 11 * (1 - k * k * 0.75)) for k in ks] + [(128 + k * w, y, z - 9 * (1 - k * k * 0.6)) for k in reversed(ks[1:-1])])
    m.rings(rows, lambda i, j: PALE if j in (0, 6) else (STRIPE if j in (2, 4) else (CORAL if j == 3 else (DECK if j < 7 else DECK_DK))))


def build():
    m = BossModel('be_board')
    nose = lambda y: 2 + max(0.0, 60 - y) ** 1.6 * 0.03
    m.part('body')
    slab(m, (132, 146, 164, 182, 200, 212, 218), lambda y: 2)
    # The lower jaw: gum and teeth along the cut.
    m.ball((128, 132, 3), (45, 9, 13), '#c9355c', 10, 4)
    m.ball((128, 128, 6), (32, 6, 11), CORAL, 8, 3)
    fangs(m, 128, 131, 16, 84, 7, -19, 5)
    towel(m, 128, 160, 0, 45, 0.42, 7, 34, -1)
    m.part('top')
    slab(m, (4, 13, 28, 44, 62, 82, 102, 116), nose)
    m.ball((128, 115, 3), (46, 8, 13), '#c9355c', 10, 4)
    fangs(m, 128, 114, 16, 86, 8, 21, 5)
    eyes(m, 128, 78, 15, 21, 18, tilt=26)
    for s in (-1, 1):
        for k in range(2):
            m.tube([(128 + s * (9 + k * 7), 46 - k * 2, 14, 1.8), (128 + s * (8 + k * 6), 37 - k * 2, 14, 1.8)], DECK_DK, 4)
    m.part('tail')  # the great fin behind, seen at both sides as it turns
    m.raw(
        [(124, 110, -6), (132, 110, -6), (124, 176, -6), (132, 176, -6), (126, 168, -36), (130, 168, -36), (128, 186, -68)],
        [(0, 1, 3, 2), (0, 2, 4), (1, 5, 3), (2, 3, 5, 4), (0, 4, 6), (1, 6, 5), (4, 5, 6), (0, 6, 1)], DECK_DK)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{n}')
        stub(m, s, 128 + s * 20, 128 + s * 28, 206, 240, DECK_DK, 9)
        m.part(f'arm_{n}')  # shark's fins
        X = lambda d: 128 + s * d
        m.rings([[(X(36), 146, 9), (X(36), 180, 9), (X(36), 180, -4), (X(36), 146, -4)], [(X(66), 160, 18), (X(62), 192, 16), (X(62), 192, 9), (X(66), 160, 10)],
                 [(X(94), 204, 24)]], lambda i, j: DECK if i == 0 else DECK_DK)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=22, up=5, lean=8, stride=44, arms=20, tail=8, throw=(
        dict(body=(-16, 0, 0, 0, 0, -1), top=(-46, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(28, 0, 0, 0, -5, 0), top=(6, 0, 0), arm_l=(40, -10, 0), arm_r=(40, 10, 0)))))
