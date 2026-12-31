"""Bill Grabbit, the thief: a pelican whose pouch is always full of somebody else's gold. Run: blender -b --python be_pelican.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

DOWN, DOWN_DK, SLATE, TIP, BILL, POUCH = '#fdf6ea~fur', '#c9d2e4~fur', '#6f86b4~fur', '#34406b~fur', '#ffb21f', '#ff8f2e~wet'
BONES = {
    'body': ((128, 170, 0), (128, 130, 0), None),
    'top': ((128, 118, 14), (128, 60, 24), 'body'),
    'jaw': ((128, 104, 44), (128, 128, 100), 'top'),
    'arm_l': ((94, 146, -6), (44, 120, -12), 'body'),
    'tip_l': ((50, 122, -10), (4, 132, -14), 'arm_l'),
    'arm_r': ((162, 146, -6), (212, 120, -12), 'body'),
    'tip_r': ((206, 122, -10), (252, 132, -14), 'arm_r'),
    'tail': ((128, 198, 0), (128, 232, 8), 'body'),
}


def build():
    m = BossModel('be_pelican')
    m.part('body')
    m.egg((128, 172, -8), (38, 36, 44), DOWN, 9, 6)
    m.ball((128, 162, -22), (36, 30, 40), SLATE, 8, 4)
    m.tube([(128, 160, 6, 22), (128, 136, 14, 17), (128, 112, 16, 18)], DOWN, 8)
    towel(m, 128, 141, 13, 20, 1.0, 7, 36, -1)
    for d in (-1, 1):
        m.tube([(128 + d * 9, 178, -44, 12), (128 + d * 17, 184, -74, 5)], DOWN_DK, 5, 0.5)
    m.part('top')
    m.egg((128, 76, 16), (35, 33, 33), DOWN, 10, 6)
    for k, (dx, dy) in enumerate(((-9, -14), (0, -20), (10, -13))):  # a daft crest
        m.tube([(128 + dx * .5, 50, 4, 6), (128 + dx * 1.4, 34 + dy * .4, -6, 5), (128 + dx * 2.4, 26 + dy, -14, 2)], DOWN if k % 2 else DOWN_DK, 5, 0.6)
    eyes(m, 128, 66, 42, 17, 15, tilt=26, white='#fff9ea')
    # The bill: long, flat, hooked at its end.
    m.tube(spline([(128, 88, 38, 17), (128, 90, 62, 16), (128, 94, 92, 14), (128, 98, 108, 10), (128, 108, 114, 3)], 6), BILL, 7, 0.42)
    m.tube([(128, 82, 44, 4), (128, 87, 100, 4), (128, 96, 114, 4)], '#ff7148', 5)
    m.part('jaw')
    m.tube(spline([(128, 102, 36, 13), (128, 118, 52, 22), (128, 126, 74, 23), (128, 114, 98, 13), (128, 105, 108, 5)], 6), POUCH, 8, 1.0)
    for s in (-1, 1):
        m.tube([(128 + s * 14, 98, 40, 3.2), (128 + s * 19, 100, 72, 3.2), (128 + s * 7, 101, 106, 3)], BILL, 4)
    for x, y, z, r, c in ((116, 97, 70, 11, GOLD), (138, 95, 62, 12, '#ffd766~gold'), (128, 93, 82, 10, GOLD)):  # the loot
        m.tube([(x - 2, y + 1, z, r), (x + 2, y - 1, z + 1, r)], c, 8)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(26), 152, -6, 14), (X(52), 132, -10, 20), (X(82), 120, -12, 15)], lambda i, j: SLATE if j in (0, 1, 2, 3) else DOWN, 8, 0.42)
        for k in range(3):
            m.tube([(X(42 + k * 15), 138 - k * 4, -10, 10), (X(47 + k * 16), 170 - k * 7, -12, 5)], DOWN if k % 2 else DOWN_DK, 5, 0.4)
        m.part(f'tip_{n}')
        m.tube([(X(78), 121, -12, 14), (X(100), 122, -16, 11), (X(121), 132, -18, 4)], TIP, 8, 0.42)
        for k in range(2):
            m.tube([(X(90 + k * 15), 126 + k * 3, -14, 10), (X(97 + k * 16), 154 - k * 3, -18, 3)], TIP, 4, 0.4)
    m.part('tail')
    for s in (-1, 1):
        x = 128 + s * 15
        m.tube([(x, 200, 2, 5), (x + s * 2, 222, 6, 4.4)], '#58a8e0', 5)
        for d in (-1, 1):
            m.tube([(x + s * 2, 222, 6, 5), (x + s * 2 + d * 10, 236, 20 - abs(d) * 4, 3.4)], '#58a8e0', 4, 0.6)
    return m


def flapping(p, busy):
    k = (0.8, 1.2, 0.8)[busy]
    t = math.sin((p * 2 - 0.2) * TAU)
    return dict(tip_l=(0, 34 * k * t, 0), tip_r=(0, -34 * k * t, 0), jaw=(5 + bend(2 * p, 7), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=34, own=flapping, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 3, 3), top=(-24, 0, 0), jaw=(30, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(34, 0, 0, 0, -6, -2), top=(24, 0, 0), jaw=(4, 0, 0), arm_l=(0, -36, 0), arm_r=(0, 36, 0)))))
