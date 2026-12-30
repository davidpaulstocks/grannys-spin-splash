"""Lava Lout: a lava lamp with a temper. A glass of slow orange blobs between two gold cones, stamping about on two small shoes. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

BONES = {
    'body': ((128, 200, 0), (128, 120, 0), None),
    'cap': ((128, 62, 0), (128, 20, 0), 'body'),
    'blob_a': ((112, 150, 0), (112, 110, 0), 'body'),
    'blob_b': ((146, 100, 0), (146, 80, 0), 'body'),
    'arm_l': ((86, 150, 0), (54, 184, 12), 'body'),
    'arm_r': ((170, 150, 0), (202, 184, 12), 'body'),
    'leg_l': ((108, 214, 0), (106, 240, 10), 'body'),
    'leg_r': ((148, 214, 0), (150, 240, 10), 'body'),
}


def build():
    m = RigModel('d_lava')
    m.part('body')
    # The glass, the lava lying in its foot, and the gold cone under it.
    m.lathe(128, [(58, 24), (84, 33), (120, 43), (156, 48), (178, 45)], '#ff7ec0~wet', 14, 0, 0.9)
    m.lathe(128, [(158, 49.4), (170, 49.6), (179, 46.4)], '#ff9b2f~wet', 14, 0, 0.92)
    m.lathe(128, [(176, 48), (184, 50), (206, 34), (220, 42), (222, 40)], GOLD, 14, 0, 0.92)
    ring(m, 206, 35, 3.4, GOLD_DK, 0.92, 12)
    cross_eyes(m, (128, 116, 40), 17, 13.5)
    grin(m, 128, 146, 42, 24, 10, 6)
    bowtie(m, 128, 182, 48, 0.8)
    m.part('cap')
    m.lathe(128, [(14, 0), (16, 9), (30, 14), (56, 26), (62, 27)], GOLD, 12, 0, 0.92)
    ring(m, 60, 27, 3, GOLD_DK, 0.92, 10)
    # The blobs stand proud of the glass, so they are seen to rise and sink.
    m.part('blob_a')
    m.ball((92, 146, 26), (11, 15, 10), '#ffb03a~wet', 7, 4)
    m.ball((108, 82, 26), (8, 10, 8), '#ff9b2f~wet', 6, 4)
    m.part('blob_b')
    m.ball((160, 104, 22), (9, 13, 10), '#ff9b2f~wet', 7, 4)
    m.ball((146, 76, 22), (7, 8, 7), '#ffb03a~wet', 6, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 44, 152, 4, 7), (128 + s * 60, 170, 10, 6.4), (128 + s * 72, 184, 14, 6)], GOLD_DK, 6)
        fist(m, 128 + s * 76, 190, 16, 11, CREAM)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 20, 216, 2, 8), (128 + s * 21, 230, 5, 8)], DARK, 6)
        shoe(m, 128 + s * 21, 235, 6, s, PINK)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        k = abs(v)
        return dict(cap=(-20 * v, 14 * v, 0, 0, 0, 9 * max(0.0, v)), blob_a=(0, 0, 0, 0, 0, 7 * k), blob_b=(0, 0, 0, 0, 0, -7 * k))
    n = 2 if kind in ('walk', 'dizzy') else 1
    return dict(cap=(sw(v, 3), sw(v, 5, .2), 0, 0, 0, 0.8 + sw(v, 0.8, .25)), blob_a=(0, 0, 0, sw(v, .6), 0, sw(v, 5 * n)), blob_b=(0, 0, 0, 0, 0, sw(v, 5 * n, .45)))


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'hop', extra, up=3))
