"""Rug Rat, the gang's flyer: a carpet with a mind of its own, rippling from its fringe to its curl, a grin woven across it. Run: blender -b --python de_rug.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

PILE, PILE_D, EDGE, MID_, BACK_, FRINGE = '#e8468c~fur', '#a82a72~fur', '#2fb6b8~fur', '#ffb52e~fur', '#7a2f66', '#ffe0a0~fur'
BONES = {
    'body': ((128, 170, 10), (128, 110, 0), None),
    'top': ((128, 104, -8), (128, 60, -30), 'body'),
    'jaw': ((128, 176, 26), (128, 210, 50), 'body'),
    'arm_l': ((84, 140, 0), (30, 140, -10), 'body'),
    'arm_r': ((172, 140, 0), (226, 140, -10), 'body'),
    'tip_l': ((42, 140, -8), (8, 140, 10), 'arm_l'),
    'tip_r': ((214, 140, -8), (248, 140, 10), 'arm_r'),
    'tie': ((128, 198, 44), (128, 224, 48), 'jaw'),
}
#: The weave from the curl to the fringe: height, how near the eye.
COLUMN = [(56, -46), (76, -30), (104, -10), (140, 8), (176, 24)]


def sheet(m, xs, rows, colour, deep=6):
    """A piece of carpet: `xs` across, `rows` of (y, z) down it (each may bend with x), its back plain."""
    n, k = len(xs), len(rows)
    at = lambda i, r: (xs[i][0], rows[r][0] + (xs[i][2] if len(xs[i]) > 2 else 0), rows[r][1] + xs[i][1])
    v = [at(i, r) for r in range(k) for i in range(n)]
    v += [(x, y + 2, z - deep) for x, y, z in v]
    half, f, c = n * k, [], []
    for r in range(k - 1):
        for i in range(n - 1):
            a = r * n + i
            f += [(a, a + n, a + n + 1, a + 1), (half + a, half + a + 1, half + a + n + 1, half + a + n)]
            c += [colour(i, r), BACK_]
    for i in range(n - 1):
        a, b = i, half - n + i
        f += [(a, a + 1, half + a + 1, half + a), (b, half + b, half + b + 1, b + 1)]
        c += [MID_, MID_]
    for r in range(k - 1):
        a, b = r * n, r * n + n - 1
        f += [(a, half + a, half + a + n, a + n), (b, b + n, half + b + n, half + b)]
        c += [MID_, MID_]
    m._add(v, f, c)


def tassel(m, x, y, z, k=1.0):
    m.ball((x, y, z), (6 * k, 6 * k, 6 * k), MID_, 6, 4)
    m.tube([(x, y + 3 * k, z, 4 * k), (x, y + 14 * k, z, 8 * k), (x, y + 22 * k, z, 7 * k)], FRINGE, 6)


def build():
    m = RigModel('de_rug')
    m.part('body')
    xs = [(78, -6), (92, -1), (128, 3), (164, -1), (178, -6)]
    sheet(m, xs, COLUMN[1:], lambda i, r: PILE_D if i in (0, 3) and r % 2 == 0 else PILE)
    # The woven medallion his face sits in.
    m.raw([(128, 82, -13), (82, 126, 6), (128, 172, 28), (174, 126, 6)], [(0, 1, 2, 3)], MID_, False)
    eyes(m, 128, 124, 14, 22, 19, look=(0, 3), tilt=26)
    fangs(m, 128, 170, 27, 78, 7, 15, 0)
    m.part('jaw')
    # The front hem curls up as a lip, the fringe its lower teeth.
    sheet(m, [(80, -4), (104, 2), (128, 4), (152, 2), (176, -4)], [(180, 22), (192, 40), (194, 54)], lambda i, r: DARK if r == 0 else PILE_D)
    sheet(m, [(78, -4), (104, 2), (128, 4), (152, 2), (178, -4)], [(194, 60), (206, 56), (212, 44)], lambda i, r: EDGE if i % 2 else MID_)
    for i in range(6):
        fang(m, 90 + i * 15.2, 196, 55, 10, -15)
    m.part('tie')
    bib(m, 128, 204, 48, 36, 32, 0.1)
    m.part('top')
    # The far end rolls back over itself like a quiff.
    m.tube([(74, 66, -36, 15), (100, 60, -34, 17), (128, 58, -33, 18), (156, 60, -34, 17), (182, 66, -36, 15)], lambda i, j: PILE if j % 2 else EDGE, 8)
    for s in (-1, 1):
        x = 128 + s * 55
        m.tube([(x + s * 1.5 + 0, 66 + math.cos(a) * r, -36 + math.sin(a) * r, 2) for a, r in ((k * 0.9, 3 + k * 1.3) for k in range(8))], MID_, 4)
        tassel(m, 128 + s * 62, 74, -34, 0.9)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        order = lambda pts: pts if s > 0 else pts[::-1]
        m.part('arm_' + n)
        sheet(m, order([(X(50), -8), (X(66), 4, 2), (X(88), 2, 4)]), COLUMN[1:], lambda i, r: (EDGE if r % 2 else PILE) if (i == 1) == (s > 0) else PILE)
        m.raw([(X(68), 104, -3), (X(56), 130, 8), (X(68), 156, 19), (X(82), 130, 8)][::1 if s < 0 else -1], [(0, 1, 2, 3)][::1], MID_, False)
        m.part('tip_' + n)
        sheet(m, order([(X(88), 2, 4), (X(102), 10, 0), (X(114), 22, -6)]), COLUMN[1:], lambda i, r: EDGE if (i == 1) == (s > 0) else MID_)
        tassel(m, X(116), 72, -8)
        tassel(m, X(116), 172, 46)
    return m


def ripple(p, busy):
    k = (0.7, 1.1, 0.5)[busy]
    w = lambda off: bend(2 * p, 1, off)
    return dict(arm_l=(0, 14 * k * w(.1), 10 * k * w(.3)), arm_r=(0, -14 * k * w(.1), -10 * k * w(.3)), tip_l=(0, 34 * k * w(-.12), 0), tip_r=(0, -34 * k * w(-.12), 0),
                top=(-10 * k + 14 * k * w(.4), 0, 0), jaw=(10 + 14 * k * w(.05), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=0, flap=24, over_the_top=0.6, own=ripple, throw=(
        dict(body=(-30, 0, 0, 0, 3, 3), top=(-24, 0, 0), jaw=(34, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0), tip_l=(0, 30, 0), tip_r=(0, -30, 0)),
        dict(body=(34, 0, 0, 0, -7, -3), top=(20, 0, 0), jaw=(-12, 0, 0), arm_l=(0, -30, 0), arm_r=(0, 30, 0), tip_l=(0, -20, 0), tip_r=(0, 20, 0)))))
