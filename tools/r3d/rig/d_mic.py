"""Hiss: a microphone cobra. A chrome mic for a head, a hood of speaker cloth, and a coil of red cable it slides along on; it spits sour notes. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

CABLE, CABLE_DK, HOOD = '#e2404a', '#a8263a', '#6a3fc0'
BONES = {
    'body': ((128, 224, 0), (128, 186, 0), None),
    'neck': ((128, 186, -4), (128, 140, 0), 'body'),
    'head': ((128, 126, 2), (128, 70, 10), 'neck'),
    'jaw': ((128, 106, 14), (128, 122, 40), 'head'),
    'coil': ((128, 226, 0), (128, 200, 0), 'body'),
    'tail': ((176, 226, -10), (226, 214, -14), 'coil'),
}


def build():
    m = RigModel('d_mic')
    stripe = lambda i, j: AMBER if i % 4 == 0 else (CABLE_DK if j in (3, 4) else CABLE)
    m.part('coil')
    # A turn and a half of cable on the floor.
    loop = []
    for k in range(15):
        a = math.radians(-60 + k * 34)
        r = 60 - k * 1.2
        loop.append((128 + math.sin(a) * r, 230 - k * 2.0, math.cos(a) * r * 0.8, 13.5))
    m.tube(loop, stripe, 7)
    m.part('tail')
    m.tube([(170, 232, -14, 11), (198, 230, -6, 9), (220, 218, 4, 7), (230, 200, 8, 5)], stripe, 6)
    m.box((233, 190, 9), (15, 20, 15), DARK, 0, (0, 0, 14))
    m.tube([(236, 180, 9, 4), (239, 168, 9, 4), (241, 158, 9, 2)], GOLD, 5)
    m.part('body')
    m.tube([(118, 226, 8, 17), (128, 206, -4, 17), (130, 186, -6, 16)], stripe, 9)
    m.part('neck')
    m.tube([(130, 190, -6, 16), (126, 164, -4, 16), (128, 140, 0, 17), (128, 124, 2, 17)], stripe, 9)
    # The hood, flared like a cobra's, its speaker cones for the pattern.
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.plate([(X(6), 116, 2), (X(34), 108, -2), (X(54), 128, -4), (X(50), 156, -4), (X(28), 176, -2), (X(8), 180, 2)], 8, HOOD, 0)
        m.ball((X(33), 140, 0), (14, 17, 4.5), CHROME_DK, 10, 4)
        m.ball((X(33), 140, 3.5), (9, 11, 3.5), DARK, 8, 3)
        m.ball((X(33), 140, 6), (4, 5, 2.5), PINK, 6, 3)
    bowtie(m, 128, 146, 19, 0.75)
    m.part('head')
    grille = lambda i, j: CHROME if (i + j) % 2 else '#b3bdd6'
    m.ball((128, 78, 8), (44, 42, 42), grille, 16, 10)
    m.lathe(128, [(100, 34), (106, 38), (116, 34), (128, 24)], GOLD, 12, 6, 0.95)
    cross_eyes(m, (128, 72, 48), 18, 14, 24, INK, '#fdf06a')
    m.ball((128, 98, 38), (19, 9, 13), '#4a1420', 9, 4)
    for s in (-1, 1):
        m.tube([(128 + s * 11, 94, 49, 3.6), (128 + s * 11, 108, 51, 1)], CREAM, 4)
    m.part('jaw')
    m.ball((128, 108, 32), (20, 6, 18), CHROME_DK, 9, 4)
    m.tube([(128, 103, 46, 2.4), (128, 105, 60, 2), (124, 107, 68, 1.2)], PINK, 4)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat'):
        return dict(neck=(-26 * v, 18 * v, 0), jaw=(30 * abs(v), 0, 0), tail=(0, -40 * v, 0), coil=(24 * v, 0, 10 * v))
    if kind == 'attack':
        # Rears back like a snake, then strikes.
        return dict(neck=(30 * v if v < 0 else 34 * v, 0, 0), jaw=(8 if v < 0 else 34 * v, 0, 0), tail=(0, 24 * v, 0), body=(-14 * v, 0, 0))
    n = 2 if kind == 'dizzy' else 1
    if kind == 'walk':
        return dict(neck=(sw(v, 5, .2), sw(v, -16), 0), jaw=(6, 0, 0), coil=(0, 0, sw(v, 26, .1)), tail=(0, sw(v, 26, .3), 0))
    return dict(neck=(sw(v, 4, .3), sw(v, -13 * n), 0), jaw=(5 + sw(v, 5), 0, 0), coil=(0, 0, sw(v, 7)), tail=(0, sw(v, 18, .3), 0))


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'walk', extra, up=0.8))
