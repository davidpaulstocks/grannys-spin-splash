"""Buttercup, the fodder: the billy goat of the high ledges, great ridged horns, a beard, a flower in his teeth and his head always down for a charge.
Run: blender -b --python mt_goat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

COAT, COAT_DK, COAT_LT, MUZ = '#e9e2ee~fur', '#a79db8~fur', '#fffaf2~fur', '#8b7f9e~fur'
BONES = {
    'body': ((128, 190, -10), (128, 140, -10), None),
    'top': ((128, 126, 26), (128, 70, 40), 'body'),
    'jaw': ((128, 122, 46), (128, 134, 84), 'top'),
    'arm_l': ((102, 184, 18), (98, 236, 26), 'body'),
    'arm_r': ((154, 184, 18), (158, 236, 26), 'body'),
    'leg_l': ((100, 186, -46), (94, 236, -42), 'body'),
    'leg_r': ((156, 186, -46), (162, 236, -42), 'body'),
    'tail': ((128, 152, -72), (128, 122, -96), 'body'),
}


def build():
    m = BossModel('mt_goat')
    m.part('body')
    trunk = m.egg((128, 162, -20), (46, 40, 60), COAT, 11, 7)
    m.tufts(trunk, 30, 22, 22, lambda i, ny: (COAT_LT, COAT, COAT_DK)[i % 3], lambda x, y, z: z > 0.62, 0.3)
    m.tube([(128, 152, 12, 32), (128, 130, 24, 27)], COAT, 9)
    scrap(m, 128, 136, 20, 32, 42, 0.9, -0.4)
    m.part('top')
    skull = m.egg((128, 86, 34), (37, 36, 36), COAT_LT, 11, 7)
    m.egg((128, 108, 60), (25, 21, 25), MUZ, 9, 5)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(9), 102, 82), (4, 3.4, 3), DARK, 5, 3)
        m.tube([(X(32), 84, 24, 9), (X(56), 90, 22, 9), (X(72), 100, 24, 2)], COAT_DK, 6, 0.5)  # ears
        # Horns: up, back and out, ridged.
        m.tube([(*p[:3], p[3] * (1.12 if i % 2 else 0.94)) for i, p in enumerate(spline([(X(15), 58, 28, 13), (X(28), 26, 12, 12), (X(54), 6, -14, 9.4), (X(80), 14, -34, 6), (X(90), 34, -36, 2)], 3))],
               lambda i, j: HORN_ if i % 2 else HORN_DK, 6)
    for k in range(5):  # a fringe
        a = (k - 2) * 0.5
        m.tube([(128 + math.sin(a) * 18, 54, 44, 9), (128 + math.sin(a) * 26, 68 - abs(k - 2) * 2, 66, 2)], COAT if k % 2 else COAT_LT, 4, 0.6)
    eyes(m, 128, 82, 58, 19, 15, tilt=30, white='#fff0a8')
    m.part('jaw')
    m.ball((128, 124, 60), (19, 9, 20), COAT, 8, 4)
    fangs(m, 128, 119, 78, 24, 2, -11, 0)
    for d in (-1, 0, 1):
        m.tube([(128 + d * 9, 126, 62, 10), (128 + d * 12, 146, 68, 7), (128 + d * 8, 166 - abs(d) * 8, 64, 1.6)], COAT_LT if d else COAT, 5)
    m.tube([(134, 120, 80, 1.8), (156, 116, 90, 1.8), (170, 122, 90, 1.8)], '#4fa35c', 4)  # a buttercup
    for k in range(5):
        a = TAU * k / 5
        m.ball((173 + math.sin(a) * 7, 123 + math.cos(a) * 7, 91), (5, 5, 3), '#ffd93c', 5, 3)
    m.ball((173, 123, 94), (4, 4, 3), '#ff9b2e', 5, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        for part, z in (('arm', 16), ('leg', -48)):
            m.part(f'{part}_{n}')
            m.tube([(X(26), 176, z, 16), (X(28), 204, z + 4, 9.4), (X(29), 230, z + 4, 8)], COAT if part == 'arm' else COAT_DK, 7)
            hoof(m, X(29), 244, z + 4, 1.25)
    m.part('tail')
    m.tube([(128, 152, -68, 11), (128, 132, -86, 11), (128, 116, -90, 2)], COAT_LT, 6)
    return m


def butt(p, busy):
    """Four feet, not two: the near pair answers the far one, and the head nods."""
    k = (0.0, 1.0, 0.3)[busy]
    s = bend(p, 1)
    return dict(top=(3 + bend(2 * p, 6), 0, 0), jaw=(3 + 5 * abs(bend(2 * p, 1, .1)), bend(2 * p, 7), 0), arm_l=(-10 * k * s, -8 * k, 0), arm_r=(10 * k * s, 8 * k, 0))


def held(name):
    """His arms are his forelegs: they fly up in front, not out to the sides."""
    k = {'hit': 1.0, 'fall': 1.25}.get(name, 0)
    return dict(arm_l=(-64 * k, -84 * k, 0), arm_r=(-46 * k, 84 * k, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=5, stride=40, arms=36, tail=20, own=butt, extra=held, throw=(
        dict(body=(-24, 0, 0, 0, 4, 2), top=(26, 0, 0), arm_l=(-50, 0, 0), arm_r=(-30, 0, 0)),
        dict(body=(16, 0, 0, 0, -9, 0), top=(44, 0, 0), arm_l=(30, 0, 0), arm_r=(30, 0, 0), leg_l=(34, 0, 0), leg_r=(34, 0, 0)))))
