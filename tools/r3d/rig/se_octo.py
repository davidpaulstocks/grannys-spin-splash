"""Light Fingers, the thief: an octopus in a burglar's mask, a coin in every hand it can spare. Run: blender -b --python se_octo.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

SKIN, SKIN_D, SKIN_L, CUP, MASK, COIN = '#4fb2f6~wet', '#2f86d8~wet', '#a6e0ff~wet', '#ffe6d2', '#23243f', '#ffc83a~gold'
BONES = {
    'body': ((128, 150, 0), (128, 90, 0), None),
    'top': ((128, 128, 0), (128, 60, 0), 'body'),
    'tie': ((128, 32, 6), (128, 4, 10), 'top'),
    'arm_l': ((94, 148, 12), (46, 156, 22), 'body'),
    'tip_l': ((50, 156, 22), (30, 104, 30), 'arm_l'),
    'arm_r': ((162, 148, 12), (210, 156, 22), 'body'),
    'tip_r': ((206, 156, 22), (226, 104, 30), 'arm_r'),
    'leg_l': ((108, 156, 4), (72, 222, 12), 'body'),
    'leg_r': ((148, 156, 4), (184, 222, 12), 'body'),
    'tail': ((128, 158, 10), (128, 226, 22), 'body'),
}


def arm(m, pts, r0, r1, n=7, cups=True, colour=SKIN):
    line = spline([(*p, r0 + (r1 - r0) * i / (len(pts) - 1)) for i, p in enumerate(pts)], n)
    m.tube(line, colour, 6)
    if cups:
        for x, y, z, r in line[2:-1:2]:
            m.ball((x, y + r * 0.5, z + r * 0.8), (r * 0.42, r * 0.42, r * 0.28), CUP, 4, 2)


def coin(m, x, y, z, r=16):
    m.turned((x, y, z - 3), (0.25, 0, 1), [(0, 0), (0, r), (6, r), (6, r * 0.72), (4.4, r * 0.7), (4.4, 0)], COIN, 11)


def build():
    m = BossModel('se_octo')
    m.part('body')
    m.egg((128, 146, 0), (44, 32, 38), SKIN_D, 11, 5)
    m.part('top')
    head = m.egg((128, 86, -2), (62, 60, 56), SKIN, 13, 8)
    for x, y, r in ((90, 48, 10), (108, 36, 6), (172, 56, 8), (160, 40, 5)):
        m.ball(head.front(x, y, -1), (r, r * .85, 4), SKIN_L, 7, 3)
    # The mask: a dark band round its head, knotted behind, the knot's ends flying.
    band = [(128 + math.sin(a) * 61.5, 90 - 2 * math.cos(a), -2 + math.cos(a) * 56, 12) for a in (TAU * j / 11 for j in range(11))]
    m.tube(band, MASK, 5, 0.36, True)
    for d in (-1, 1):
        m.tube([(180, 88, -26, 6), (204, 82 + d * 8, -34, 8), (222, 88 + d * 16, -36, 7)], MASK, 5, 0.4)
    eyes(m, 128, 88, 54, 23, 18, tilt=24)
    grin(m, head, 128, 118, 24, 15, 4, 1.4, 0.2)
    m.part('tie')
    lure(m, 128, 30, 4, 0.95, -1, 0.5)
    for s, k in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{k}')
        arm(m, [(X(30), 144, 14), (X(52), 164, 22), (X(76), 162, 24), (X(84), 154, 24)], 15, 11, 3)
        m.part(f'tip_{k}')
        arm(m, [(X(82), 156, 24), (X(100), 140, 26), (X(104), 118, 28), (X(94), 104, 30), (X(84), 110, 32)], 11, 5, 5)
        coin(m, X(97), 88, 34)
        m.part(f'leg_{k}')
        arm(m, [(X(18), 156, 10), (X(34), 186, 18), (X(40), 214, 16), (X(62), 224, 16), (X(72), 212, 18)], 15, 5, 6)
        arm(m, [(X(30), 154, -16), (X(62), 182, -18), (X(76), 204, -18), (X(98), 206, -16), (X(104), 192, -14)], 13, 4, 5, False, SKIN_D)
    m.part('tail')
    arm(m, [(120, 158, 20), (112, 188, 28), (120, 214, 28), (114, 236, 30), (100, 236, 32)], 13, 4, 5)
    arm(m, [(138, 158, 16), (146, 188, 22), (136, 212, 22), (146, 230, 24), (158, 226, 26)], 12, 4, 5)
    return m


def creep(p, busy):
    k = (0.7, 1.3, 1.4)[busy]
    return dict(tip_l=(0, bend(p, 20 * k, .2), 0), tip_r=(0, -bend(p, 20 * k, .2), 0), arm_l=(bend(p, 10 * k), bend(p, 12 * k), 0), arm_r=(bend(p, 10 * k, .5), -bend(p, 12 * k), 0),
                leg_l=(bend(p, 16 * k, .3), bend(p, 14 * k, .3), 0), leg_r=(bend(p, 16 * k, .8), -bend(p, 14 * k, .3), 0), tail=(bend(p, 18 * k, .1), bend(p, 14 * k, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=20, own=creep, tail=4))
