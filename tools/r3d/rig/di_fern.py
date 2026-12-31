"""Fiddlehead, a sneak: a young fern curled up tight on its own root, that uncurls when it thinks nobody is looking. Run: blender -b --python di_fern.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

LEAF, LEAF_D, LEAF_L, FUZZ, ROOT = '#5fae4a', '#3b7f3c', '#a4d865', '#c98a4c~fur', '#8a5a3a~wood'
BONES = {
    'body': ((128, 226, 0), (128, 160, 0), None),
    'top': ((128, 160, 0), (128, 110, 6), 'body'),
    'curl': ((128, 96, 0), (128, 40, 6), 'top'),
    'tie': ((128, 184, 34), (128, 216, 38), 'body'),
    'arm_l': ((104, 166, 6), (34, 142, 16), 'body'),
    'arm_r': ((152, 166, 6), (222, 142, 16), 'body'),
    'leg_l': ((112, 212, 6), (98, 238, 14), 'body'),
    'leg_r': ((144, 212, 6), (158, 238, 14), 'body'),
}


def frond(m, s):
    """An arm that is a whole frond: a rib and pairs of leaflets, longest near the body."""
    X = lambda d: 128 + s * d
    rib = spline([(X(20), 168, 6, 6), (X(46), 146, 12, 5), (X(74), 136, 16, 4), (X(104), 150, 16, 2)], 7)
    m.tube(rib, LEAF_D, 5)
    for i, (x, y, z, _) in enumerate(rib[1:]):
        k = 1 - i / 9
        for d in (-1, 1):
            tip = (x + s * 11 * k, y + d * 31 * k + 4, z - 5)
            leaf(m, (x, y, z), tip, 8.4 * k, LEAF_L if (i + (d > 0)) % 2 else LEAF, 2.6)


def build():
    m = RigModel('di_fern')
    m.part('body')
    m.lathe(128, [(158, 0), (160, 19), (182, 27), (206, 32), (222, 26), (226, 0)], ROOT, 9, 0)
    for k in range(9):  # brown fuzz round the root, and pale scales
        a = TAU * k / 9
        m.tube([(128 + math.sin(a) * 22, 176, math.cos(a) * 22, 6), (128 + math.sin(a) * 33, 196, math.cos(a) * 33, 8), (128 + math.sin(a) * 37, 216, math.cos(a) * 37, 1)], FUZZ if k % 2 else ROOT, 4, 0.7)
    m.part('tie')
    hide(m, 128, 182, 34, 28, 34, False)
    m.part('top')
    m.tube([(128, 166, 0, 20), (128, 140, 2, 27), (128, 116, 2, 25), (128, 94, 0, 19)], LEAF, 10)
    m.ball((128, 134, 12), (31, 29, 24), LEAF, 11, 6)
    eyes(m, 128, 126, 30, 18, 15.5, look=(0, 2), tilt=24)
    m.tube([(114, 150, 30, 1.8), (128, 154, 33, 2.2), (142, 150, 30, 1.8)], INK, 4)
    fang(m, 121, 152, 33, 6, 7)
    for s in (-1, 1):
        m.ball((128 + s * 27, 144, 24), (6, 5, 4), '#f58a9c', 5, 3)
    m.part('curl')
    # The crozier: a coil with small leaflets down its back, its spiral to the front.
    pts = []
    n = 24
    for i in range(n + 1):
        k = i / n
        a = math.pi * 0.95 - TAU * 1.75 * k
        r = 41 * (1 - k) ** 0.85 + 5
        pts.append((146 + math.sin(a) * r - 18 * (1 - k) ** 3, 58 - math.cos(a) * r * 0.95 + 4 * (1 - k), 10 * k, 15 * (1 - k * 0.62)))
    m.tube([(128, 100, 0, 18), *pts], lambda i, j: LEAF_L if j in (0, 1) else (LEAF if i % 2 else LEAF_D), 7)
    for i in range(2, 13):
        x, y, z, r = pts[i]
        d = Vector((x - 142, y - 58, 0)).normalized()
        leaf(m, (x + d.x * r * .7, y + d.y * r * .7, z), (x + d.x * (r + 19) + 3, y + d.y * (r + 19), z), 6.4, FUZZ if i % 3 == 0 else LEAF_L, 4)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        frond(m, s)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        for d in (-1, 0, 1):
            m.tube([(128 + s * 15, 212, 4, 8), (128 + s * 24 + d * 6, 230, 14 + 6 * (1 - abs(d)), 6), (128 + s * 34 + d * 13, 238, 26 - 5 * abs(d), 2)], ROOT, 5)
    return m


def nod(p, busy):
    k = (1, 1.2, 1.4)[busy]
    return dict(curl=(bend(p, 6 * k, .1), 0, bend(p, 10 * k, .2)), arm_l=(0, bend(2 * p, 6 * k), 0), arm_r=(0, bend(2 * p, 6 * k, .5), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=8, stride=40, arms=18, own=nod, over_the_top=0.8, extra=lambda n: dict(curl=(-30, 0, 18)) if n in ('wind', 'hit', 'fall') else (dict(curl=(44, 0, -10)) if n == 'out' else {})))
