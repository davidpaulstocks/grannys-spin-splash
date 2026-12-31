"""Wobbles, the flyer: a tin saucer with its pilot sat under a glass lid far too small for him. Run: blender -b --python sp_ufo.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

TEAL, TEAL_DK, TEAL_LT = '#35d0c8~wet', '#1f8f9e~wet', '#9ff5ea~wet'
SKIN, SKIN_DK = '#c79bff~wet', '#8f62d6~wet'
BONES = {
    'body': ((128, 170, 0), (128, 130, 0), None),
    'top': ((128, 128, 4), (128, 80, 8), 'body'),
    'jaw': ((128, 112, 20), (128, 122, 60), 'top'),
    'arm_l': ((64, 150, 14), (26, 176, 30), 'body'),
    'arm_r': ((192, 150, 14), (230, 176, 30), 'body'),
    'tail': ((128, 196, 0), (128, 236, 0), 'body'),
    'ant_l': ((110, 62, 0), (92, 34, 0), 'top'),
    'ant_r': ((146, 62, 0), (164, 34, 0), 'top'),
}


def build():
    m = BossModel('sp_ufo')
    m.part('body')
    m.lathe(128, [(128, 0), (129, 48), (136, 62), (148, 104), (156, 112), (164, 108), (178, 74), (192, 40), (196, 34), (197, 0)],
            lambda i, j: BRASS if i in (1, 3) else (TEAL_LT if j in (15, 16) and i < 5 else (TEAL_DK if i >= 5 and j % 2 else TEAL)), 20, 0, 0.72)
    for k in range(-3, 4):  # its lamps
        a = k * 0.42
        m.ball((128 + math.sin(a) * 108, 160, math.cos(a) * 78 + 1), (8.4, 7.4, 6), ('#ffe45c~wet', '#ff7ab8~wet')[k % 2], 7, 4)
    m.part('tail')  # the light it stands on
    m.lathe(128, [(192, 0), (193, 24), (214, 30), (234, 36), (236, 0)], lambda i, j: ('#fff6b0', '#ffe45c')[j % 2], 10, 0, 0.8)
    m.part('top')
    head = m.egg((128, 96, 6), (50, 44, 42), SKIN, 13, 7)
    eyes(m, 128, 88, 40, 21, 18, tilt=26)
    m.tube([(128 + math.sin(a) * 51, 128, 4 + math.cos(a) * 42, 6) for a in (TAU * j / 12 for j in range(12))], lambda i, j: VIOLET if j in (0, 1, 4) else VIOLET_DK, 5, 1.0, True)
    medal(m, 128, 140, 53, 13)
    # The lid, tipped back like a hat: a dome of thick glass, half a size too small.
    m.lathe(128, [(28, 0), (30, 18), (38, 32), (52, 42), (56, 44), (57, 0)], lambda i, j: BRASS if i >= 3 else ('#e6fbff~wet' if j in (10, 11) else '#a9e6f7~wet'), 14, -6, 0.9)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'ant_{n}')
        m.tube(spline([(X(40), 72, 6, 5), (X(56), 58, 8, 4), (X(68), 60, 12, 3.4)], 4), SKIN_DK, 5)
        m.ball((X(70), 62, 13), 8, LIME, 7, 4)
        m.part(f'arm_{n}')  # tin grabbers on hoses
        m.tube(spline([(X(70), 160, 20, 7), (X(92), 178, 36, 6.4), (X(98), 196, 44, 6)], 5), lambda i, j: HULL if i % 2 else HULL_DK, 6)
        m.ball((X(98), 200, 46), 11, BRASS, 7, 4)
        for d in (-1, 1):
            m.tube([(X(98) + d * 7, 206, 48, 5), (X(98) + d * 15, 218, 52, 4.6), (X(98) + d * 6, 230, 54, 2.6)], HULL_LT, 5)
    m.part('jaw')
    m.ball((128, 118, 26), (28, 10, 25), GUM, 9, 4)
    for k in range(4):
        fang(m, 128 + (k - 1.5) * 13, 111, 49 - abs(k - 1.5) * 4, 11, 11)
    return m


def spin(p, busy):
    k = (0.7, 1.2, 1.4)[busy]
    return dict(tail=(bend(2 * p, 8 * k), bend(p, 12 * k), 0), jaw=(4 + bend(2 * p, 6 * k), 0, 0), ant_l=(0, 0, bend(2 * p, 16 * k)), ant_r=(0, 0, bend(2 * p, 16 * k, .3)), body=(0, 0, bend(p, 8 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=18, own=spin, over_the_top=0.7))
