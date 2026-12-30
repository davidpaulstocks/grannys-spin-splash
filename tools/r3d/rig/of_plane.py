"""Paper Dart, the Office gang's flyer: a folded memo with a beak, ruled wings and its tie streaming behind. Run: blender -b --python of_plane.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

SHADE = '#e4e9ee'
BONES = {
    'body': ((128, 140, 0), (128, 100, 0), None),
    'arm_l': ((118, 126, 0), (30, 100, -20), 'body'),
    'arm_r': ((138, 126, 0), (226, 100, -20), 'body'),
    'tie': ((128, 150, -20), (128, 214, -30), 'body'),
    'tail': ((128, 124, -60), (128, 100, -100), 'body'),
    'top': ((128, 128, 30), (128, 128, 96), 'body'),
}


def wedge(m, pts, colour):
    """A closed solid over the corners of a fold: `pts` front ring then back point(s) as (verts, faces)."""
    m.solid(pts[0], pts[1], colour, 0)


def build():
    m = RigModel('of_plane')
    m.part('body')
    # The keel: the paper folded down the middle, open at the back.
    v = [(128, 122, 74), (108, 112, -84), (148, 112, -84), (128, 178, -70), (128, 168, 6)]
    m.solid(v, [(0, 2, 1), (0, 1, 3, 4), (0, 4, 3, 2), (1, 2, 3)], lambda n: SHADE if n[1] < 0 else PAPER, 1.5)
    m.strip((121, 136, 34), (114, 140, -40), 3, RULE, 6)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        # A wing: broad and swept, its tip folded up, ruled like the pad it was torn from.
        top = [(X(5), 116, 78), (X(46), 100, 6), (X(110), 82, -56), (X(98), 90, -76), (X(8), 116, -80)]
        low = [(x, y + 7, z) for x, y, z in top]
        k = len(top)
        m.solid(top + low, [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], PAPER, 1.5)
        tip = [(X(110), 82, -56), (X(98), 90, -76), (X(116), 58, -78)]
        m.solid(tip + [(x - s * 6, y + 1, z) for x, y, z in tip], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], TIE_LT, 0)
        for j, col in enumerate((RULE, RULE, '#e79aa0')):
            t = 0.28 + j * 0.24
            a = (X(5 + 36 * t + 10), 112.5 - 14 * t, 60 - 96 * t)
            b = (X(26 + 74 * t), 104 - 20 * t, 20 - 84 * t)
            m.tube([(*a, 1.5), (*b, 1.5)], col, 3)
    m.part('top')
    # The face on the nose: a paper beak that snaps, big eyes on the fold.
    m.solid([(128, 124, 116), (104, 110, 44), (152, 110, 44), (128, 98, 34), (128, 132, 44)], [(0, 2, 3), (0, 3, 1), (0, 1, 4), (0, 4, 2), (1, 3, 2, 4)], PAPER, 1.5)
    m.solid([(128, 128, 100), (110, 128, 46), (146, 128, 46), (128, 146, 46)], [(0, 1, 2), (0, 3, 1), (0, 2, 3), (1, 3, 2)], TIE_LT, 0)
    eyes(m, 128, 98, 54, 18, 16, look=(0, 3), tilt=26)
    m.part('tail')
    m.solid([(128, 116, -56), (122, 116, -84), (134, 116, -84), (128, 82, -96), (128, 112, -98)], [(0, 1, 3), (0, 3, 2), (1, 4, 3), (2, 3, 4), (0, 2, 4, 1)], RULE, 0)
    m.part('tie')
    tie(m, 128, 146, 14, 0.9)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=16, flap=34, over_the_top=0.6, throw=(
        dict(body=(-30, 0, 0, 0, 2, 3), arm_l=(0, 44, 0), arm_r=(0, -44, 0), top=(-10, 0, 0)),
        dict(body=(34, 0, 0, 0, -6, -3), arm_l=(0, -26, -20), arm_r=(0, 26, 20), top=(14, 0, 0)))))
