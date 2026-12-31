"""Clunk, the fodder: the ship's tea robot gone to the bad, a face on a screen and one big wheel under him. Run: blender -b --python sp_robot.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

RED_, RED_DK, RED_LT, GLOW, SCREEN = '#ff5a4f~wet', '#c2363f~wet', '#ff9a86~wet', '#8effe0', '#1d2350~wet'
BONES = {
    'body': ((128, 212, 0), (128, 160, 0), None),
    'top': ((128, 126, 0), (128, 70, 0), 'body'),
    'tail': ((128, 52, 0), (128, 22, 0), 'top'),
    'arm_l': ((78, 154, 6), (38, 176, 22), 'body'),
    'arm_r': ((178, 154, 6), (218, 176, 22), 'body'),
    'wheel': ((128, 220, 0), (128, 200, 0), 'body'),
}


def build():
    m = BossModel('sp_robot')
    m.part('body')
    m.box((128, 164, 0), (94, 62, 66), lambda n: RED_LT if n[1] > .5 else (RED_ if n[2] > .4 else RED_DK), 9)
    m.box((128, 177, 34), (50, 26, 6), HULL_LT, 2)
    for k in range(3):
        m.ball((128 + (k - 1) * 15, 177, 38), (5.4, 5.4, 4), ('#ffd23c~wet', LIME, '#4fc8ff~wet')[k], 6, 3)
    for s in (-1, 1):
        m.box((128 + s * 24, 208, 0), (12, 34, 26), HULL_DK, 3)
        for y in (142, 188):
            m.ball((128 + s * 39, y, 32), 3.4, BRASS, 5, 2)
    band(m, 128, 131, 0, 30, 0.9, 0.95)
    m.part('wheel')
    m.turned((108, 218, 0), (1, 0, 0), [(0, 0), (0, 13), (3, 14), (3, 23), (9, 26), (31, 26), (37, 23), (37, 14), (40, 13), (40, 0)],
             lambda i, j: BRASS if i in (0, 1, 7, 8) else ('#4a4f7a~rubber' if j % 2 else '#343860~rubber'), 14)
    m.part('top')
    m.box((128, 86, 0), (118, 78, 72), lambda n: HULL_LT if n[1] > .5 else (HULL if n[2] > .4 else HULL_DK), 13)
    m.box((128, 88, 36), (98, 60, 8), SCREEN, 5)
    for s in (-1, 1):  # his face is all light, on the glass
        X = lambda d: 128 + s * d
        m.ball((X(24), 82, 41), (17, 15, 4), GLOW, 9, 4)
        m.ball((X(21), 84, 45), (7, 9, 3), INK, 7, 3)
        m.ball((X(21) - 3, 80, 48), 2.4, WHITE, 4, 2)
        m.box((X(26), 62, 44), (42, 11, 10), INK, 1, (0, 0, -s * 26))
        m.turned((X(58), 86, 0), (s, 0, 0), [(0, 0), (0, 17), (8, 17), (13, 11), (13, 0)], RED_, 8)
    m.tube([(128 + k * 11, 109 + (4 if k % 2 else -4), 42, 2.6) for k in range(-3, 4)], GLOW, 4)
    m.part('tail')  # an aerial made of a spring
    m.tube([(128 + math.sin(a) * 7, 50 - a * 1.9, math.cos(a) * 7, 2.6) for a in (0.8 * j for j in range(17))], BRASS_DK, 4)
    m.ball((128, 18, 0), 12, '#ff7ab8~wet', 8, 5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.ball((X(50), 152, 4), (13, 13, 13), HULL, 7, 4)
        m.tube(spline([(X(52), 154, 6, 8), (X(74), 176, 14, 7.6), (X(92), 170, 28, 7.6)], 6), lambda i, j: HULL_LT if i % 2 else HULL_DK, 6)
        m.ball((X(95), 166, 30), 13, RED_, 7, 4)
        for d in (-1, 1):
            m.tube([(X(95) + d * 9, 158, 32, 6), (X(95) + d * 17, 144, 36, 5.4), (X(95) + d * 7, 131, 38, 3)], HULL_LT, 5)
    return m


def buzz(p, busy):
    k = (0.6, 1.3, 1.4)[busy]
    return dict(tail=(bend(3 * p, 9 * k), 0, bend(2 * p, 16 * k, .2)), top=(0, bend(p, 9 * k), 0), wheel=(-math.degrees(p * TAU) if busy == 1 else 0, 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=5, lean=7, tail=0, own=buzz))
