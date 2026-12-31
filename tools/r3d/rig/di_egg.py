"""Hatch, a fodder hopper: a hatchling that will not come out of its egg, a bow still on the lid. Run: blender -b --python di_egg.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

SHELL, SHELL_IN, PINKS, MINT = '#fbf0d8', '#c9a98a', '#f08fb4', '#7fcba0'
SKIN, SKIN_D, BOW, BOW_D = '#9a86d8', '#7763b8', '#ff6ba8', '#d6437f'
C, R = (128, 156, 0), (70, 74, 62)
BONES = {
    'body': ((128, 226, 0), (128, 150, 0), None),
    'top': ((128, 150, 10), (128, 90, 10), 'body'),
    'cap': ((128, 82, -20), (128, 40, -20), 'top'),
    'tie': ((128, 172, 60), (128, 210, 60), 'body'),
    'arm_l': ((70, 150, 24), (40, 160, 40), 'body'),
    'arm_r': ((186, 150, 24), (216, 160, 40), 'body'),
    'leg_l': ((104, 214, 4), (100, 238, 12), 'body'),
    'leg_r': ((152, 214, 4), (156, 238, 12), 'body'),
}


def build():
    m = RigModel('di_egg')
    m.part('body')
    cracked(m, C, R, 142, 8, SHELL, SHELL_IN, 16)
    low = Egg(C, R)
    spots(m, low, ((84, 178, 11), (170, 196, 12), (176, 160, 7), (98, 204, 8)), PINKS)
    spots(m, low, ((92, 156, 6), (154, 214, 6), (188, 176, 6)), MINT)
    m.part('top')
    m.ball((128, 116, 8), (52, 46, 46), SKIN, 11, 7)
    m.ball((128, 132, 48), (27, 17, 17), SKIN, 9, 5)
    for s in (-1, 1):
        m.ball((128 + s * 9, 126, 64), (2.4, 2, 2), SKIN_D, 5, 2)
    m.tube([(108, 140, 58, 1.8), (128, 146, 64, 2), (148, 140, 58, 1.8)], INK, 4)
    fang(m, 118, 141, 62, 6, 7)
    fang(m, 138, 141, 62, 6, 7)
    eyes(m, 128, 106, 47, 21, 16, look=(0, 2))
    m.part('cap')
    cracked(m, (128, 90, 4), (54, 58, 50), 82, 7, SHELL, SHELL_IN, 14, False, 4)
    up = Egg((128, 90, 4), (54, 58, 50))
    spots(m, up, ((102, 66, 9), (150, 48, 7)), PINKS)
    spots(m, up, ((128, 72, 6), (160, 70, 5)), MINT)
    for s in (-1, 1):  # the bow
        m.tube([(128, 34, 12, 4), (128 + s * 18, 24, 14, 11), (128 + s * 32, 26, 12, 9)], BOW if s < 0 else BOW, 6, 0.6)
        m.tube([(128, 36, 14, 4), (128 + s * 14, 50, 22, 5)], BOW_D, 5, 0.6)
    m.ball((128, 32, 16), (8, 8, 7), BOW_D, 7, 4)
    m.part('tie')
    hide(m, 128, 170, 57, 34, 42, False)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(56), 150, 24, 9), (X(76), 152, 36, 8), (X(88), 146, 46, 8)], SKIN, 7)
        for k in (-1, 0, 1):
            m.ball((X(92 + 2 * k), 142 + k * 6, 52), (5, 3.6, 4.6), CLAW, 5, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 24, 210, 6, 12), (128 + s * 26, 228, 8, 10)], SKIN_D, 7)
        foot(m, 128 + s * 27, 240, 8, s, SKIN, 0.9)
    return m


def peep(p, busy):
    k = (0.5, 1.0, 0.9)[busy]
    pop = max(0.0, bend(2 * p, 1, .1))
    return dict(cap=(-8 * k * pop, 0, bend(p, 5 * k), 0, 0, 5 * k * pop), top=(0, bend(p, 9 * (busy == 0), .3), 0, 0, 0, 2 * k * pop))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=10, own=peep, extra=lambda n: dict(cap=(-30, 0, 14, 0, 2, 14)) if n in ('hit', 'fall') else (dict(cap=(-22, 0, 0, 0, 0, 10)) if n == 'wind' else {})))
