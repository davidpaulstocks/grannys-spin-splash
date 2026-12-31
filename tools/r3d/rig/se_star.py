"""Twinkle Toes, the fodder: a starfish who dances along on two of its five points. Run: blender -b --python se_star.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

SKIN, EDGE, DOT, PALE = '#ffc02e~wet', '#f0762a~wet', '#fff0b8', '#ffe08a~wet'
BONES = {
    'body': ((128, 170, 0), (128, 120, 0), None),
    'top': ((128, 100, 0), (128, 40, 0), 'body'),
    'tie': ((128, 40, 6), (128, 10, 8), 'top'),
    'arm_l': ((94, 122, 0), (22, 100, 6), 'body'),
    'arm_r': ((162, 122, 0), (234, 100, 6), 'body'),
    'leg_l': ((108, 160, 0), (78, 238, 6), 'body'),
    'leg_r': ((148, 160, 0), (178, 238, 6), 'body'),
}


def point(m, a, b, bow, r=33.0):
    """One arm of the star: fat at its root, orange along the edge, with a row of pale dots down it."""
    a, b = Vector(a), Vector(b)
    mid = a + (b - a) * 0.55 + Vector(bow)
    m.tube([(*a, r), (*(a + (mid - a) * 0.6), r * 0.8), (*mid, r * 0.6), (*b, r * 0.3)], lambda i, j: SKIN if j in (0, 1, 7, 8, 9, 2) else EDGE, 10, 0.72)
    for t, q in ((0.42, 6), (0.62, 5), (0.8, 4), (0.95, 3)):
        p = a + (mid - a) * min(1, t / 0.55) if t < 0.55 else mid + (b - mid) * ((t - 0.55) / 0.45)
        m.ball((p.x, p.y, p.z + r * (0.72 - 0.5 * t) + 0.6), (q, q, 2.6), DOT, 6, 3)


def build():
    m = BossModel('se_star')
    m.part('body')
    face = m.egg((128, 130, 2), (47, 45, 31), SKIN, 14, 7)
    eyes(m, 128, 118, 29, 18, 16, tilt=26)
    grin(m, face, 128, 146, 24, 17, 4, 1.4, 0.14)
    for s in (-1, 1):
        m.ball((128 + s * 36, 140, 22), (8, 6, 4), '#ff8a5c', 6, 3)
    m.part('top')
    point(m, (128, 108, 0), (128, 32, 0), (0, 0, 2))
    m.part('tie')
    lure(m, 128, 36, 4, 0.9, 1, 0.55)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        point(m, (128 + s * 20, 124, 0), (128 + s * 104, 92, 4), (0, 6, 2))
        m.part(f'leg_{n}')
        point(m, (128 + s * 14, 146, 0), (128 + s * 50, 228, 4), (s * 4, 0, 2), 31)
        m.ball((128 + s * 52, 230, 10), (15, 10, 18), '#ff5f8f~rubber', 8, 4)  # dancing shoes
        m.tube([(128 + s * 44, 214, 14, 3), (128 + s * 58, 216, 14, 3)], '#fff3dc', 4)
    return m


def swagger(p, busy):
    k = (0.5, 1.3, 1.0)[busy]
    return dict(body=(0, 0, bend(p, 9 * k)), top=(0, 0, -bend(p, 14 * k)), arm_l=(0, bend(p, 16 * k, .1), 0), arm_r=(0, bend(p, 16 * k, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=7, lean=2, own=swagger))
