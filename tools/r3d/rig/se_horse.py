"""Peashooter, the shooter: a seahorse whose snout is a trumpet that blows bubbles. Run: blender -b --python se_horse.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

SKIN, SKIN_D, BELLY, BELLY_D, CREST, CREST_L, HORN = '#ee3f52~wet', '#b8263f~wet', '#ffe9b8~wet', '#f3bf72~wet', '#ffbe2c~wet', '#ffe48a~wet', '#ffc83a~gold'
BONES = {
    'body': ((128, 150, 0), (128, 110, 0), None),
    'top': ((128, 100, 6), (128, 50, 12), 'body'),
    'snout': ((128, 76, 34), (128, 84, 90), 'top'),
    'tie': ((128, 30, 8), (128, 4, 10), 'top'),
    'arm_l': ((98, 132, -10), (52, 116, -24), 'body'),
    'arm_r': ((158, 132, -10), (204, 116, -24), 'body'),
    'tail': ((128, 178, 0), (128, 214, 6), 'body'),
    'curl': ((128, 212, 6), (160, 232, 8), 'tail'),
}


def build():
    m = BossModel('se_horse')
    m.part('body')
    # A ringed trunk: every other ring stands proud.
    rows = [(96, 17), (104, 24), (112, 23), (122, 34), (130, 33), (140, 40), (148, 38), (158, 39), (166, 34), (176, 32), (184, 25)]
    m.lathe(128, [(92, 0), *rows, (190, 0)], lambda i, j: SKIN_D if i % 2 == 0 else SKIN, 13, 0, 0.92)
    b = m.egg((128, 144, 12), (27, 40, 32), BELLY, 11, 7)
    for k in range(5):
        y = 118 + k * 13
        m.lie(b, [(128 + 21 * u, y + 5 * (1 - u * u), 1) for u in (-1, 0, 1)], BELLY_D, 2.2, 4)
    m.part('top')
    m.tube([(128, 112, -2, 21), (128, 92, 6, 25)], SKIN, 9)
    m.egg((128, 68, 12), (37, 35, 36), SKIN, 12, 7)
    m.ball((128, 82, 34), (25, 21, 20), SKIN, 9, 5)
    eyes(m, 128, 60, 40, 22, 17, tilt=24)
    for k, (d, h) in enumerate(((-26, 26), (-9, 34), (9, 34), (26, 26))):  # its crown
        spike(m, (128 + d, 44 + abs(d) * .35, 6), (128 + d * 1.7, 46 - h, 0), 10, CREST if k % 2 else CREST_L, 6, .8)
    for s in (-1, 1):  # fins for ears
        web(m, *fan((128 + s * 32, 70, 6), s * 30, s * 104, 4, lambda t: 36 - 8 * abs(t - .5), 4), CREST, CREST_L, 4, .16)
    m.part('snout')
    m.tube([(128, 84, 40, 13), (128, 88, 62, 10), (128, 90, 78, 10)], SKIN, 9)
    m.turned((128, 90, 76), (0, 0.06, 1), [(0, 9), (4, 13), (14, 20), (20, 22), (22, 20), (15, 13), (12, 0)], lambda i, j: '#5a1a30' if i > 4 else HORN, 14)
    m.tube([(128 + math.sin(a) * 11, 87 + 0 * a, 60 + 0 * a, 3.2) if False else (128 + math.sin(a) * 11.4, 87 - math.cos(a) * 11.4, 58, 2.6) for a in (TAU * j / 9 for j in range(9))], HORN, 4, 1.0, True)
    m.part('tie')
    lure(m, 128, 34, 6, 0.95, 1, 0.6)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{k}')
        web(m, *fan((128 + s * 32, 134, -10), s * 34, s * 116, 6, lambda t: 58 - 14 * abs(t - .5), 8), CREST, CREST_L, 5, .16)
    m.part('tail')
    m.tube(spline([(128, 178, 0, 25), (124, 196, 2, 20), (128, 214, 5, 15)], 5), lambda i, j: SKIN_D if i % 2 else SKIN, 8)
    m.part('curl')
    pts = []
    for i in range(13):
        a = -1.7 + i / 12 * 5.6
        r = 21 * (1 - i / 12 * .72)
        pts.append((150 + math.sin(a) * r, 216 - math.cos(a) * r * -1 * -1, 8 + i * .8, 13 - i * .75))
    m.tube([(130, 212, 5, 14.6), *pts], lambda i, j: SKIN_D if i % 2 else SKIN, 7)
    return m


def bob(p, busy):
    k = (0.7, 1.2, 1.0)[busy]
    return dict(snout=(bend(2 * p, 5 * k), 0, 0), tail=(bend(p, 8 * k), bend(p, 10 * k), 0), curl=(0, bend(p, 16 * k, -.2), 0), arm_l=(0, bend(4 * p, 14 * k), 0), arm_r=(0, -bend(4 * p, 14 * k), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=16, own=bob, tail=3, throw=(
        dict(body=(-16, 0, 0, 0, 3, 1), top=(-22, 0, 0), snout=(-20, 0, 0), arm_l=(0, 44, 0), arm_r=(0, -44, 0), tail=(20, 0, 0)),
        dict(body=(18, 0, 0, 0, -5, 0), top=(20, 0, 0), snout=(16, 0, 0, 0, -4, 0), arm_l=(0, -24, 0), arm_r=(0, 24, 0), tail=(-26, 0, 0), curl=(0, 40, 0)))))
