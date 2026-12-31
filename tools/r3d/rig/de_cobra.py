"""Basket Case, the gang's one shooter: a cobra who takes his basket with him, the lid still on his head. Run: blender -b --python de_cobra.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

SNAKE, SNAKE_D, BELLY, HOOD = '#8a5bd6~wet', '#5f3aa6~wet', '#ffe38a~wet', '#ff7fb0~wet'
WICK, WICK_D, WICK_L = '#c9803e~wood', '#8f5228~wood', '#f0b066~wood'
BONES = {
    'body': ((128, 236, 0), (128, 200, 0), None),
    'neck': ((128, 184, 0), (128, 140, 10), 'body'),
    'top': ((128, 104, 14), (128, 60, 30), 'neck'),
    'jaw': ((128, 88, 26), (128, 94, 70), 'top'),
    'tongue': ((128, 90, 60), (128, 94, 110), 'jaw'),
    'lid': ((128, 48, 14), (128, 24, 10), 'top'),
    'tie': ((128, 158, 30), (128, 190, 36), 'neck'),
    'tail': ((176, 186, -10), (206, 140, -16), 'body'),
}


def build():
    m = RigModel('de_cobra')
    m.part('body')
    # A round-bellied basket, woven row over row, open at the top.
    rows = [(184, 40), (182, 50), (188, 54)] + [(192 + k * 8, 56 + 7 * math.sin((k + 0.6) / 6.4 * math.pi) + (1.6 if k % 2 else -1)) for k in range(6)] + [(240, 46), (246, 44), (246, 0)]
    m.lathe(128, [(196, 0), (196, 38)], '#3a2130', 12)
    m.lathe(128, rows, lambda i, j: WICK_L if i in (1, 2) else (WICK if (i + j) % 2 else WICK_D), 16)
    m.lathe(128, [(212, 60), (212, 64.5), (219, 64.5), (219, 60)], TURQ, 16)
    for s in (-1, 1):  # handles
        m.tube([(128 + s * 56, 190, 0, 4), (128 + s * 74, 188, 0, 4.4), (128 + s * 78, 206, 0, 4.4), (128 + s * 62, 212, 0, 4)], WICK_L, 5)
    m.part('neck')
    m.tube(spline([(128, 206, -4, 22), (128, 184, -10, 21), (128, 160, -2, 20), (128, 132, 6, 20), (128, 108, 10, 20)], 7), SNAKE, 10)
    # The spread hood: a broad shield behind his neck, pink inside with an eye on each half.
    out = [(0, 52), (26, 58), (46, 76), (56, 104), (50, 134), (32, 160), (12, 176), (0, 178)]
    rim = [(128 + x, y) for x, y in out] + [(128 - x, y) for x, y in out[-2:0:-1]]
    m.rings([[(128, 116, -14)], [(x, y, -10 + abs(x - 128) * 0.2) for x, y in rim], [(128 + (x - 128) * 0.99, y, 0 + abs(x - 128) * 0.24) for x, y in rim], [(128 + (x - 128) * 0.8, 114 + (y - 114) * 0.82, 5 + abs(x - 128) * 0.18) for x, y in rim], [(128, 114, 5)]],
            lambda i, j: (SNAKE_D, SNAKE_D, SNAKE, HOOD)[i])
    for k in range(5):  # belly plates down the front
        y = 116 + k * 15
        m.ball((128, y, 14 - abs(k - 2) * 1.5), (17 - k * 0.6, 8.6, 13), BELLY, 8, 3)
    for s in (-1, 1):
        m.ball((128 + s * 38, 122, 14), (8, 11, 3), SNAKE_D, 8, 3)
        m.ball((128 + s * 38, 122, 16), (4, 6, 3), SUN_L, 6, 3)
    m.part('tie')
    collar(m, 128, 158, 2, 24, 0.9, 1.0, 6)
    m.part('top')
    m.ball((128, 74, 22), (34, 26, 32), SNAKE, 12, 7)
    m.ball((128, 78, 46), (25, 14, 24), SNAKE, 10, 6)
    m.ball((128, 86, 48), (22, 6, 20), DARK, 9, 3)
    for s in (-1, 1):
        fang(m, 128 + s * 12, 86, 62, 8, 20)
        m.ball((128 + s * 8, 74, 67), (2.6, 2, 2), SNAKE_D, 5, 3)
    eyes(m, 128, 60, 40, 19, 15, look=(0, 2), tilt=26, white='#fff3b0')
    m.part('jaw')
    m.tube([(128, 92, 24, 18), (128, 98, 48, 19), (128, 96, 64, 12)], BELLY, 8, 0.45)
    m.part('tongue')
    m.tube([(128, 91, 50, 5), (128, 93, 78, 4.4), (128, 98, 92, 4)], CORAL, 5, 0.5)
    for s in (-1, 1):
        m.tube([(128, 98, 90, 3.6), (128 + s * 11, 106, 102, 1.4)], CORAL, 4, 0.6)
    m.part('lid')
    # The lid, worn like a cap, set well back off his eyes.
    m.lathe(128, [(14, 0), (16, 7), (24, 9), (27, 20), (32, 36), (38, 47), (44, 48), (47, 44), (47, 0)], lambda i, j: WICK_L if i in (0, 1, 5) else (WICK if (i + j) % 2 else WICK_D), 14, -4, 0.92)
    m.part('tail')
    m.tube(spline([(162, 200, -8, 9), (178, 178, -14, 9), (200, 166, -16, 8), (208, 140, -16, 6.4), (198, 122, -14, 1.6)], 6), lambda i, j: SNAKE if i % 2 else BELLY, 7)
    return m


def charm(p, busy):
    """He sways to a pipe nobody is playing."""
    k = (1, 0.6, 1.2)[busy]
    return dict(neck=(bend(2 * p, 4 * k), bend(p, 14 * k), bend(p, 6 * k, .1)), top=(0, -bend(p, 14 * k, -.05), 0), tongue=(bend(3 * p, 14), 0, 0, 0, bend(2 * p, 5), 0), jaw=(4 + bend(2 * p, 5), 0, 0), lid=(0, bend(p, 8, -.2), 0, 0, 0, abs(bend(2 * p, 1.4))))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=5, lean=3, tail=10, own=charm, over_the_top=0.6, throw=(
        dict(neck=(-34, 0, 0), top=(-4, 0, 0), jaw=(8, 0, 0), lid=(-10, 0, 0, 0, 0, 2), tail=(0, 24, 0), tongue=(0, 0, 0, 0, 14, 0)),
        dict(neck=(30, 0, 0, 0, -3, 0), top=(-26, 0, 0), jaw=(44, 0, 0), lid=(-20, 0, 0, 0, 2, 7), tail=(0, -20, 0)))))
