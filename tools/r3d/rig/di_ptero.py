"""Swoop, the gang's flyer: a blue pterodactyl, cream wings as wide as a sail and a head that is nearly all beak. Run: blender -b --python di_ptero.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

SKIN, SKIN_D, SKIN_L, SAIL, SAIL_D, BEAK, BEAK_D = '#4f94d8', '#2f69ad', '#82bdf0', '#fbe3b8', '#e8b98a', '#ffc65a', '#e0953a'
BONES = {
    'body': ((128, 180, 0), (128, 120, 0), None),
    'top': ((128, 124, 16), (128, 70, 30), 'body'),
    'jaw': ((128, 104, 40), (128, 116, 90), 'top'),
    'tie': ((128, 134, 34), (128, 176, 40), 'body'),
    'arm_l': ((100, 130, -4), (10, 110, -14), 'body'),
    'arm_r': ((156, 130, -4), (246, 110, -14), 'body'),
    'leg_l': ((114, 188, 0), (108, 226, 4), 'body'),
    'leg_r': ((142, 188, 0), (148, 226, 4), 'body'),
    'tail': ((128, 186, -20), (128, 214, -74), 'body'),
}


def wing(m, s):
    """A skin sail between a long arm and the hip, scalloped along its foot, with two struts."""
    X = lambda d: 128 + s * d
    lead = spline([(X(18), 130, 0), (X(48), 108, -4), (X(74), 96, -8), (X(100), 104, -12), (X(124), 128, -18)], 8)
    foot_ = [(X(18), 188, -8), (X(34), 184, -8), (X(48), 200, -10), (X(58), 176, -11), (X(76), 194, -13), (X(86), 162, -14), (X(104), 172, -16), (X(112), 144, -17), (X(124), 132, -18)]
    n = len(lead)
    rows = [lead, [tuple((p + q) / 2 + (4 if i == 2 else 0) for i, (p, q) in enumerate(zip(a, b))) for a, b in zip(lead, foot_)], foot_]
    verts = [p for r in rows for p in r]
    verts += [(a, b, c - 4) for a, b, c in verts]
    h, f, col = n * 3, [], []
    for r in range(2):
        for i in range(n - 1):
            a = r * n + i
            f += [(a, a + 1, a + n + 1, a + n), (h + a, h + a + n, h + a + n + 1, h + a + 1)]
            col += [SAIL if r == 0 else SAIL_D, SAIL_D]
    for i in range(n - 1):
        b = 2 * n + i
        f += [(b, b + 1, h + b + 1, h + b)]
        col += [SAIL_D]
    if s < 0:
        f = [q[::-1] for q in f]
    m._add(verts, [q[::-1] for q in f], col)
    m.tube([(*p, 8 - 0.7 * i) for i, p in enumerate(lead)], SKIN, 6)
    for i in (3, 5):
        m.tube([(*lead[i], 3.4), (*rows[1][i][:2], rows[1][i][2] + 2, 2.6), (*foot_[i], 1.6)], SKIN_D, 4)
    x, y, z = lead[4]
    for k in (-1, 0, 1):
        m.tube([(x + k * 5, y - 2, z + 6, 3.4), (x + k * 9, y - 11, z + 13, 1.4)], CLAW, 4)


def build():
    m = RigModel('di_ptero')
    m.part('body')
    m.ball((128, 160, 0), (31, 38, 30), SKIN, 10, 7)
    m.ball((128, 166, 13), (21, 29, 21), SAIL, 9, 5)
    m.tube([(128, 136, 8, 17), (128, 118, 18, 15)], SKIN, 8)
    m.part('tie')
    hide(m, 128, 136, 12, 21, 38)
    m.part('top')
    m.ball((128, 88, 24), (35, 31, 32), SKIN, 11, 7)
    # The long crest behind, the long beak before.
    m.tube([(128, 74, 8, 14), (128, 48, -14, 12), (128, 26, -32, 7), (128, 14, -44, 1)], SKIN_D, 7, 1.4)
    m.tube([(128, 92, 44, 19), (128, 98, 70, 14), (128, 106, 96, 8), (128, 114, 114, 1.5)], BEAK, 8, 0.8)
    for s in (-1, 1):
        m.ball((128 + s * 6, 90, 76), (1.8, 2, 4), DOT, 4, 2)
        m.ball((128 + s * 32, 98, 30), (7, 6, 6), '#f58a9c', 6, 3)
    eyes(m, 128, 76, 46, 20, 15, look=(0, 3), tilt=26)
    m.part('jaw')
    m.tube([(128, 110, 40, 14), (128, 116, 66, 10), (128, 122, 92, 2)], BEAK_D, 7, 0.7)
    m.ball((128, 107, 62), (8, 4, 20), MAW, 6, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        wing(m, s)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 14, 188, 2, 10), (128 + s * 19, 212, 2, 6)], SKIN_D, 6)
        foot(m, 128 + s * 20, 226, -4, s, SKIN, 0.66)
    m.part('tail')
    m.tube([(128, 184, -18, 12), (128, 200, -44, 7), (128, 210, -64, 3)], SKIN, 6)
    m.ball((128, 214, -72), (13, 4, 13), SKIN_L, 4, 2)
    return m


def soar(p, busy):
    return dict(jaw=(10 * max(0.0, bend(2 * p, 1)), 0, 0), top=(bend(2 * p, 5, .2), 0, bend(p, 6)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=12, flap=44, own=soar, over_the_top=0.7, extra=lambda n: {} if n == 'rest' else dict(jaw=(24, 0, 0)), throw=(
        dict(body=(-26, 0, 0, 0, 2, 3), arm_l=(0, 58, 0), arm_r=(0, -58, 0), top=(-24, 0, 0)),
        dict(body=(30, 0, 0, 0, -6, -3), arm_l=(0, -30, 0), arm_r=(0, 30, 0), top=(28, 0, 0)))))
