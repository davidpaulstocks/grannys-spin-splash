"""Hank the Anchor, the bruiser: a ton and a half of sulk, his own chain round his fist. Run: blender -b --python sb_anchor.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

IRON, IRON_DK, IRON_LT, RUST = '#64769c', '#43527a', '#93a5c8', '#c26a3e'
BONES = {
    'body': ((128, 214, 0), (128, 130, 0), None),
    'top': ((128, 70, 0), (128, 24, 0), 'body'),
    'arm_l': ((92, 92, 0), (44, 96, 10), 'body'),
    'arm_r': ((164, 92, 0), (212, 96, 10), 'body'),
    'tail': ((212, 104, 18), (214, 170, 20), 'arm_r'),
    'leg_l': ((106, 214, 0), (102, 236, 8), 'body'),
    'leg_r': ((150, 214, 0), (154, 236, 8), 'body'),
}


def link(m, x, y, z, r, flat, colour):
    """One link of chain, seen face on or edge on."""
    m.tube([(x + math.cos(a) * r * (0.62 if flat else 0.1), y + math.sin(a) * r, z + (0 if flat else math.cos(a) * r * 0.62), r * 0.26) for a in (TAU * j / 8 for j in range(8))], colour, 4, 1.0, True)


def build():
    m = BossModel('sb_anchor')
    m.part('body')
    # The shank and crown: one fat block, so a face fits; then the two arms sweeping up to their flukes.
    m.tube(spline([(128, 72, 0, 21), (128, 100, 0, 27), (128, 140, 2, 38), (128, 176, 4, 47), (128, 200, 4, 38)], 3), IRON, 12, 0.72)
    for s in (-1, 1):
        m.tube(spline([(128 + s * 26, 190, 0, 25), (128 + s * 62, 196, 2, 19), (128 + s * 90, 172, 4, 15), (128 + s * 100, 142, 4, 11)], 4), IRON_DK, 9, 0.8)
        tip = [(128 + s * a, y, 14) for a, y in ((104, 112), (124, 152), (104, 146), (78, 150))]
        m.plate(tip[::s], 20, IRON_LT, 3)
        m.ball((128 + s * 42, 186, 22), (9, 6, 4), RUST, 6, 3)
    m.ball((104, 98, 14), (6, 9, 5), RUST, 6, 3)
    eyes(m, 128, 136, 30, 21, 19, tilt=26)
    mouth(m, 128, 176, 36, 32, 17, 5)
    m.part('top')
    link_ = [(128 + math.sin(a) * 21, 44 - math.cos(a) * 21, 0, 8) for a in (TAU * j / 12 for j in range(12))]
    m.tube(link_, IRON_LT, 7, 1.0, True)
    lamp(m, 128, 60, 14, 1.15)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')  # the stock's two halves are his arms
        m.tube([(128 + s * 14, 92, 0, 12), (128 + s * 60, 92, 6, 11), (128 + s * 76, 94, 12, 11)], IRON_LT, 7)
        m.ball((128 + s * 88, 96, 18), (19, 18, 17), DECK, 8, 5)
        m.ball((128 + s * 76, 88, 32), (7, 9, 7), DECK, 6, 3)
        m.tube([(128 + s * 70, 93, 10, 13.5), (128 + s * 77, 94, 13, 13.5)], VEST, 8)
        m.part(f'leg_{n}')
        stand(m, s, 128 + s * 22, 128 + s * 26, 210, IRON_DK, '#e5342f', 11, 1.1, 2)
    m.part('tail')
    for k in range(5):
        link(m, 214 + (k % 2) * 2, 116 + k * 13, 24, 11, k % 2 == 0, STEEL if k % 2 else STEEL_DK)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=8, stride=40, arms=26, tail=24, throw=(
        dict(body=(-16, 0, 20, 0, 2, 2), arm_r=(0, -70, 0), arm_l=(0, 20, 0), tail=(-30, 60, 0)),
        dict(body=(26, 0, -26, 0, -4, -1), arm_r=(50, 40, 0), arm_l=(20, 40, 0), tail=(80, 0, 0)))))
