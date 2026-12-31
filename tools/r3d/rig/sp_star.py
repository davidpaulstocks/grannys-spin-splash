"""Twinkle Toes, the fodder: a shooting star that missed, stamping about on two of its points in moon boots, furious. Run: blender -b --python sp_star.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

GOLD_, GOLD_DK, GOLD_LT = '#ffd23c~gold', '#f09a2a~gold', '#fff0a0~gold'
BONES = {
    'body': ((128, 210, 0), (128, 150, 0), None),
    'top': ((128, 78, 0), (128, 30, 0), 'body'),
    'arm_l': ((74, 104, 4), (26, 88, 10), 'body'),
    'arm_r': ((182, 104, 4), (230, 88, 10), 'body'),
    'leg_l': ((100, 178, 0), (82, 232, 6), 'body'),
    'leg_r': ((156, 178, 0), (174, 232, 6), 'body'),
}


def point(m, a, b, r, depth, tip=9.0):
    """One soft point of the star, from its root to its tip."""
    m.tube([(*a, r), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r * 0.68), (*b, tip)], lambda i, j: GOLD_LT if j in (0, 1) else (GOLD_ if j < 4 else GOLD_DK), 8, depth)


def build():
    m = BossModel('sp_star')
    m.part('body')
    face = m.egg((128, 124, 0), (60, 58, 38), GOLD_, 14, 8)
    eyes(m, 128, 106, 32, 24, 19, tilt=26)
    grin(m, face, 128, 142, 32, 18, 5, 1.6, 0.1)
    for s in (-1, 1):
        m.ball(face.front(128 + s * 45, 132, 0), (9, 7, 3), '#ff9a5c', 7, 3)
    m.part('top')
    point(m, (128, 84, 0), (128, 14, 0), 33, 0.82)
    m.ball((128, 12, 0), 9.6, GOLD_LT, 7, 5)
    m.tube([(128 + math.sin(a) * 25, 60 + 2 * math.cos(a), math.cos(a) * 21, 6) for a in (TAU * j / 10 for j in range(10))], lambda i, j: VIOLET if j in (0, 1, 4) else VIOLET_DK, 5, 1.0, True)
    medal(m, 128, 62, 27, 12)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        point(m, (X(36), 110, 0), (X(100), 86, 6), 32, 0.82)
        m.ball((X(106), 83, 9), (16, 15, 14), SUIT, 8, 5)
        m.ball((X(98), 72, 14), (6, 8, 6), SUIT, 6, 3)
        m.part(f'leg_{n}')
        point(m, (X(24), 164, 0), (X(48), 220, 4), 32, 0.82, 12)
        moonboot(m, X(50), 240, 4, s, 1.05)
    return m


def twinkle(p, busy):
    k = (0.7, 1.4, 1.3)[busy]
    return dict(top=(bend(2 * p, 6 * k), 0, bend(p, 12 * k, .2)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=4, stride=34, arms=22, own=twinkle))
