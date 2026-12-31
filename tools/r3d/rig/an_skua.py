"""Swipe, the thief: a skua, the pirate of the ice, with somebody's coin in his hooked beak. Run: blender -b --python an_skua.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

FEATH, FEATH_DK, FEATH_LT, FLASH, HOOK, SHANK = '#a5693f~fur', '#63392f~fur', '#dba468~fur', '#fff4e0~fur', '#363252~wet', '#3b3a5e'
BONES = {
    'body': ((128, 176, 0), (128, 140, 0), None),
    'top': ((128, 126, 12), (128, 70, 20), 'body'),
    'jaw': ((128, 102, 40), (128, 112, 86), 'top'),
    'arm_l': ((96, 142, -6), (48, 116, -12), 'body'),
    'tip_l': ((54, 118, -10), (4, 126, -14), 'arm_l'),
    'arm_r': ((160, 142, -6), (208, 116, -12), 'body'),
    'tip_r': ((202, 118, -10), (252, 126, -14), 'arm_r'),
    'tail': ((128, 190, -20), (128, 220, -70), 'body'),
    'leg_l': ((112, 200, 6), (110, 228, 14), 'body'),
    'leg_r': ((144, 200, 6), (146, 228, 14), 'body'),
    'tie': ((128, 134, 34), (128, 170, 42), 'body'),
}


def build():
    m = BossModel('an_skua')
    m.part('body')
    m.egg((128, 166, -2), (42, 42, 42), FEATH, 11, 7)
    m.ball((128, 174, 12), (31, 33, 32), FEATH_LT, 9, 6)
    m.part('top')
    m.egg((128, 90, 12), (43, 39, 38), FEATH, 12, 7)
    for s in (-1, 1):
        m.ball((128 + s * 18, 98, 24), (24, 22, 24), FEATH_LT, 9, 5)
    eyes(m, 128, 84, 42, 20, 17, tilt=30, white='#fff3c4')
    m.tube(spline([(128, 98, 40, 16), (128, 95, 60, 14), (128, 98, 78, 10), (128, 114, 88, 3)], 4), HOOK, 7, 0.85)
    m.part('jaw')
    m.tube(spline([(128, 110, 38, 11), (128, 116, 56, 8), (128, 118, 74, 3)], 3), '#5a5280~wet', 7, 0.7)
    coin(m, (128, 130, 74), 21)
    m.part('top')
    cap(m, 126, 56, 4, 1.04, -7)
    m.part('tie')
    scarf(m, 128, 132, 4, 31, 0.8, 0.95)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(26), 146, -6, 15), (X(52), 128, -10, 19), (X(78), 118, -12, 15)], FEATH, 8, 0.42)
        for k in range(3):
            m.tube([(X(38 + k * 17), 138 - k * 6, -10, 12), (X(44 + k * 19), 178 - k * 9, -12, 3)], FEATH_DK if k % 2 else FEATH, 4, 0.4)
        m.part(f'tip_{n}')  # the white flash every skua has across the wing
        m.tube([(X(80), 104, -8, 5), (X(88), 122, -8, 9), (X(90), 142, -8, 5)], FLASH, 5, 0.5)
        for k in range(3):
            m.tube([(X(82 + k * 5), 121 - k * 4, -12, 11), (X(106 + k * 9), 148 - k * 22, -16, 10), (X(118 + k * 6), 164 - k * 30, -18, 2)], FEATH_DK, 4, 0.42)
        m.part(f'leg_{n}')
        m.tube([(X(16), 196, 6, 6), (X(17), 222, 12, 4.4)], SHANK, 5)
        web(m, X(17), 228, 12, s, SHANK, 0.62)
    m.part('tail')
    for d in (-1, 0, 1):
        m.tube([(128 + d * 8, 184, -24, 12), (128 + d * 20, 214, -62, 10), (128 + d * 24, 222, -74, 2)], FEATH_DK, 5, 0.4)
    return m


def flapping(p, busy):
    k = (0.8, 1.2, 0.8)[busy]
    t = math.sin((p * 2 - 0.2) * TAU)
    return dict(tip_l=(0, 34 * k * t, 0), tip_r=(0, -34 * k * t, 0), jaw=(2 + bend(2 * p, 3), 0, bend(p, 5)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=34, own=flapping, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 3, 3), top=(-24, 0, 0), jaw=(20, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(34, 0, 0, 0, -6, -2), top=(24, 0, 0), arm_l=(0, -36, 0), arm_r=(0, 36, 0)))))
