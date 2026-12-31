"""Bosun Blubber, the bruiser: a walrus, mostly moustache, who takes two hits because he does not notice the first. Run: blender -b --python an_walrus.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

HIDE, HIDE_DK, HIDE_LT, PAD, TUSK = '#c0705a~wet', '#8a4448~wet', '#e59c7c~wet', '#ffdcb8', '#fffbe6'
BONES = {
    'body': ((128, 212, -6), (128, 150, 0), None),
    'top': ((128, 116, 12), (128, 58, 18), 'body'),
    'jaw': ((128, 122, 52), (128, 160, 64), 'top'),
    'arm_l': ((70, 156, 14), (34, 196, 34), 'body'),
    'arm_r': ((186, 156, 14), (222, 196, 34), 'body'),
    'tail': ((128, 214, -48), (128, 226, -84), 'body'),
    **legs(38, 214),
}


def build():
    m = BossModel('an_walrus')
    m.part('body')
    m.egg((128, 172, -4), (76, 62, 58), HIDE, 13, 8)
    belly = m.egg((128, 184, 14), (56, 47, 48), HIDE_LT, 11, 6)
    for k in range(3):
        y, w = 176 + k * 14, 40 - 5 * k
        m.lie(belly, [(128 + w * u, y + 7 * (1 - u * u), 1.6) for u in (-1, -.5, 0, .5, 1)], HIDE, 2, 4)
    m.part('top')
    head = m.egg((128, 96, 14), (54, 44, 46), HIDE, 14, 8)
    for y in (66, 74):
        m.lie(head, [(128 + 24 * u, y + 3 * u * u, 1.6) for u in (-1, 0, 1)], HIDE_DK, 1.8, 4)
    eyes(m, 128, 88, 54, 26, 16, tilt=24)
    for s in (-1, 1):
        m.ball((128 + s * 18, 116, 58), (24, 18, 18), PAD, 9, 5)  # the moustache pad and its bristles
        for k, (x, y) in enumerate(((26, 108), (20, 117), (32, 119))):
            m.tube([(128 + s * x, y, 74 - x * .1, 1.7), (128 + s * (x + 14), y + 12, 80 - x * .2, 1.1)], HIDE_DK, 3)
    m.ball((128, 101, 74), (12, 8, 8), '#5a2a3a~wet', 8, 4)
    for s in (-1, 1):
        m.tube(spline([(128 + s * 19, 126, 60, 9), (128 + s * 23, 152, 66, 8), (128 + s * 20, 180, 62, 2.4)], 3), TUSK, 7)
    m.part('jaw')
    m.ball((128, 132, 48), (22, 12, 16), HIDE_DK, 9, 5)
    m.ball((128, 131, 58), (14, 7, 8), MAW_, 8, 4)
    m.part('top')
    cap(m, 128, 58, 6, 1.26, -5)
    m.part('body')
    scarf(m, 128, 138, 4, 54, 1.0, 0.86, False)
    m.part('tail')
    for s in (-1, 1):
        m.tube([(128 + s * 6, 214, -44, 17), (128 + s * 22, 224, -72, 14), (128 + s * 34, 228, -88, 4)], HIDE_DK, 7, 0.5)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        flipper(m, s, [(56, 156, 12, 20), (80, 172, 26, 21), (96, 194, 38, 20), (98, 212, 46, 9)], HIDE, HIDE_DK, 0.62, 9)
        m.part(f'leg_{n}')
        m.ball((128 + s * 40, 228, 16), (29, 13, 31), HIDE_DK, 9, 5)
        for d in (-1, 0, 1):
            m.ball((128 + s * 42 + d * 13, 232, 44 - abs(d) * 4), (6, 5, 6), PAD, 5, 3)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=4, stride=26, arms=26, tail=14, over_the_top=0.6, own=lambda p, busy: dict(jaw=(5 + bend(2 * p, 6), 0, 0))))
