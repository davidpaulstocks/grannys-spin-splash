"""Strutter: a vain peacock whose tail is a rack of stage lamps. He struts, and fans it when he is cross. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

TEAL, TEAL_DK, TEAL_LT = '#17a7b8', '#0d6f8e', '#63dcd2'
BONES = {
    'body': ((128, 186, 0), (128, 150, 0), None),
    'fan_l': ((124, 176, -26), (50, 90, -34), 'body'),
    'fan_m': ((128, 176, -28), (128, 40, -36), 'body'),
    'fan_r': ((132, 176, -26), (206, 90, -34), 'body'),
    'neck': ((128, 148, 12), (128, 110, 16), 'body'),
    'head': ((128, 100, 16), (128, 70, 24), 'neck'),
    'arm_l': ((98, 150, 4), (74, 190, 8), 'body'),
    'arm_r': ((158, 150, 4), (182, 190, 8), 'body'),
    'leg_l': ((114, 196, 2), (112, 240, 8), 'body'),
    'leg_r': ((142, 196, 2), (144, 240, 8), 'body'),
}
LAMPS = (PINK, AMBER, LIME, CYAN, VIOLET)


def feather(m, deg, long, lamp, z):
    a = math.radians(deg)
    d = (math.sin(a), -math.cos(a))
    at = lambda t, off=0.0: (128 + d[0] * t - d[1] * off, 176 + d[1] * t + d[0] * off)
    m.tube([(*at(16), z + 6, 5), (*at(long * .6), z, 8), (*at(long * .84), z, 12)], TEAL_DK if lamp % 2 else TEAL, 5, 0.4)
    x, y = at(long)
    m.ball((x, y, z), (18, 18, 6), TEAL_LT if lamp % 2 else TEAL, 9, 3)
    m.ball((x, y, z + 5), (12.5, 12.5, 6), LAMPS[lamp % 5], 8, 4)
    m.ball((x - 4, y - 4, z + 10), (3.4, 3.4, 2), WHITE, 4, 3)


def build():
    m = RigModel('d_peacock')
    k = 0
    for n, rows in (('fan_l', ((-76, 104), (-56, 122), (-35, 132))), ('fan_m', ((-12, 142), (12, 142))), ('fan_r', ((35, 132), (56, 122), (76, 104)))):
        m.part(n)
        for deg, long in rows:
            feather(m, deg, long, k, -34 - (k % 2) * 4)
            k += 1
    m.part('body')
    m.egg((128, 166, 0), (36, 36, 34), TEAL, 12, 7)
    m.ball((128, 172, 16), (25, 25, 21), TEAL_LT, 9, 5)
    m.part('neck')
    m.tube([(128, 158, 8, 24), (128, 132, 14, 17), (128, 108, 16, 15)], TEAL, 9)
    bowtie(m, 128, 138, 32, 0.85)
    m.part('head')
    head = m.egg((128, 86, 18), (29, 27, 26), TEAL, 12, 6)
    # Star-shaped shades pushed up on a V brow, and cross eyes under them.
    cross_eyes(m, (128, 86, 40), 14, 11.5, 26, INK, '#fff0b0')
    m.tube([(128, 96, 40, 9), (128, 99, 54, 6), (128, 104, 62, 2)], AMBER, 6)
    for s, h in ((-1, 34), (0, 24), (1, 34)):
        m.tube([(128 + s * 5, 62, 14, 2.4), (128 + s * 15, h + 8, 12, 2)], TEAL_DK, 4)
        m.ball((128 + s * 16, h, 12), (6.5, 6.5, 6.5), LAMPS[s + 1], 6, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 30, 150, 4, 13), (128 + s * 44, 172, 6, 15), (128 + s * 50, 194, 8, 6)], TEAL_DK, 7, 0.55)
        m.tube([(128 + s * 40, 158, 9, 6), (128 + s * 52, 180, 12, 6), (128 + s * 60, 196, 12, 2.4)], VIOLET, 4, 0.5)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 14
        m.tube([(x, 196, 2, 5), (x + s, 228, 4, 4.4)], AMBER, 5)
        shoe(m, x + s * 1, 233, 4, s, PINK)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat'):
        return dict(fan_l=(-10 * v, -50 * v, 0), fan_r=(-10 * v, 50 * v, 0), fan_m=(-24 * v, 0, 0), neck=(-20 * v, 0, 0))
    if kind == 'attack':  # folds the fan, then throws it wide
        return dict(fan_l=(14 * v, 34 if v < 0 else -8 * v, 0), fan_r=(14 * v, -34 if v < 0 else 8 * v, 0), fan_m=(10 * v, 0, 0), neck=(16 * v, 0, 0))
    peck = abs(sw(v, 1, .1))
    fold = 8 + sw(v, 8)
    return dict(fan_l=(sw(v, 4), fold, 0), fan_r=(sw(v, 4, .3), -fold, 0), fan_m=(sw(v, 5, .2), sw(v, 5), 0), neck=(16 * peck - 4, sw(v, 5), 0), head=(-14 * peck, 0, 0))


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'walk', extra, up=2.5, beat=.8))
