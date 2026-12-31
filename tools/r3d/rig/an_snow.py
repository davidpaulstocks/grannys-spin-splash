"""Chilly Bouncer, the fodder: a snowball that has eaten a carrot and grown icicles for teeth. Run: blender -b --python an_snow.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

BALL, BALL_DK, BALL_LT, TWIG, CARROT = '#a9d5ff', '#6d9fe6', '#f4fbff', '#7a4a34~wood', '#ff8426'
BONES = {
    'body': ((128, 206, 0), (128, 140, 0), None),
    'top': ((128, 96, 0), (128, 50, 0), 'body'),
    'jaw': ((128, 164, 30), (128, 180, 62), 'body'),
    'arm_l': ((68, 142, 8), (24, 112, 20), 'body'),
    'arm_r': ((188, 142, 8), (232, 112, 20), 'body'),
    **legs(26, 196),
}


def build():
    m = BossModel('an_snow')
    m.part('body')
    # A lumpy ball, blue in its shade, white where the snow is fresh.
    rows, n = [], 15
    for i in range(1, 9):
        t = math.pi * i / 9
        ring = []
        for j in range(n):
            a = TAU * j / n
            r = 66 * (1 + 0.045 * math.sin(j * 2.6 + i * 1.7) + 0.03 * math.sin(j * 4.3 - i))
            ring.append((128 + math.sin(a) * math.sin(t) * r, 140 - math.cos(t) * 64, math.cos(a) * math.sin(t) * r * .94))
        rows.append(ring)
    m.rings([[(128, 75, 0)], *rows, [(128, 205, 0)]], lambda i, j: BALL_LT if i + (j * 7 % 3) * .7 < 3.2 else (BALL_DK if i > 5.6 + (j * 5 % 3) * .5 else BALL))
    eyes(m, 128, 122, 58, 24, 20, tilt=26)
    m.tube([(128, 144, 58, 11), (136, 145, 78, 8), (152, 142, 96, 2)], lambda i, j: CARROT if i % 2 == 0 else '#ff9d4a', 7)
    m.ball((128, 170, 52), (35, 18, 12), MAW_, 12, 5)
    fangs(m, 128, 157, 64, 60, 6, 15, 5, '#ecfaff')
    m.part('jaw')
    m.tube([(94, 168, 46, 7), (110, 184, 57, 9), (128, 189, 60, 10), (146, 184, 57, 9), (162, 168, 46, 7)], BALL_LT, 6)
    fangs(m, 128, 184, 62, 44, 4, -12, -4, '#ecfaff')
    m.part('top')
    cap(m, 122, 76, 4, 1.35, -10)
    for s, k in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{k}')
        m.tube([(X(58), 144, 8, 6), (X(78), 130, 14, 5.4), (X(98), 108, 22, 5)], TWIG, 6)
        for e in ((116, 104, 26), (104, 88, 26), (92, 90, 30)):
            m.tube([(X(97), 110, 22, 4.6), (X(e[0]), e[1], e[2], 2.6)], TWIG, 5)
        m.part(f'leg_{k}')  # lumps of snow for feet
        m.ball((X(28), 212, 8), (19, 15, 20), BALL_DK, 8, 5)
        m.ball((X(32), 228, 14), (23, 13, 26), BALL_LT, 9, 5)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=9, lean=6, snap=6, own=lambda p, busy: dict(jaw=(5 + bend(2 * p, 7), 0, 0))))
