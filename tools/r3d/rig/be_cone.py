"""Brain Freeze, more fodder: an ice cream that hops on the tip of its cone, icicles for teeth and a wafer for a club. Run: blender -b --python be_cone.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

WAF, WAF_DK, WAF_LT = '#e8a855', '#b9722f', '#f6c67a'
BERRY, MINT, VAN, CHOC = '#ff7fae~wet', '#7fe0c0~wet', '#fff0c8~wet', '#5b3226'
BONES = {
    'body': ((128, 238, 0), (128, 150, 0), None),
    'top': ((128, 122, 4), (128, 40, 10), 'body'),
    'arm_l': ((94, 150, 12), (50, 156, 26), 'body'),
    'arm_r': ((162, 150, 12), (206, 150, 30), 'body'),
}


def scoop(m, at, r, colour, segs=10, rows=6):
    m.ball(at, r, colour, segs, rows)
    for j in range(7):  # its ruffled foot
        a = TAU * j / 7
        m.ball((at[0] + math.sin(a) * r * 0.86, at[1] + r * 0.62, at[2] + math.cos(a) * r * 0.86), (r * 0.34, r * 0.26, r * 0.3), colour, 5, 3)


def build():
    m = BossModel('be_cone')
    m.part('body')
    m.lathe(128, [(126, 0), (128, 50), (134, 54), (146, 53), (149, 46), (178, 32), (208, 18), (240, 3), (243, 0)],
            lambda i, j: WAF_LT if i in (1, 2) else (WAF if (i + j) % 2 else WAF_DK), 12)
    for k in range(6):  # the waffle's ridges winding round
        a0 = TAU * k / 6
        m.tube([(128 + math.sin(a0 + t * 1.5) * (47 - 41 * t), 150 + 84 * t, math.cos(a0 + t * 1.5) * (47 - 41 * t), 2.4) for t in (0, .33, .66, 1)], WAF_LT, 3)
    scoop(m, (90, 116, -8), 34, MINT)
    scoop(m, (166, 116, -8), 34, VAN)
    for x, z in ((104, 44), (150, 47)):
        m.tube([(x, 128, z, 8), (x, 146, z + 5, 7.5), (x, 156, z + 2, 5)], MINT if x < 128 else VAN, 6)
    m.part('top')
    on = m.egg((128, 80, 10), (52, 50, 50), BERRY, 13, 8)
    for j in range(10):
        a = TAU * j / 10
        m.ball((128 + math.sin(a) * 44, 114, 10 + math.cos(a) * 42), (15, 11, 13), BERRY, 5, 3)
    eyes(m, 128, 72, 52, 20, 16, tilt=24)
    grin(m, on, 128, 103, 26, 14, 0, 1.4)
    for k in range(5):
        x = 128 + (k - 2) * 9.6
        fang(m, x, 99 - abs(k - 2) * 2.6, 61 - abs(k - 2) * 1.6, 9, 12 if k % 2 else 17, '#d9f6ff')
    # Chocolate sauce running down from the crown, a cherry on it, hundreds and thousands.
    m.lathe(128, [(27, 0), (28, 18), (36, 33), (44, 38), (47, 30)], CHOC, 11, 10)
    for x, l in ((92, 22), (112, 10), (146, 12), (164, 26)):
        p = on.front(x, 50, 0)
        m.tube([(x, 44, p[2] - 6, 7), (x, 50 + l * 0.6, on.front(x, 50 + l * .6)[2], 6), (x, 50 + l, on.front(x, 50 + l)[2], 5.6)], CHOC, 5)
    m.ball((128, 20, 10), (12, 11, 12), '#e3324a~wet', 8, 5)
    m.tube([(130, 12, 10, 1.8), (136, 0, 6, 1.8)], '#5c8a3a', 4)
    for x, y, c, t in ((104, 38, SUN, 30), (122, 33, '#5ad0f0', -40), (140, 36, CREAM, 70), (154, 42, SUN, -20)):
        m.box((x, y, on.front(x, y + 6, 2)[2] - 1), (9, 3.4, 4), c, 0, (0, 0, t))
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        paw(m, (128 + s * 38, 150, 14), (128 + s * 62, 166, 22), (128 + s * 82, 148, 32), 6.4, CHOC, MINT if s < 0 else VAN)
        if s > 0:  # the wafer
            m.tube([(210, 160, 34, 9), (222, 100, 36, 9.4), (232, 56, 38, 9.4)], lambda i, j: WAF if j % 2 else WAF_DK, 6)
            m.tube([(226, 82, 37, 11), (232, 54, 38, 11)], CHOC, 6)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=8, lean=5, own=lambda p, b: dict(top=(0, bend(p, 5), 0))))
