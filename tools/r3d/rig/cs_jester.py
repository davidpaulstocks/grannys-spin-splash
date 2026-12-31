"""Motley, the sneak: the court's jester, three bells on his cap and a stick with his own face on it. Run: blender -b --python cs_jester.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 196, 0), (128, 150, 0), None),
    'top': ((128, 118, 0), (128, 70, 6), 'body'),
    'horn_l': ((104, 52, 0), (46, 50, 0), 'top'),
    'horn_r': ((152, 52, 0), (210, 50, 0), 'top'),
    'tail': ((128, 44, -4), (128, 4, -30), 'top'),
    'arm_l': ((98, 138, 2), (62, 160, 22), 'body'),
    'arm_r': ((158, 138, 2), (196, 146, 26), 'body'),
    'leg_l': ((112, 192, 0), (106, 230, 6), 'body'),
    'leg_r': ((144, 192, 0), (150, 230, 6), 'body'),
}
A, B, A_DK, B_DK, SKIN_, SKIN_DK = '#19a7a0', '#ffb52e', '#0f7a7e', '#d98a16', '#fbd3b0', '#e8a98a'
BELL = '#ffe07a~gold'


def bell(m, x, y, z, r=9):
    m.ball((x, y, z), r, BELL, 6, 4)
    m.tube([(x - r * .7, y + r * .35, z + r * .72, 1.6), (x + r * .7, y + r * .35, z + r * .72, 1.6)], DARK, 3)


def build():
    m = BossModel('cs_jester')
    half = lambda i, j: (A if j < 6 else B)
    m.part('body')
    m.lathe(128, [(122, 0), (123, 20), (132, 32), (156, 35), (176, 34), (200, 38), (206, 30), (207, 0)], lambda i, j: half(i, (j + (6 if i >= 3 else 0)) % 12), 12, 0, 0.8)
    for k in range(3):
        m.ball((128, 142 + k * 17, 30), (5, 5, 4), BELL, 5, 2)
    # His ruff has points, a bell on every other one; the crew's cloth hangs under it.
    for j in range(8):
        a = TAU * j / 8
        x, z = 128 + math.sin(a) * 22, math.cos(a) * 20
        m.tube([(x, 122, z, 10), (128 + math.sin(a) * 46, 136, math.cos(a) * 38, 2.4)], A_DK if j % 2 else B_DK, 3, 0.7)
    tabard(m, 128, 130, 8, 24, 32, 1.0, 17, band=False)
    m.part('top')
    head = m.egg((128, 86, 6), (41, 40, 37), SKIN_, 10, 6)
    eyes(m, 128, 78, 38, 18, 15.5, tilt=30)
    grin(m, head, 128, 102, 26, 17, 4, 1.0, 0.14)
    m.ball((128, 92, 45), (8, 7, 8), '#ff5a6e', 7, 4)
    for s in (-1, 1):
        m.ball(head.front(128 + s * 29, 97, -1), (7, 5, 3), '#ff9a9a', 6, 2)
        m.ball((128 + s * 41, 88, 2), (7, 11, 6), SKIN_DK, 5, 3)
    m.lathe(128, [(36, 0), (40, 22), (50, 38), (60, 44), (66, 45), (67, 0)], lambda i, j: half(i, j), 12, 2)
    m.tube([(128 + math.sin(a) * 43, 65 - 4 * math.cos(a), 2 + math.cos(a) * 42, 5) for a in (TAU * j / 12 for j in range(12))], BELL, 4, 1.0, True)
    for s, n, c, d in ((-1, 'l', A, A_DK), (1, 'r', B, B_DK)):
        X = lambda v: 128 + s * v
        m.part(f'horn_{n}')
        m.tube(spline([(X(18), 54, 4, 24), (X(44), 30, 6, 18), (X(74), 32, 10, 12), (X(88), 58, 14, 6)], 4), lambda i, j: d if i % 4 == 3 else c, 6)
        bell(m, X(90), 70, 15, 11)
        m.part(f'arm_{n}')
        arm(m, (X(28), 136, 2), (X(50), 156, 12), (X(66), 146 if s > 0 else 160, 26), 9, c, SKIN_, 1.25)
        m.tube([(X(60), 151 if s > 0 else 158, 21, 11), (X(63), 148.5 if s > 0 else 159, 24, 11)], BELL, 5)
        m.part(f'leg_{n}')
        o, od = (B, B_DK) if s < 0 else (A, A_DK)
        m.tube([(X(16), 196, 0, 13), (X(21), 214, 2, 10), (X(22), 230, 2, 8)], lambda i, j: od if i % 2 else o, 6)
        m.tube(spline([(X(22), 234, -2, 9), (X(24), 235, 16, 10), (X(28), 232, 36, 7), (X(31), 220, 46, 3)], 3), c, 5)
        bell(m, X(31), 215, 46, 6)
    m.part('tail')
    m.tube(spline([(128, 50, -8, 24), (128, 20, -14, 18), (128, 8, -40, 12), (128, 28, -62, 6)], 4), CRIM, 6)
    bell(m, 128, 38, -64, 10)
    m.part('arm_r')  # his marotte: himself on a stick
    m.tube([(196, 176, 24, 4), (194, 104, 38, 4)], '#fff3dc', 4)
    m.ball((194, 94, 40), (17, 17, 15), SKIN_, 6, 3)
    for s in (-1, 1):
        m.ball((194 + s * 6, 91, 54), (3, 4, 2), INK, 5, 2)
        m.tube([(194 + s * 4, 82, 40, 11), (194 + s * 20, 66, 42, 7), (194 + s * 27, 78, 44, 3)], A if s < 0 else B, 5)
        m.ball((194 + s * 28, 82, 44), 4.6, BELL, 4, 2)
    m.tube([(188, 101, 53, 1.5), (194, 104, 54, 1.5), (200, 101, 53, 1.5)], INK, 3)
    return m


def jingle(p, busy):
    k = (0.8, 1.5, 1.2)[busy]
    return dict(horn_l=(bend(2 * p, 6 * k), 8 * k * bend(2 * p, 1, .1), 0), horn_r=(bend(2 * p, 6 * k, .2), -8 * k * bend(2 * p, 1, .3), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=-4, stride=40, arms=22, tail=16, own=jingle))
