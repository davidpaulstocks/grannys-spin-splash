"""Brolly Bully, a flyer: a beach umbrella that flaps itself along like a squid, its spike hanging down. Run: blender -b --python be_brolly.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

P, W, POLE, IN = '#f0407f~wet', '#fff6e2~wet', '#e2a53c~gold', '#2f6fb0'
BONES = {
    'body': ((128, 120, 0), (128, 50, 0), None),
    'arm_l': ((74, 116, 14), (16, 140, 22), 'body'),
    'arm_r': ((182, 116, 14), (240, 140, 22), 'body'),
    'tail': ((128, 124, 0), (128, 230, 0), 'body'),
    'jaw': ((128, 122, 20), (128, 150, 60), 'body'),
}


def build():
    m = BossModel('be_brolly')
    m.part('body')
    rows = [(18, 0), (22, 14), (36, 40), (58, 62), (86, 76), (112, 82), (116, 78), (104, 0)]
    # Eight gores; the one in front is white, so his face is dark on pale; ribs at the seams.
    on = m.lathe(128, rows, lambda i, j: IN if i == 6 else (W if ((j + 1) // 2) % 2 == 0 else P), 16, 0, 0.9)
    f = type('F', (), {'front': lambda s, x, y, out=0.0: on.front(x, y, -out)})()
    m.ball((128, 14, 0), (8, 10, 8), POLE, 7, 5)
    for j in range(8):
        a = TAU * (j * 2 + 1) / 16
        m.tube([(128 + math.sin(a) * r, y, math.cos(a) * r * 0.9, 2) for y, r in ((24, 20), (58, 63), (112, 83))], '#c12a62', 3)
    eyes(m, 128, 76, 60, 25, 19, tilt=26)
    # The scalloped fringe over the mouth is his teeth.
    m.ball((128, 116, 20), (62, 16, 46), GUM, 11, 4)
    for k in range(7):
        x = 128 + (k - 3) * 17
        z = math.sqrt(max(0, 1 - ((x - 128) / 84) ** 2)) * 75
        m.plate([(x - 8.4, 108, z), (x + 8.4, 108, z), (x + 6, 120, z + 1), (x, 126 + (k % 2) * 3, z + 1), (x - 6, 120, z + 1)], 4, WHITE, 0)
    m.part('jaw')
    m.ball((128, 132, 24), (50, 9, 38), '#c12a62', 10, 4)
    m.ball((128, 127, 34), (26, 6, 24), CORAL, 8, 3)
    fangs(m, 128, 130, 58, 64, 5, -13, -6)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # two gores have come loose: his wings
        m.rings([[(X(66), 82, 26), (X(66), 116, 34), (X(66), 116, 28), (X(66), 82, 20)], [(X(96), 88, 24), (X(98), 134, 34), (X(98), 134, 28), (X(96), 88, 18)],
                 [(X(118), 116, 18), (X(120), 144, 26), (X(120), 144, 21), (X(118), 116, 13)], [(X(126), 146, 16)]], lambda i, j: P if i % 2 == 0 else W)
        m.tube([(X(66), 82, 24, 3), (X(97), 87, 21, 3), (X(119), 115, 16, 3), (X(127), 148, 15, 2)], POLE, 5)
    m.part('tail')
    m.tube([(128, 112, 0, 6.6), (128, 214, 0, 6.6)], POLE, 8)
    m.lathe(128, [(208, 0), (210, 10), (218, 10), (250, 1.5), (252, 0)], '#b9c0cd', 8)
    towel(m, 128, 160, 0, 11, 1.0, 7.4, 34, 1)
    return m


def swim(p, busy):
    return dict(tail=(bend(p, 8), bend(p, 13, .1), 0), jaw=(4 + 9 * abs(bend(p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=40, tail=14, own=swim, over_the_top=0.9, throw=(
        dict(body=(-24, 0, 0, 0, 2, 3), jaw=(30, 0, 0), tail=(-20, 0, 0), arm_l=(0, 50, 0), arm_r=(0, -50, 0)),
        dict(body=(34, 0, 0, 0, -6, -2), jaw=(-6, 0, 0), tail=(44, 0, 0), arm_l=(0, -30, 0), arm_r=(0, 30, 0)))))
