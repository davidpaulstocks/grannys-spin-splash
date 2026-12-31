"""Hypno Hiss, the sneak: a violet cobra, his hood spread like a cape with a gold eye on it, the rest of him winding behind. Run: blender -b --python ju_snake.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

SCALE, SCALE_DK, SCALE_LT, BELLY, MARK = '#8a4fd8~rubber', '#5a2fa0~rubber', '#b98cf5~rubber', '#ffe9a8', '#ffc42e'
BONES = {
    'body': ((128, 230, 10), (128, 190, 10), None),
    'neck': ((128, 216, 10), (128, 140, 14), 'body'),
    'top': ((128, 112, 22), (128, 60, 34), 'neck'),
    'jaw': ((128, 98, 26), (128, 104, 80), 'top'),
    'tongue': ((128, 98, 66), (128, 102, 112), 'jaw'),
    'tie': ((128, 178, 30), (128, 206, 36), 'neck'),
    'coil': ((150, 226, -10), (196, 226, -34), 'body'),
    'tail': ((206, 226, -40), (226, 150, -60), 'coil'),
}


def rings_of(i, j):
    return BELLY if j in (2, 3) else (SCALE_DK if i % 3 == 0 else SCALE)


def band(i, j):
    return SCALE_DK if i % 3 == 0 else SCALE


def build():
    m = RigModel('ju_snake')
    m.part('body')
    m.tube(spline([(62, 224, -28, 13), (78, 227, 6, 17), (116, 226, 26, 20), (150, 224, 6, 20), (160, 224, -14, 18)], 8), band, 9)
    m.part('coil')
    m.tube(spline([(152, 225, -6, 18), (172, 226, -32, 17), (204, 226, -36, 15), (214, 226, -52, 13)], 6), band, 8)
    m.part('tail')
    m.tube(spline([(208, 226, -44, 13), (226, 212, -56, 11), (230, 184, -60, 8), (222, 164, -60, 5), (228, 150, -60, 1.5)], 7), band, 7)
    m.part('neck')
    m.tube(spline([(122, 224, 14, 21), (128, 200, 4, 21), (130, 168, 0, 20), (128, 136, 10, 19), (128, 112, 22, 18)], 8), SCALE, 10)
    for k in range(6):  # the belly's plates
        y = 206 - k * 15
        z = 24 - 4 * math.sin(k / 5 * math.pi)
        m.box((128, y, z), (25, 11, 8), BELLY if k % 2 else '#f5cf7a', 2, (-6, 0, 0))
    # The hood.
    n = 12
    rim = [(128 + math.sin(TAU * j / n) * (62 if math.cos(TAU * j / n) < 0.3 else 48), 132 - math.cos(TAU * j / n) * 46 - 8 * abs(math.sin(TAU * j / n)), 2 + 12 * abs(math.sin(TAU * j / n)) ** 2) for j in range(n)]
    front, back = [(128, 134, 10)], [(128, 134, -8)]
    mid = [tuple(c + (a - c) * 0.72 for a, c in zip(p, (128, 134, 9))) for p in rim]
    m.rings([front, mid, rim, [(a, b, c - 7) for a, b, c in rim], back], lambda i, j: (SCALE_LT, SCALE, SCALE_DK, SCALE_DK)[i])
    for s in (-1, 1):
        m.ball((128 + s * 40, 126, 15), (12, 15, 4), MARK, 9, 3)
        m.ball((128 + s * 40, 126, 18), (6, 9, 3), SCALE_DK, 7, 3)
    m.part('tie')
    garland(m, 128, 176, 4, 25, 0.95, 5, 0.55, 15, 5)
    m.part('top')
    m.egg((128, 88, 22), (42, 27, 38), SCALE, 12, 7)
    m.ball((128, 86, 50), (31, 18, 26), SCALE_LT, 11, 6)
    for k, (x, y) in enumerate(((128, 64), (112, 68), (144, 68))):
        m.ball((x, y, 20 - (k > 0) * 2), (7, 4, 8), MARK, 6, 3)
    for s in (-1, 1):
        m.ball((128 + s * 10, 82, 74), (3, 2.4, 2), SCALE_DK, 5, 2)
        fang(m, 128 + s * 17, 98, 64, 10, 21)
    eyes(m, 128, 72, 48, 22, 16, look=(0, 2), tilt=24, white='#ffe34d')
    m.part('jaw')
    m.tube([(128, 104, 24, 22), (128, 108, 48, 22), (128, 106, 68, 13)], BELLY, 9, 0.5)
    m.box((128, 100, 48), (32, 4, 42), '#7a2440', 1)
    m.part('tongue')
    m.tube([(128, 100, 60, 5), (128, 102, 86, 4.4), (128, 106, 98, 4)], '#ff5f8a', 5, 0.5)
    for s in (-1, 1):
        m.tube([(128, 106, 96, 3.6), (128 + s * 13, 114, 110, 1.4)], '#ff5f8a', 4, 0.6)
    return m


def slither(p, busy):
    k = (1, 1.7, 1.3)[busy]
    return dict(neck=(bend(p, 5 * k), bend(p, 5 * k, .2), bend(p, 8 * k)), top=(bend(p, -5 * k), 0, bend(p, -9 * k, .1)), coil=(0, 0, bend(p, 14 * k, .3)), tail=(0, bend(p, 12 * k, .5), bend(p, 16 * k, .5)),
                tongue=(bend(3 * p, 14), 0, 0, 0, bend(2 * p, 4), 0), jaw=(7 + bend(2 * p, 6), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=2, lean=2, own=slither, over_the_top=0.4, throw=(
        dict(neck=(-26, 0, 0), top=(-14, 0, 0), jaw=(28, 0, 0), tail=(0, 24, 0)),
        dict(neck=(36, 0, 0, 0, -4, 0), top=(-18, 0, 0), jaw=(38, 0, 0), tail=(0, -18, 0)))))
