"""Crash, the bruiser: a meteor still alight, all brow and fists, and proud of every dent. Run: blender -b --python sp_meteor.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

ROCK, ROCK_DK, ROCK_LT = '#d0795f', '#96483f', '#f2ab88'
FIRE, FIRE_LT, FIRE_DK, LAVA = '#ff8a2e', '#ffe06a', '#ff5436', '#ffb03c'
BONES = {
    'body': ((128, 206, 0), (128, 150, 0), None),
    'top': ((128, 86, -10), (128, 30, -26), 'body'),
    'tip': ((128, 50, -20), (128, 0, -40), 'top'),
    'jaw': ((128, 156, 26), (128, 168, 66), 'body'),
    'arm_l': ((68, 150, 8), (30, 192, 28), 'body'),
    'arm_r': ((188, 150, 8), (226, 192, 28), 'body'),
    'leg_l': ((102, 204, 0), (96, 234, 8), 'body'),
    'leg_r': ((154, 204, 0), (160, 234, 8), 'body'),
}


def build():
    m = BossModel('sp_meteor')
    m.part('body')
    rock = m.egg((128, 142, 0), (72, 70, 60), ROCK, 11, 7)
    for x, y, z, r in ((78, 110, 26, 20), (182, 124, 24, 18), (92, 190, 24, 19), (168, 190, 26, 17), (150, 88, 26, 16)):
        m.ball((x, y, z), (r, r * .8, r * .8), ROCK_LT, 6, 3)
    crater(m, rock, 188, 160, 11, ROCK_DK, ROCK_LT)
    crater(m, rock, 74, 158, 12, ROCK_DK, ROCK_LT)
    for pts in ([(100, 88), (92, 100), (98, 110)], [(170, 200), (158, 190), (160, 178)]):  # cracks with the fire in them
        m.lie(rock, [(x, y, 3) for x, y in pts], LAVA, 3, 4, 1.4)
    m.box((128, 104, 58), (98, 17, 26), ROCK_LT, 5)  # one ledge of a brow
    eyes(m, 128, 122, 54, 24, 17, tilt=24, white='#fff0a8')
    m.ball((128, 156, 42), (38, 13, 22), GUM, 9, 4)
    for k in range(4):
        fang(m, 128 + (k - 1.5) * 17, 147, 62 - abs(k - 1.5) * 4, 14, 12)
    m.part('jaw')
    m.ball((128, 174, 34), (46, 17, 33), ROCK, 10, 4)
    m.ball((128, 166, 42), (36, 8, 25), GUM, 8, 3)
    for k in range(3):
        fang(m, 128 + (k - 1) * 22, 167, 65 - abs(k - 1) * 6, 15, -13)
    medal(m, 128, 191, 60, 13)
    m.part('top')  # his hair is on fire
    for x, x1, col, r in ((-42, -62, FIRE_DK, 20), (42, 62, FIRE_DK, 20), (-20, -30, FIRE, 24), (20, 32, FIRE, 24), (0, 0, FIRE_LT, 24)):
        m.tube(spline([(128 + x, 96, -10, r), (128 + x * 1.15, 70, -18, r * .95), (128 + x1, 44, -28, r * .5)], 4), col, 6, 0.8)
    m.part('tip')
    for x, x1, y1, col in ((-62, -58, 26, FIRE_DK), (62, 74, 22, FIRE_DK), (-30, -22, 4, FIRE), (32, 28, 2, FIRE), (0, 8, 12, FIRE_LT)):
        m.tube(spline([(128 + x, 52, -26, 13), (128 + x * 1.08, 34, -32, 9), (128 + x1, y1, -40, 1.6)], 3), col, 5, 0.8)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(60), 148, 2, 16), (X(84), 168, 12, 14), (X(94), 188, 26, 15)], ROCK_DK, 7)
        m.ball((X(95), 200, 32), (25, 22, 23), ROCK, 7, 5)
        for d in (-1, 0, 1):
            m.ball((X(95) + d * 14, 206, 50 - abs(d) * 4), (8, 10, 8), ROCK_LT, 5, 3)
        m.tube([(X(82), 166, 14, 16.6), (X(86), 173, 17, 16.6)], VIOLET, 7)
        m.part(f'leg_{n}')
        m.tube([(X(26), 200, 0, 17), (X(30), 224, 6, 15)], ROCK_DK, 6)
        m.ball((X(31), 233, 14), (21, 11, 23), ROCK, 7, 4)
    return m


def burn(p, busy):
    k = (0.8, 1.3, 1.1)[busy]
    return dict(top=(bend(2 * p, 6 * k), 0, bend(p, 8 * k)), tip=(bend(2 * p, 12 * k, .2), 0, bend(2 * p, 14 * k, .3)), jaw=(4 + bend(2 * p, 5 * k), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=5, stride=28, arms=30, own=burn, over_the_top=0.6, throw=(
        dict(body=(-18, 0, 10), jaw=(26, 0, 0), arm_r=(-150, -30, 0), arm_l=(-150, 30, 0)),
        dict(body=(28, 0, 0, 0, -4, -1), jaw=(10, 0, 0), arm_r=(-26, 0, 0), arm_l=(-26, 0, 0)))))
