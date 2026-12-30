"""Strobe Moth: a fat furry moth with a light bulb for a tail and wings in club colours, drawn to every lamp in the room. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

FUR, FUR_DK = '#fbe7c8~fur', '#d9b98c~fur'
BONES = {
    'body': ((128, 150, 0), (128, 110, 0), None),
    'head': ((128, 108, 6), (128, 70, 10), 'body'),
    'bulb': ((128, 170, -4), (128, 230, -14), 'body'),
    'wing_l': ((104, 128, -12), (24, 90, -20), 'body'),
    'wing_r': ((152, 128, -12), (232, 90, -20), 'body'),
    'arm_l': ((102, 150, 10), (84, 184, 20), 'body'),
    'arm_r': ((154, 150, 10), (172, 184, 20), 'body'),
}


def wing(m, s):
    X = lambda d: 128 + s * d
    m.plate([(X(18), 122, -12), (X(44), 74, -16), (X(82), 50, -20), (X(106), 66, -22), (X(100), 104, -20), (X(66), 132, -16), (X(22), 138, -12)], 6, VIOLET, 0)
    m.plate([(X(20), 136, -14), (X(66), 134, -18), (X(84), 156, -20), (X(72), 186, -20), (X(46), 180, -18), (X(22), 156, -14)], 6, PINK, 0)
    for x, y, r, c in ((80, 78, 15, CYAN), (62, 158, 11, AMBER)):
        m.ball((X(x), y, -17), (r, r, 4), c, 9, 3)
        m.ball((X(x), y, -13.6), (r * .5, r * .5, 3), DARK, 6, 3)
    m.tube([(X(20), 124, -12, 4), (X(44), 78, -14, 4), (X(82), 52, -18, 4), (X(106), 66, -20, 3)], VIOLET_DK, 4)


def build():
    m = RigModel('d_moth')
    m.part('body')
    chest = m.egg((128, 144, 0), (31, 34, 28), FUR, 11, 6)
    m.tufts(chest, 26, 17, 13, lambda i, ny: FUR_DK if i % 3 == 0 else FUR, lambda x, y, z: y > 0.8)
    m.part('bulb')
    m.lathe(128, [(168, 13), (180, 14), (184, 12)], CHROME_DK, 10, -4, 1)
    m.lathe(128, [(182, 12), (194, 21), (208, 24), (222, 18), (230, 0)], '#fff27a~wet', 11, -4, 1)
    m.tube([(120, 188, 8, 1.8), (123, 206, 17, 1.8), (128, 198, 19, 1.8), (133, 206, 17, 1.8), (136, 188, 8, 1.8)], AMBER, 4)
    m.part('head')
    head = m.egg((128, 92, 10), (34, 28, 28), FUR, 12, 6)
    cross_eyes(m, (*head.front(128, 90)[:2], 34), 16, 14.5, 24, INK, '#ffdf5a')
    grin(m, 128, 110, 35, 12, 5, 4)
    for s in (-1, 1):  # feathered feelers
        X = lambda d: 128 + s * d
        m.tube([(X(10), 68, 10, 3), (X(22), 42, 12, 2.6), (X(42), 28, 12, 2)], VIOLET_DK, 4)
        for k, (x, y) in enumerate(((17, 52), (24, 40), (33, 33))):
            m.tube([(X(x), y, 12, 2.2), (X(x + 9), y + 11 - k, 12, 1.2)], VIOLET_DK, 3)
    bowtie(m, 128, 126, 30, 0.75)
    for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
        m.part(n)
        wing(m, s)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 26, 150, 10, 5), (128 + s * 40, 168, 18, 4.4), (128 + s * 44, 182, 22, 4)], VIOLET_DK, 5)
        fist(m, 128 + s * 45, 187, 23, 7.5, PINK)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        return dict(wing_l=(0, 60 * v, 0), wing_r=(0, -60 * v, 0), bulb=(-40 * v, 0, 0))
    a = sw(v * (1 if kind == 'fly' else 2), 46 if kind == 'fly' else 26)
    return dict(wing_l=(0, 8 + a, a * .3), wing_r=(0, -8 - a, -a * .3), bulb=(-16 + sw(v, 12, .3), sw(v, 6), 0))


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'fly', extra, fly=True, beat=.6))
