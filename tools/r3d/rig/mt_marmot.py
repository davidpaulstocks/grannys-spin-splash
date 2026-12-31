"""Whistle, the carrier: the marmot who keeps the look-out, a fat sack of a body on two paws, buck teeth, and a tin whistle on a string that he never stops
blowing. Run: blender -b --python mt_marmot.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

FUR_, FUR_DK, FUR_LT, BELLY_ = '#c98a4e~fur', '#8a5636~fur', '#e8b578~fur', '#fbe3b8~fur'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 124, 6), (128, 70, 14), 'body'),
    'arm_l': ((84, 146, 14), (62, 176, 32), 'body'),
    'arm_r': ((172, 146, 14), (194, 176, 32), 'body'),
    'leg_l': ((106, 212, 2), (100, 236, 12), 'body'),
    'leg_r': ((150, 212, 2), (156, 236, 12), 'body'),
    'tail': ((128, 206, -36), (128, 176, -76), 'body'),
}


def build():
    m = BossModel('mt_marmot')
    m.part('body')
    trunk = m.egg((128, 172, -2), (54, 52, 46), FUR_, 11, 7)
    m.ball((128, 180, 12), (39, 42, 38), BELLY_, 9, 6)
    m.tufts(trunk, 22, 16, 18, lambda i, ny: (FUR_DK, FUR_, FUR_LT)[i % 3], lambda x, y, z: z > 0.35 or y < -0.5, 0.4)
    scrap(m, 128, 130, 4, 38, 42, 0.95, -0.5)
    m.part('top')
    skull = m.egg((128, 86, 8), (47, 42, 40), FUR_, 11, 7)
    m.tufts(skull, 14, 15, 18, lambda i, ny: FUR_DK if i % 2 else FUR_, lambda x, y, z: z > 0.1 or y > 0.5, 0.45, (0, -0.4, -1))
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(38), 52, -2), (12, 12, 7), FUR_DK, 7, 4)
        m.ball((X(38), 53, 4), (7, 7, 4), '#f0a79a', 6, 3)
        m.ball((X(20), 104, 36), (21, 17, 17), BELLY_, 8, 5)  # cheeks full of somebody's lunch
        for d in (-1, 1):  # whiskers
            m.tube([(X(34), 102 + d * 3, 46, 1.4), (X(62), 100 + d * 9, 42, 0.8)], DARK, 3)
    m.ball((128, 88, 52), (11, 8, 8), DARK, 7, 4)
    eyes(m, 128, 68, 36, 20, 15, tilt=26)
    m.box((128, 118, 48), (24, 20, 6), WHITE, 1.5)
    m.strip((128, 110, 51.5), (128, 127, 51.5), 1.8, '#c7b59a', 0.8)
    m.ball((128, 109, 47), (15, 5, 6), DARK, 7, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limbs(m, (X(42), 146, 10), (X(62), 160, 24), (X(58), 180, 40), 11, FUR_, FUR_DK, 1.25)
        if s > 0:  # a tin whistle held up like a trumpet
            m.side_lathe(178, [(X(44), 0), (X(44), 6), (X(76), 7), (X(80), 10), (X(82), 0)], lambda i, j: ('#a9b6d2~wet', '#d5def0~wet')[j % 2], 7, 54)
            m.ball((X(56), 170, 56), (9, 8, 8), '#6b789e~wet', 6, 4)
        m.part(f'leg_{n}')
        paw(m, X(27), 238, 6, 1.25, FUR_DK, FUR_LT)
        m.ball((X(24), 214, 2), (18, 16, 18), FUR_, 7, 4)
    m.part('tail')
    m.tube(spline([(128, 208, -34, 12), (128, 206, -58, 17), (128, 180, -76, 17), (128, 152, -78, 8), (128, 140, -76, 2)], 3), lambda i, j: FUR_DK if i > 5 else FUR_, 7)
    return m


def look(p, busy):
    k = (1.0, 0.7, 0.8)[busy]
    return dict(top=(0, bend(p, 12 * k, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=5, lean=5, tail=22, own=look))
