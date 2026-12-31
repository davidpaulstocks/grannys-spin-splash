"""Bleep, the shooter: a satellite that has stopped passing things on; the dish is his mouth, and it is loaded. Run: blender -b --python sp_sat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

FOIL, FOIL_DK, FOIL_LT, PANEL, PANEL_LT = '#ffc24a~gold', '#d8852a~gold', '#ffe08a~gold', '#3f6be0~wet', '#7fb0ff~wet'
BONES = {
    'body': ((128, 150, 0), (128, 110, 0), None),
    'top': ((128, 78, 0), (128, 40, 0), 'body'),
    'jaw': ((128, 178, 24), (128, 182, 70), 'body'),
    'arm_l': ((82, 132, 0), (10, 124, 0), 'body'),
    'arm_r': ((174, 132, 0), (246, 124, 0), 'body'),
    'tail': ((128, 190, -10), (128, 226, -16), 'body'),
}


def build():
    m = BossModel('sp_sat')
    m.part('body')
    m.box((128, 132, 0), (92, 100, 74), lambda n: FOIL_LT if n[1] > .5 else (FOIL if n[2] > .3 else FOIL_DK), 10)
    for s in (-1, 1):  # crumpled foil
        m.box((128 + s * 37, 170, 34), (16, 14, 9), FOIL_LT, 2, (0, 0, s * 20))
        m.tube([(128 + s * 44, 132, 0, 9), (128 + s * 58, 132, 0, 9)], HULL_DK, 7)
    eyes(m, 128, 106, 38, 24, 20, tilt=26)
    m.part('jaw')  # the dish, turned on you
    m.turned((128, 174, 34), (0, 0.1, 1), [(0, 0), (0, 12), (8, 24), (18, 36), (24, 42), (28, 42), (25, 36), (17, 24), (10, 10), (9, 0)], lambda i, j: HULL_LT if i in (4, 5) else (GUM if i > 5 else HULL), 16)
    m.tube([(128, 175, 42, 4), (128, 179, 66, 3.4)], HULL_DK, 5)
    m.ball((128, 180, 70), 8.6, '#ff5a6e~wet', 7, 4)
    for k in range(6):  # teeth round its rim
        a = TAU * (k + 0.5) / 6
        spike(m, (128 + math.sin(a) * 38, 177 - math.cos(a) * 38, 58), (128 + math.sin(a) * 23, 178 - math.cos(a) * 23, 64), 7, WHITE, 4)
    m.part('top')
    m.lathe(128, [(56, 0), (58, 26), (72, 32), (80, 32), (82, 0)], HULL, 10, 0)
    m.tube([(128, 58, 0, 4), (128, 26, 0, 3)], HULL_DK, 5)
    m.ball((128, 22, 0), 10, LIME, 7, 5)
    for s in (-1, 1):
        m.tube([(128, 44, 0, 2.6), (128 + s * 26, 34, 0, 2.4)], HULL_DK, 4)
        m.ball((128 + s * 28, 33, 0), 5, '#ff7ab8~wet', 6, 3)
    m.tube([(128 + math.sin(a) * 38, 79, math.cos(a) * 36, 6) for a in (TAU * j / 12 for j in range(12))], lambda i, j: VIOLET if j in (0, 1, 4) else VIOLET_DK, 5, 1.0, True)
    medal(m, 128, 76, 42, 12)
    for s, n in ((-1, 'l'), (1, 'r')):  # his wings are his sun panels
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.box((X(92), 130, 0), (62, 74, 9), HULL_LT, 2)
        for i in range(3):
            for j in range(3):
                m.box((X(73 + i * 19), 107 + j * 23, 0), (16, 20, 13), PANEL_LT if (i + j) % 2 else PANEL, 0)
    m.part('tail')  # his one jet
    m.lathe(128, [(180, 0), (181, 17), (206, 21), (208, 0)], HULL_DK, 9, -8)
    m.tube([(128, 200, -8, 14), (128, 218, -10, 13), (128, 240, -12, 2)], '#ffd23c', 6)
    m.tube([(128, 198, 6, 7), (128, 224, 2, 2)], '#ff6a3c', 5)
    return m


def scan(p, busy):
    k = (0.7, 1.1, 1.3)[busy]
    return dict(jaw=(bend(p, 8 * k), bend(p, 12 * k, .25), 0), top=(0, bend(p, 30 * k), 0), arm_l=(bend(p, 14 * k), 0, 0), arm_r=(bend(p, 14 * k), 0, 0), tail=(bend(4 * p, 7), 0, bend(3 * p, 7), 0, 0, bend(4 * p, 1.4)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=12, own=scan, over_the_top=0.7, throw=(
        dict(body=(-22, 0, 6, 0, 3, 2), jaw=(-14, 0, 0), arm_l=(0, 24, 0), arm_r=(0, -24, 0)),
        dict(body=(18, 0, 0, 0, -6, -1), jaw=(6, 0, 0, 0, -4, 0), arm_l=(0, -16, 0), arm_r=(0, 16, 0)))))
