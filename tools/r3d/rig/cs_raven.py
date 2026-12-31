"""Snatchbeak, the thief: the tower's raven with the crown jewels jammed on its head, a gold coin in its beak. Run: blender -b --python cs_raven.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

FEATH, FEATH_DK, FEATH_LT, BEAK = '#5b5f9a~fur', '#363a6c~fur', '#7f86c4~fur', '#3b3550'
BONES = {
    'body': ((128, 176, 0), (128, 140, 0), None),
    'top': ((128, 126, 12), (128, 70, 20), 'body'),
    'jaw': ((128, 104, 40), (128, 112, 90), 'top'),
    'crown': ((128, 54, 12), (128, 20, 12), 'top'),
    'arm_l': ((96, 142, -6), (48, 118, -12), 'body'),
    'tip_l': ((54, 120, -10), (4, 126, -14), 'arm_l'),
    'arm_r': ((160, 142, -6), (208, 118, -12), 'body'),
    'tip_r': ((202, 120, -10), (252, 126, -14), 'arm_r'),
    'tail': ((128, 190, -20), (128, 220, -70), 'body'),
    'leg_l': ((112, 200, 6), (110, 228, 14), 'body'),
    'leg_r': ((144, 200, 6), (146, 228, 14), 'body'),
}


def build():
    m = BossModel('cs_raven')
    m.part('body')
    m.egg((128, 164, -2), (39, 42, 40), FEATH, 10, 7)
    for k in range(2):  # a shaggy bib
        for d in (-1, 0, 1):
            m.tube([(128 + d * (15 - k * 2), 140 + k * 13, 34 - abs(d) * 4, 9), (128 + d * (17 - k * 2), 158 + k * 13, 41 - abs(d) * 5 - k * 2, 2)], FEATH_LT if (k + d) % 2 else FEATH, 4, 0.6)
    tabard(m, 128, 131, 6, 28, 36, 0.95, 21)
    m.part('top')
    m.egg((128, 88, 14), (41, 38, 36), FEATH, 10, 6)
    for d in (-1, 0, 1):
        m.tube([(128 + d * 18, 104, -14, 10), (128 + d * 28, 122, -34, 2)], FEATH_DK, 5, 0.6)
    eyes(m, 128, 80, 40, 19, 16, tilt=30, white='#fff3c4')
    m.tube(spline([(128, 98, 42, 17), (128, 96, 62, 14), (128, 100, 82, 9), (128, 112, 92, 2)], 4), BEAK, 7, 0.85)
    m.part('jaw')
    m.tube(spline([(128, 110, 38, 12), (128, 116, 58, 9), (128, 119, 78, 3)], 4), '#5a4f74', 7, 0.7)
    m.tube([(128, 106, 71, 17), (128, 106, 77, 17)], BRASS, 11)
    m.part('crown')
    crown(m, (128, 58, 10), 30, 38, 5, 0.16, gems=False)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(26), 146, -6, 14), (X(52), 128, -10, 18), (X(78), 118, -12, 14)], FEATH, 8, 0.42)
        for k in range(3):
            m.tube([(X(38 + k * 17), 138 - k * 6, -10, 12), (X(44 + k * 19), 176 - k * 9, -12, 3)], FEATH_DK if k % 2 else FEATH_LT, 4, 0.4)
        m.part(f'tip_{n}')
        for k in range(3):
            m.tube([(X(76 + k * 5), 121 - k * 4, -12, 11), (X(104 + k * 9), 148 - k * 22, -16, 10), (X(116 + k * 6), 164 - k * 30, -18, 2)], FEATH_DK if k % 2 else FEATH, 4, 0.42)
        m.part(f'leg_{n}')
        m.tube([(X(16), 196, 6, 6), (X(17), 222, 12, 4.4)], TRIM_DK, 5)
        for d in (-1, 0, 1):
            m.tube([(X(17), 222, 12, 4.4), (X(17 + d * 9), 234, 28 - abs(d) * 4, 2)], TRIM_DK, 4)
    m.part('tail')
    for d in (-1, 0, 1):
        m.tube([(128 + d * 8, 184, -24, 12), (128 + d * 22, 214, -62, 10), (128 + d * 26, 222, -74, 2)], FEATH_DK if d else FEATH, 5, 0.4)
    return m


def flapping(p, busy):
    k = (0.8, 1.2, 0.8)[busy]
    t = math.sin((p * 2 - 0.2) * TAU)
    return dict(tip_l=(0, 34 * k * t, 0), tip_r=(0, -34 * k * t, 0), jaw=(3 + bend(2 * p, 4), 0, 0), crown=(bend(2 * p, 5), 0, bend(p, 7), 0, 0, 0.8 * k * max(0.0, t)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=34, own=flapping, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 3, 3), top=(-24, 0, 0), jaw=(24, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(34, 0, 0, 0, -6, -2), top=(24, 0, 0), arm_l=(0, -36, 0), arm_r=(0, 36, 0)))))
