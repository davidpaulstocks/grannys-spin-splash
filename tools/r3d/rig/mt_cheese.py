"""Wheely Whiff, the fodder: a whole wheel of mountain cheese rolling down on you, a slice cut out for his mouth and the holes for freckles.
Run: blender -b --python mt_cheese.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

PASTE, PASTE_DK, PASTE_LT, RIND, RIND_LT = '#ffd35c', '#e0a13a', '#ffe796', '#cf7a34~leather', '#eda04e~leather'
BONES = {
    'body': ((128, 208, 0), (128, 120, 0), None),
    'jaw': ((128, 134, 0), (128, 200, 20), 'body'),
    'arm_l': ((44, 132, 0), (14, 164, 18), 'body'),
    'arm_r': ((212, 132, 0), (242, 164, 18), 'body'),
    'leg_l': ((104, 208, 0), (98, 238, 8), 'body'),
    'leg_r': ((152, 208, 0), (158, 238, 8), 'body'),
}
R, D, CY = 86, 34, 118


def slab(m, a0, a1, n, cy=CY):
    """A piece of the wheel from one angle to another (0 up, clockwise): two pale faces, a rind round the edge, cut sides."""
    ang = [a0 + (a1 - a0) * i / n for i in range(n + 1)]
    pts = [(0, 0)] + [(math.sin(a), -math.cos(a)) for a in ang]
    layer = lambda z, r: [(128 + x * r, cy + y * r, z) for x, y in pts]
    rows = [layer(D, R - 9), layer(D - 7, R), layer(7 - D, R), layer(-D, R - 9)]
    v, k, f, c = [p for r in rows for p in r], n + 2, [], []
    f.append(list(range(k)))
    c.append(PASTE)
    f.append(list(range(3 * k, 4 * k))[::-1])
    c.append(PASTE_DK)
    for j in range(3):
        for i in range(k):
            q = (i + 1) % k
            f.append([j * k + i, (j + 1) * k + i, (j + 1) * k + q, j * k + q])
            cut = i == 0 or q == 0
            c.append(PASTE_LT if cut else (RIND if j == 1 and i % 2 else RIND_LT))
    m.raw(v, f, c)


def build():
    m = BossModel('mt_cheese')
    m.part('body')
    slab(m, math.radians(-122), math.radians(122), 15)
    for x, y, r in ((74, 78, 9), (186, 86, 7), (62, 124, 7), (150, 48, 8), (104, 50, 5), (192, 128, 9)):  # the holes
        m.ball((x, y, D - 1), (r, r * 0.92, 3), PASTE_DK, 8, 3)
        m.ball((x + 1.2, y + 1.4, D + 0.6), (r * 0.72, r * 0.62, 2.4), '#b0722a', 7, 3)
    eyes(m, 128, 84, D - 2, 25, 19, tilt=26)
    fangs(m, 128, 128, D - 6, 76, 6, 17, -26, '#fffdf0')
    # Red wax with a ribbon of his boss's: the scarf goes round the wheel like a sash.
    m.part('jaw')
    slab(m, math.radians(140), math.radians(220), 6, CY + 8)
    m.tube(spline([(128, 150, D - 14, 13), (128, 146, D + 2, 17), (128, 156, D + 14, 16), (128, 172, D + 14, 9)], 3), '#f0708a', 9, 0.6)
    for s in (-1, 1):
        fang(m, 128 + s * 27, 164, D - 3, 13, -17, '#fffdf0')
    scrap(m, 128, 196, 0, 40, 28, 0.86, 0.45)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limbs(m, (X(80), 130, 0), (X(104), 136, 10), (X(108), 162, 24), 7, PASTE_DK, RED, 1.9)
        m.part(f'leg_{n}')
        m.tube([(X(24), 196, 0, 8), (X(26), 226, 2, 7)], PASTE_DK, 6)
        climber(m, X(27), 242, 2, s)
    return m


def munch(p, busy):
    k = (5, 16, 9)[busy]
    return dict(jaw=(2 + k * max(0.0, bend(2 * p, 1)), 0, bend(p, k * .4)))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=7, lean=5, own=munch))
