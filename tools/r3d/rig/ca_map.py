"""Flapmap, the Bunch's flyer: a road map that will never fold up again, flapping along on its own creases. Run: blender -b --python ca_map.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

SEA, SEA_DK, LAND, ROAD, BACK_ = '#7fd6b0', '#59b893', '#fdf1cf', '#ee5f9b', '#d9e2ea'
BONES = {
    'body': ((128, 140, 0), (128, 100, 0), None),
    'arm_l': ((100, 132, -14), (54, 126, 12), 'body'),
    'arm_r': ((156, 132, -14), (202, 126, 12), 'body'),
    'tip_l': ((54, 128, 14), (10, 124, -14), 'arm_l'),
    'tip_r': ((202, 128, 14), (246, 124, -14), 'arm_r'),
    'top': ((128, 88, 10), (128, 60, 10), 'body'),
    'tail': ((128, 184, 0), (128, 220, -8), 'body'),
    'tie': ((128, 178, 16), (128, 214, 18), 'body'),
}


def panel(m, a, b, top, low, colour, deep=5, drop=0):
    """One fold of the map between two creases `a` and `b` (x, z), its back a printed grey."""
    (xa, za), (xb, zb) = a, b
    if xa > xb:
        (xa, za), (xb, zb) = b, a
        drop = -drop
    v = [(xa, top + max(0, drop), za), (xb, top + max(0, -drop), zb), (xb, low + max(0, -drop), zb), (xa, low + max(0, drop), za)]
    v += [(x, y, z - deep) for x, y, z in v]
    m.raw(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], [colour, BACK_, WHITE, WHITE, WHITE, WHITE])


def road(m, pts, w=7.5):
    """A pink road printed over the panels, a pale dash down it."""
    for p, q in zip(pts, pts[1:]):
        m.tube([(*p, w / 2), (*q, w / 2)], ROAD, 4, 0.4)
    for p, q in list(zip(pts, pts[1:]))[::2]:
        a, b = (tuple(u + (v - u) * k for u, v in zip(p, q)) for k in (0.25, 0.75))
        m.tube([(a[0], a[1], a[2] + 1.4, 0.9), (b[0], b[1], b[2] + 1.4, 0.9)], WHITE, 3)


def build():
    m = RigModel('ca_map')
    m.part('body')
    panel(m, (100, -14), (128, 16), 78, 190, LAND)
    panel(m, (156, -14), (128, 16), 78, 190, SEA)
    # Face on the front crease.
    eyes(m, 128, 114, 14, 18, 16.5, tilt=26)
    maw(m, 128, 152, 8, 23, 13, 5)
    road(m, [(101, 172, -9), (113, 180, 3), (126, 176, 17)])
    m.part('top')
    # A dog-eared corner for a quiff, and a pin stuck where they are.
    m.solid([(108, 84, 0), (150, 84, 0), (134, 50, 14), (112, 88, -10), (146, 88, -10)], [(0, 1, 2), (3, 2, 4), (0, 2, 3), (1, 4, 2), (0, 3, 4, 1)], SEA_DK, 0)
    m.tube([(150, 82, 4, 1.6), (164, 54, 10, 1.6)], CHROME, 4)
    m.ball((166, 48, 11), (9, 9, 9), PRESS, 8, 5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part('arm_' + n)
        panel(m, (X(28), -14), (X(74), 14), 72, 184, SEA if s < 0 else LAND, drop=0)
        road(m, [(X(29), 132, -9), (X(44), 118, 0), (X(60), 122, 10), (X(73), 138, 17)])
        for k in range(3):
            m.strip((X(38), 154 + k * 10, 4), (X(60), 150 + k * 10, 14), 2.4, SEA_DK if s < 0 else '#d7c391', 1.2)
        # A little printed hill and wood.
        m.raw([(X(40), 98, -1), (X(62), 98, 12), (X(52), 82, 6)], [(0, 1, 2)], SEA_DK if s < 0 else '#e8a94c', False)
        m.part('tip_' + n)
        panel(m, (X(74), 14), (X(118), -14), 66, 178, LAND if s < 0 else SEA)
        road(m, [(X(75), 138, 17), (X(90), 150, 8), (X(106), 134, -2), (X(117), 112, -9)])
        m.raw([(X(82), 96, 13), (X(102), 96, 1), (X(92), 80, 7)], [(0, 1, 2)], '#e8a94c' if s < 0 else SEA_DK, False)
    m.part('tail')
    m.solid([(108, 188, -8), (148, 188, -8), (128, 188, 12), (142, 224, -10), (118, 218, -12)], [(0, 2, 4), (2, 3, 4), (2, 1, 3), (0, 4, 3, 1), (0, 1, 2)], LAND, 0)
    m.part('tie')
    bow(m, 128, 184, 18, 0.7)
    return m


def flap(p, busy):
    k = (0.7, 1, 0.5)[busy]
    w = bend(2 * p, 1, .12)
    return dict(tip_l=(0, 30 * k * w, 26 * k * bend(2 * p, 1, .3)), tip_r=(0, -30 * k * w, -26 * k * bend(2 * p, 1, .3)),
                arm_l=(0, 0, 14 * k * bend(2 * p, 1, .25)), arm_r=(0, 0, -14 * k * bend(2 * p, 1, .25)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=18, flap=30, over_the_top=0.6, own=flap, throw=(
        dict(body=(-26, 0, 0, 0, 2, 3), arm_l=(0, 40, 30), arm_r=(0, -40, -30), tip_l=(0, 30, 0), tip_r=(0, -30, 0)),
        dict(body=(30, 0, 0, 0, -6, -3), arm_l=(0, -24, -50), arm_r=(0, 24, 50), tip_l=(0, -20, -30), tip_r=(0, 20, 30)))))
