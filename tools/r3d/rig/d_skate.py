"""Skate Shark: a roller boot that bites. A fin up its back, a jaw where the toe should be, and a pot of gold stuffed down the ankle. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

BOOT, BOOT_DK, BELLY = '#4f9bf0', '#2c62b8', '#f2f6ff'
WHEELS = ('wheel_a', 'wheel_b', 'wheel_c', 'wheel_d')
SPOT = {'wheel_a': (88, 36), 'wheel_b': (168, 36), 'wheel_c': (92, -36), 'wheel_d': (164, -36)}
BONES = {
    'body': ((128, 204, -10), (128, 130, -10), None),
    'head': ((128, 170, 4), (128, 150, 60), 'body'),
    'jaw': ((128, 178, 10), (128, 190, 60), 'body'),
    'fin': ((128, 104, -34), (128, 60, -60), 'body'),
    **{n: ((x, 228, z), (x, 214, z), 'body') for n, (x, z) in SPOT.items()},
}


def build():
    m = RigModel('d_skate')
    m.part('body')
    # The ankle, a rolled cuff, and the loot in it.
    m.lathe(128, [(92, 34), (104, 36), (130, 38), (160, 44), (186, 46), (196, 40)], BOOT, 13, -16, 1.0)
    ring(m, 96, 36, 8, BELLY, 1.0, 11, -16, sides=5)
    m.ball((128, 90, -16), (31, 13, 31), GOLD, 10, 4)
    for x, z, t in ((112, -6, 20), (140, -2, -24), (128, -30, 0)):
        m.ball((x, 78, z), (11, 11, 4), GOLD, 8, 3, t)
    m.box((128, 206, 4), (72, 12, 104), CHROME_DK, 2)
    for s in (-1, 1):  # gills
        for k in range(3):
            m.tube([(128 + s * 45, 148 + k * 9, -6, 2.2), (128 + s * 42, 151 + k * 9, 14, 2.2)], BOOT_DK, 3)
    for y in (112, 126):
        m.tube([(112, y - 4, 20, 3), (128, y, 25, 3), (144, y - 4, 20, 3)], PINK, 4)
    m.part('head')
    snout = m.egg((128, 158, 34), (42, 26, 38), BOOT, 12, 6)
    cross_eyes(m, (128, 146, 62), 19, 12, 26)
    for k in range(7):  # the top teeth
        a = math.radians(-66 + k * 22)
        x, z = 128 + math.sin(a) * 35, 36 + math.cos(a) * 32
        m.tube([(x, 172, z, 5.4), (x, 184, z + 1, 1)], WHITE, 4)
    m.part('jaw')
    m.ball((128, 188, 32), (39, 12, 38), BELLY, 12, 4)
    m.ball((128, 183, 34), (30, 8, 31), '#8c1f3c', 10, 3)
    for k in range(6):
        a = math.radians(-60 + k * 24)
        x, z = 128 + math.sin(a) * 33, 34 + math.cos(a) * 33
        m.tube([(x, 186, z, 5), (x, 174, z + 1, 1)], WHITE, 4)
    m.part('fin')
    m.solid(
        [(123, 104, -40), (133, 104, -40), (123, 134, -52), (133, 134, -52), (126, 52, -86), (130, 52, -86), (124, 96, -66), (132, 96, -66)],
        [(0, 1, 3, 2), (0, 4, 5, 1), (2, 3, 7, 6), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3)], BOOT_DK)
    for n, (x, z) in SPOT.items():
        m.part(n)
        s = 1 if x > 128 else -1
        # A fat wheel on its side axle, a star on the hub so its turning is seen.
        m.side_lathe(228, [(x - 10, 0), (x - 10, 13), (x - 7, 17), (x + 7, 17), (x + 10, 13), (x + 10, 0)], lambda i, j: AMBER if i in (0, 4) else (PINK if j % 4 else PINK_DK), 12, z)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        k = abs(v)
        return dict(head=(-38 * k, 0, 0), jaw=(16 * k, 0, 0), fin=(-30 * v, 0, 0), **{n: (200 * v, 0, 0) for n in WHEELS})
    chew = max(0.0, sw(v * (2 if kind == 'walk' else 1)))
    turn = 180 * v if kind == 'walk' else sw(v, 30)
    return dict(head=(-20 * chew, 0, 0), jaw=(9 * chew, 0, 0), fin=(0, sw(v, 14), 0), **{n: (turn, 0, 0) for n in WHEELS})


def clips():
    out = disco_clips(BONES, 'skate', extra, beat=.8)
    for n in ('walk', 'run'):
        length, keys = out[n]
        for w in WHEELS:
            r, s = keys[length][w]
            keys[length][w] = ((180, r[1], r[2]), s)
    return out


if __name__ == '__main__':
    finish_rig(build, BONES, clips())
