"""Rattlesock, the sneak: a striped woollen sock that thinks it is a rattlesnake, button eyes, a baby's rattle for a tail. Run: blender -b --python sa_sock.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

WOOL, STRIPE, TOE, CUFF = '#f2c230~fur', '#23968f~fur', '#e8618c~fur', '#f7ecd2~fur'
BONES = {
    'body': ((128, 230, 0), (128, 190, 0), None),
    'neck': ((128, 198, 10), (128, 140, 24), 'body'),
    'top': ((128, 118, 26), (128, 70, 40), 'neck'),
    'jaw': ((128, 98, 32), (128, 104, 92), 'top'),
    'tie': ((128, 142, 48), (128, 190, 56), 'neck'),
    'tongue': ((128, 96, 70), (128, 100, 120), 'jaw'),
    'tail': ((192, 218, -8), (222, 160, -6), 'body'),
}


def striped(i, j):
    return STRIPE if i % 2 else WOOL


def build():
    m = RigModel('sa_sock')
    m.part('body')
    # Coiled: a turn and a half of sock on the ground.
    pts = []
    for k in range(17):
        a = -1.2 + k / 16 * TAU * 1.42
        r = 62 - 30 * k / 16
        pts.append((128 + math.sin(a) * r * 1.12, 224 - 24 * (k / 16) ** 1.4, math.cos(a) * r * 0.86, 17 + 3 * math.sin(k / 16 * 3)))
    m.tube(pts, striped, 9)
    m.part('neck')
    m.tube(spline([(128, 208, 6, 22), (128, 184, 2, 21), (128, 158, 12, 21), (128, 130, 26, 22), (128, 112, 28, 23)], 8), striped, 11)
    m.part('tie')
    bandana(m, 128, 144, 22, 25, 50, True, 1.0, 7)
    m.part('top')
    # The foot of the sock is his head: the heel behind, the toe his snout.
    m.ball((128, 84, 10), (34, 28, 32), TOE, 11, 7)
    m.tube([(128, 84, 14, 32), (128, 76, 44, 33), (128, 76, 66, 28)], lambda i, j: WOOL if i % 2 == 0 else STRIPE, 11, 0.8)
    m.ball((128, 78, 70), (30, 21, 24), TOE, 11, 7)
    for s in (-1, 1):
        m.ball((128 + s * 11, 72, 92), (3, 2.4, 2), '#a93a62', 5, 3)
        fang(m, 128 + s * 16, 92, 82, 10, 20)
    # Two odd buttons sewn on for eyes, the brow over them.
    for s, c, r in ((-1, '#3fb6e8', 17), (1, '#f5f2e8', 14)):
        x, y, z = 128 + s * 19, 52, 48
        m.ball((x, y, z), (r, r, r * 0.55), c, 11, 4)
        m.tube([(x + math.sin(TAU * j / 10) * r * 0.86, y + math.cos(TAU * j / 10) * r * 0.86, z + r * 0.34, 2) for j in range(10)], INK if s > 0 else '#1f6f96', 4, 1.0, True)
        m.ball((x - s * 2, y + 2, z + r * 0.5), (r * 0.42, r * 0.48, r * 0.2), INK, 7, 3)
        m.box((x + s * 2, y - r * 0.98, z + r * 0.4), (r * 2.7, r * 0.62, r * 0.66), INK, 0, (0, 0, -s * 24))
    m.part('jaw')
    m.tube([(128, 100, 34, 18), (128, 104, 62, 20), (128, 102, 82, 14)], TOE, 9, 0.5)
    m.box((128, 98, 60), (28, 3, 44), '#7a2440', 1)
    m.part('tongue')
    m.tube([(128, 97, 66, 5), (128, 99, 92, 4.4), (128, 104, 106, 4)], '#ff7f96', 5, 0.5)
    for s in (-1, 1):
        m.tube([(128, 104, 104, 3.6), (128 + s * 12, 112, 116, 1.4)], '#ff7f96', 4, 0.6)
    m.part('tail')
    # The cuff end stands up with a baby's rattle in it.
    m.tube(spline([(180, 222, 4, 16), (200, 214, -6, 15), (212, 190, -8, 15), (212, 172, -8, 16)], 5), striped, 9)
    m.tube([(212, 172, -8, 18), (212, 160, -8, 18)], CUFF, 9)
    m.tube([(212, 162, -8, 5), (214, 136, -8, 5)], '#ffd97a', 6)
    m.ball((215, 118, -8), (21, 21, 21), '#ff8a5c', 10, 6)
    m.tube([(215 + math.sin(TAU * j / 10) * 21, 118, -8 + math.cos(TAU * j / 10) * 21, 3.4) for j in range(10)], WHITE, 4, 1.0, True)
    return m


def hiss(p, busy):
    k = (1, 1.7, 1.3)[busy]
    return dict(neck=(bend(p, 4 * k), bend(p, 5 * k, .2), bend(p, 7 * k)), tail=(0, bend(4 * p, 9 * k), bend(4 * p, 8)), tongue=(bend(3 * p, 14), 0, 0, 0, bend(2 * p, 4), 0), jaw=(6 + bend(2 * p, 6), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=3, lean=2, own=hiss, over_the_top=0.5, throw=(
        dict(neck=(-24, 0, 0), top=(-16, 0, 0), jaw=(26, 0, 0), tail=(0, 20, 0)),
        dict(neck=(34, 0, 0, 0, -4, 0), top=(-14, 0, 0), jaw=(36, 0, 0), tail=(0, -16, 0)))))
