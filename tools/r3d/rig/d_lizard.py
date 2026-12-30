"""Lounge Lizard: a green lizard in a white flared suit, a gold medallion and slicked-back crest, off with your gold. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

SKIN, SKIN_DK, SKIN_LT, SUIT, SUIT_DK, SHIRT = '#58c44f', '#2f8a45', '#b8ea7a', '#f7f4ff', '#c9c6e6', '#b0359a'
BONES = {
    'body': ((128, 186, 0), (128, 130, 0), None),
    'head': ((128, 118, 4), (128, 70, 20), 'body'),
    'jaw': ((128, 92, 20), (128, 104, 60), 'head'),
    'arm_l': ((94, 134, 0), (66, 180, 14), 'body'),
    'arm_r': ((162, 134, 0), (190, 180, 14), 'body'),
    'leg_l': ((112, 186, 0), (106, 240, 8), 'body'),
    'leg_r': ((144, 186, 0), (150, 240, 8), 'body'),
    'tail': ((128, 182, -22), (170, 226, -50), 'body'),
}


def build():
    m = RigModel('d_lizard')
    m.part('body')
    m.lathe(128, [(118, 14), (126, 32), (142, 36), (164, 30), (186, 33), (194, 28)], SUIT, 12, 0, 0.78)
    # An open shirt with a chest of pale scales and the medallion on it.
    m.plate([(106, 122, 25), (150, 122, 25), (128, 168, 27)], 5, SHIRT, 0)
    m.plate([(114, 121, 28), (142, 121, 28), (128, 152, 29.5)], 4, SKIN_LT, 0)
    m.tube([(110, 120, 27, 2), (118, 138, 32, 2), (128, 146, 33, 2), (138, 138, 32, 2), (146, 120, 27, 2)], GOLD, 4)
    m.ball((128, 153, 33), (9, 9, 4), GOLD, 9, 3)
    for s in (-1, 1):  # wide collar points
        X = lambda d: 128 + s * d
        m.plate([(X(7), 116, 24), (X(26), 112, 16), (X(42), 132, 16), (X(23), 134, 27)], 5, SHIRT, 0)
    m.box((128, 184, 25), (20, 12, 6), GOLD, 0)
    m.part('head')
    skull = m.egg((128, 80, 6), (35, 31, 32), SKIN, 12, 7)
    m.ball((128, 90, 34), (24, 14, 30), SKIN, 10, 5)
    for s in (-1, 1):
        m.ball((128 + s * 9, 84, 60), (2.6, 2.2, 2.2), SKIN_DK, 5, 3)
        m.tube([(128 + s * 10, 98, 54, 2.6), (128 + s * 10, 106, 55, 0.8)], CREAM, 4)
        # Eyes high on the head, as a lizard's are.
        m.ball((128 + s * 21, 62, 20), (15, 14, 13), SKIN_DK, 8, 4)
        m.ball((128 + s * 21, 63, 27), (12, 12, 8), '#ffe04a', 8, 4)
        m.ball((128 + s * 19, 64, 34), (3, 8, 2.6), INK, 5, 3)
        m.box((128 + s * 22, 51, 30), (34, 10, 10), INK, 0, (0, 0, -s * 24))
    for k in range(5):  # the crest, slicked back
        m.tube([(128, 54 - k * 1, 12 - k * 9, 8), (128, 36 + k * 3, 0 - k * 12, 5), (128, 28 + k * 7, -14 - k * 11, 1.5)], PINK if k % 2 else VIOLET, 5, 1.0)
    m.part('jaw')
    m.ball((128, 102, 32), (21, 7, 26), SKIN_LT, 9, 4)
    m.ball((128, 98, 38), (15, 4, 18), '#e0567a', 7, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 32, 134, 0, 12), (128 + s * 50, 158, 6, 11), (128 + s * 58, 176, 12, 14)], SUIT, 7)
        fist(m, 128 + s * 61, 187, 15, 10, SKIN)
        for k in (-1, 0, 1):
            m.tube([(128 + s * 61 + k * 6, 192, 18, 3.6), (128 + s * 62 + k * 9, 202, 20, 2.4)], SKIN, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 17
        # Flares.
        m.lathe(x, [(184, 15), (206, 12), (220, 15), (238, 26), (240, 25)], lambda i, j: SUIT if i < 3 else SUIT_DK, 9, 3, 0.95)
        m.ball((x + s * 2, 239, 22), (11, 7, 18), SHIRT, 7, 3)
    m.part('tail')
    pts = [(128, 184, -20, 15), (148, 206, -38, 12), (178, 220, -46, 9), (206, 212, -44, 6), (220, 194, -40, 2.4)]
    m.tube(spline(pts, 8), lambda i, j: SKIN_DK if i % 2 else SKIN, 7)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        return dict(jaw=(26 * abs(v), 0, 0), tail=(0, -40 * v, 30 * v))
    n = 2 if kind == 'dizzy' else 1
    out = dict(jaw=(5 + sw(v, 5, .2), 0, 0), tail=(0, sw(v, 18 * n, .2), sw(v, 26, .1)))
    if kind == 'idle':  # the point at the ceiling
        out['arm_r'] = (0, -75 - 55 * max(0.0, sw(v)), 0)
    return out


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'walk', extra, up=2.5, beat=1.2))
