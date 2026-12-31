"""Tick Nock, the sneak: a chalet's cuckoo clock out past its bedtime. The bird in the little door is as cross as he is and pops out on the beat.
Run: blender -b --python mt_clock.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

LEAFY, LEAFY_LT, FACE_ = '#4fa35c', '#86cf74', '#fff3d6'
BONES = {
    'body': ((128, 206, 0), (128, 130, 0), None),
    'cuckoo': ((128, 62, 0), (128, 62, 60), 'body'),
    'arm_l': ((74, 134, 16), (38, 160, 30), 'body'),
    'arm_r': ((182, 134, 16), (218, 160, 30), 'body'),
    'tail': ((128, 196, 20), (128, 244, 22), 'body'),
    'leg_l': ((98, 200, 0), (92, 238, 8), 'body'),
    'leg_r': ((158, 200, 0), (164, 238, 8), 'body'),
}


def build():
    m = BossModel('mt_clock')
    m.part('body')
    m.box((128, 134, 0), (110, 122, 56), lambda n: WOOD_LT if n[1] > .5 else (WOOD if n[2] > .4 else WOOD_DK), 4)
    m.box((128, 196, 0), (128, 14, 68), WOOD_DK, 3)
    gable = [(70, 78, 28), (128, 30, 28), (186, 78, 28)]
    m.plate(gable, 56, WOOD, 0)
    for s in (-1, 1):  # the roof, snow on it
        m.box((128 + s * 38, 47, 2), (102, 13, 78), RED_DK, 2, (0, 0, s * 39))
        m.box((128 + s * 39, 38, 2), (92, 9, 72), SNOW, 3, (0, 0, s * 39))
        for k in range(3):
            m.ball((128 + s * (50 + k * 15), 64 + k * 12, 36), (7, 8, 6), SNOW, 6, 3)
    m.ball((128, 14, 8), (15, 11, 26), SNOW, 8, 4)
    m.box((128, 62, 27), (34, 36, 4), DARK, 2)
    dial = m.egg((128, 136, 25), (49, 47, 11), FACE_, 14, 4)
    m.tube([(128 + math.sin(a) * 49, 136 + math.cos(a) * 47, 28, 5) for a in (TAU * j / 12 for j in range(12))], BRASS, 4, 1.0, True)
    for k in range(12):
        if k in (0, 3, 6, 9):
            a = TAU * k / 12
            m.ball((128 + math.sin(a) * 40, 136 - math.cos(a) * 38, 31), (3.4, 3.4, 2), RED_DK, 5, 2)
    eyes(m, 128, 124, 35, 19, 15, tilt=26)
    # The hands of the clock are his moustache; ten to two.
    for s in (-1, 1):
        m.plate([(128, 146, 40), (128 + s * 36, 134, 38), (128 + s * 42, 143, 38), (128 + s * 6, 156, 40)][::s], 4, INK, 0)
    grin(m, dial, 128, 160, 21, 13, 4, 3)
    for s in (-1, 1):  # carved leaves
        for k in range(3):
            x, y = 128 + s * (58 + (k % 2) * 5), 104 + k * 32
            m.ball((x, y, 24), (10, 14, 7), LEAFY if k % 2 else LEAFY_LT, 6, 3)
    m.part('cuckoo')  # the bird, his door open
    for s in (-1, 1):
        m.box((128 + s * 25, 62, 36), (4, 34, 18), WOOD_LT, 0, (0, s * 20, 0))
    m.tube([(128, 66, 16, 4), (128, 66, 44, 4)], BRASS_DK, 5)
    m.ball((128, 58, 50), (17, 16, 17), '#58b4ea~fur', 8, 5)
    m.tube([(128, 60, 60, 8), (128, 62, 74, 5), (128, 64, 82, 1.4)], '#ff9b2e', 5)
    eyes(m, 128, 53, 62, 8, 6, tilt=28)
    for d in (-1, 0, 1):
        spike(m, (128 + d * 5, 45, 48), (128 + d * 11, 28 + abs(d) * 4, 44), 4.6, '#2f7cc0', 4)
    m.part('tail')  # pine cone weights and the scarf for a pendulum
    for s in (-1, 1):
        m.tube([(128 + s * 24, 200, 18, 1.8), (128 + s * 24, 216, 18, 1.8)], BRASS_DK, 4)
        m.lathe(128 + s * 24, [(212, 0), (214, 7), (224, 10), (236, 6), (242, 0)], lambda i, j: (WOOD_DK, WOOD)[(i + j) % 2], 7, 18)
    scrap(m, 128, 200, 14, 14, 40, 1.0, 0.0, 1.0, band=False)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limbs(m, (X(54), 132, 14), (X(80), 138, 22), (X(92), 164, 32), 6.4, WOOD_DK, CREAM_, 1.9)
        m.part(f'leg_{n}')
        m.tube([(X(32), 200, 0, 7), (X(34), 226, 2, 6)], WOOD_DK, 6)
        climber(m, X(35), 244, 2, s, 1.0, '#4a6fb0~leather')
    return m


def cuckoo(p, busy):
    k = (6, 10, 8)[busy]
    out = max(0.0, bend(2 * p, 1)) ** 0.6
    return dict(cuckoo=(0, 0, bend(2 * p, 6), 0, -k * out + 3, 0), tail=(0, bend(p, 16, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=4, stride=40, tail=0, own=cuckoo))
