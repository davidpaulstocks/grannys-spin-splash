"""Snatch, the thief: a golden eagle in flying goggles, with a string of sausages off somebody's picnic in his claws. Run: blender -b --python mt_eagle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

FEATH, FEATH_DK, FEATH_LT, HOOD, BEAK, BEAK_DK, SAUSAGE = '#8a5a3a~fur', '#573428~fur', '#c08a52~fur', '#fff3dc~fur', '#ffb92e', '#e08a1c', '#d85f4a~wet'
BONES = {
    'body': ((128, 180, 0), (128, 140, 0), None),
    'top': ((128, 122, 12), (128, 66, 20), 'body'),
    'jaw': ((128, 104, 42), (128, 112, 90), 'top'),
    'arm_l': ((98, 142, -6), (50, 112, -12), 'body'),
    'tip_l': ((54, 112, -10), (4, 110, -14), 'arm_l'),
    'arm_r': ((158, 142, -6), (206, 112, -12), 'body'),
    'tip_r': ((202, 112, -10), (252, 110, -14), 'arm_r'),
    'tail': ((128, 194, -20), (128, 226, -66), 'body'),
    'leg_l': ((112, 200, 8), (112, 226, 20), 'body'),
    'leg_r': ((144, 200, 8), (144, 226, 20), 'body'),
}


def build():
    m = BossModel('mt_eagle')
    m.part('body')
    m.egg((128, 166, -2), (38, 44, 40), FEATH, 10, 7)
    for k in range(2):  # a speckled waistcoat
        for d in (-1, 0, 1):
            m.tube([(128 + d * 15, 146 + k * 14, 34 - abs(d) * 5, 8), (128 + d * 16, 162 + k * 14, 38 - abs(d) * 6 - k * 2, 2)], FEATH_LT if (k + d) % 2 else HOOD, 4, 0.6)
    scrap(m, 128, 128, 6, 32, 46, 0.95, 0.5)
    m.part('top')
    skull = m.egg((128, 84, 14), (42, 41, 38), HOOD, 10, 5)
    m.tufts(skull, 9, 24, 24, lambda i, ny: ('#f1d9b0~fur', HOOD, '#ffffff~fur')[i % 3], lambda x, y, z: z > 0.05, 0.6, (0, 0.2, -1))
    for d in (-1, 0, 1):
        spike(m, (128 + d * 10, 50, 6), (128 + d * 20, 20 + abs(d) * 8, -10), 9, HOOD if d else '#f1d9b0~fur', 4)
    for s in (-1, 1):  # goggles
        x, y, z = 128 + s * 20, 76, 43
        m.tube([(x + math.sin(a) * 18, y + math.cos(a) * 17, z + 4, 4.6) for a in (TAU * j / 9 for j in range(9))], BRASS_DK, 4, 1.0, True)
        m.tube([(x + s * 17, y, z, 5), (128 + s * 44, 74, 8, 5)], RED_DK, 5)
    eyes(m, 128, 77, 42, 20, 14, tilt=30, white='#fff3b0')
    m.tube(spline([(128, 96, 42, 17), (128, 93, 64, 15), (128, 100, 84, 9), (128, 118, 90, 2)], 3), lambda i, j: BEAK_DK if i > 6 else BEAK, 6, 0.9)
    m.part('jaw')
    m.tube(spline([(128, 109, 38, 12), (128, 115, 58, 9), (128, 118, 74, 3)], 2), BEAK_DK, 6, 0.7)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(24), 148, -6, 15), (X(52), 124, -10, 20), (X(78), 110, -12, 16)], FEATH, 6, 0.42)
        for k in range(3):
            m.tube([(X(36 + k * 17), 138 - k * 8, -10, 13), (X(40 + k * 20), 182 - k * 8, -12, 4)], FEATH_DK if k % 2 else FEATH_LT, 4, 0.4)
        m.part(f'tip_{n}')
        for k in range(4):  # splayed fingers
            m.tube([(X(76 + k * 3), 116 - k * 5, -12, 11), (X(106 + k * 5), 150 - k * 22, -15, 9), (X(118 + k * 3), 166 - k * 32, -18, 3)], (FEATH_DK, FEATH)[k % 2], 4, 0.42)
        m.part(f'leg_{n}')
        m.ball((X(16), 202, 8), (13, 16, 14), HOOD, 6, 2)
        m.tube([(X(16), 212, 12, 6), (X(16), 226, 20, 5)], BEAK, 5)
        for d in (-1, 0, 1):
            m.tube([(X(16), 226, 20, 5), (X(16 + d * 9), 239, 36 - abs(d) * 4, 1.4)], BEAK, 4)
    m.part('leg_r')  # his picnic
    at = [(146, 236, 32), (160, 244, 36), (178, 238, 36), (194, 228, 32)]
    for a, b in zip(at, at[1:]):
        m.tube([(*a, 3), ((a[0] * 3 + b[0]) / 4, (a[1] * 3 + b[1]) / 4 + 1, a[2], 7.6), ((a[0] + b[0] * 3) / 4, (a[1] + b[1] * 3) / 4 + 1, b[2], 7.6), (*b, 3)], SAUSAGE, 5)
    m.part('tail')
    for d in (-1, 0, 1):
        m.tube([(128 + d * 8, 188, -24, 13), (128 + d * 24, 220, -58, 12), (128 + d * 28, 228, -70, 4)], FEATH_DK if d else HOOD, 5, 0.4)
    return m


def flapping(p, busy):
    k = (0.8, 1.2, 0.8)[busy]
    t = math.sin((p * 2 - 0.2) * TAU)
    return dict(tip_l=(0, 34 * k * t, 0), tip_r=(0, -34 * k * t, 0), jaw=(3 + bend(2 * p, 5), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=34, own=flapping, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 3, 3), top=(-24, 0, 0), jaw=(24, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(34, 0, 0, 0, -6, -2), top=(24, 0, 0), arm_l=(0, -36, 0), arm_r=(0, 36, 0)))))
