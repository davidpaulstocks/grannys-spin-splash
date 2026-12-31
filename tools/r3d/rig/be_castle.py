"""King of the Castle, the miniboss: a sandcastle that got up. Two towers, a toothed gate for a mouth, a bucket on one fist and a spade in the other.
Run: blender -b --python be_castle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 214, 0), (128, 140, 0), None),
    'top': ((128, 112, 0), (128, 50, 0), 'body'),
    'tail': ((128, 40, 0), (128, 6, 0), 'top'),
    'leg_l': ((92, 206, 6), (88, 240, 10), 'body'),
    'leg_r': ((164, 206, 6), (168, 240, 10), 'body'),
    'arm_l': ((50, 150, 10), (18, 184, 30), 'body'),
    'arm_r': ((206, 150, 10), (236, 160, 34), 'body'),
}


def teeth_ring(m, x, y, z, r, n, size, colour):
    """Battlements round a turret's top."""
    for j in range(n):
        a = TAU * (j + 0.5) / n
        m.box((x + math.sin(a) * r, y, z + math.cos(a) * r), (size, size * 1.2, size * 0.8), colour, 0, (0, math.degrees(a), 0))


def build():
    m = BossModel('be_castle')
    m.part('body')
    # The outer wall, thrown from a round bucket: fluted, wider at its foot, spilling sand.
    on = m.lathe(128, [(116, 0), (116, 62), (122, 66), (204, 74), (212, 84), (218, 0)], lambda i, j: SAND_LT if i == 1 else (SAND_ if (j % 2) else '#e4b968'), 18, 0, 0.8)
    f = type('F', (), {'front': lambda s, x, y, out=0.0: on.front(x, y, -out)})()
    # The gate is his mouth: an arch of shells, dark inside, a portcullis of teeth.
    m.decal(f, [(98, 180, 206), (102, 160, 207), (112, 149, 208), (128, 145, 208), (144, 149, 208), (154, 160, 207), (158, 180, 206)], '#5c2034', 1.2, 2)
    arch = [(95, 206), (96, 178), (103, 156), (128, 141), (153, 156), (160, 178), (161, 206)]
    for x, y in arch:
        p = f.front(x, y, 2)
        m.ball(p, (8.4, 8.4, 6), CREAM if (x + y) % 2 else '#ffb6a0', 6, 3)
    for k in range(5):
        x = 128 + (k - 2) * 11
        y = 151 + abs(k - 2) ** 2 * 2.2
        fang(m, x, y, f.front(x, 160, 3)[2], 11, 20, WHITE)
    for k in range(4):
        x = 128 + (k - 1.5) * 12
        fang(m, x, 208, f.front(x, 204, 3)[2], 11, -14, WHITE)
    m.ball((128, 206, f.front(128, 206, 6)[2]), (16, 6, 9), CORAL, 7, 3)
    for s in (-1, 1):  # corner towers
        x = 128 + s * 62
        m.lathe(x, [(98, 0), (98, 20), (106, 21), (108, 18), (176, 23), (180, 0)], lambda i, j: SAND_LT if i in (1, 2) else SAND_, 9, 20)
        teeth_ring(m, x, 94, 20, 16, 5, 9, SAND_LT)
        m.ball((x, 134, 41), (5, 9, 4), SAND_DK, 6, 3)
    m.part('top')
    keep = m.lathe(128, [(44, 0), (44, 46), (56, 48), (60, 42), (120, 47), (126, 0)], lambda i, j: SAND_LT if i in (1, 2) else (SAND_ if j % 2 else '#e4b968'), 14, 0)
    teeth_ring(m, 128, 39, 0, 40, 9, 15, SAND_LT)
    eyes(m, 128, 82, 42, 20, 17, tilt=26)
    m.ball(keep.front(128, 100, 2), (9, 6, 8), CORAL, 7, 4)  # a cockle for a nose
    for k in (-1, 0, 1):
        m.tube([(128, 104, 50, 1.4), (128 + k * 6, 95, 53, 1.4)], CORAL_DK, 3)
    towel(m, 128, 117, 0, 49, 1.0, 7.4, 36, 1)
    m.part('tail')  # his flag
    m.tube([(128, 50, 0, 3), (128, 4, 0, 3)], '#a86b3a~wood', 6)
    m.plate([(130, 4, 2), (170, 15, 2), (130, 28, 2)], 4, CORAL, 0)
    m.ball((128, 2, 0), (5, 5, 5), SUN, 6, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')
        m.lathe(X(38), [(200, 0), (201, 20), (230, 24), (242, 28), (244, 0)], SAND_, 9, 8)
        for k in (-1, 0, 1):
            m.ball((X(38) + k * 12, 238, 34 - abs(k) * 4), (7, 6, 8), SAND_LT, 5, 3)
        m.part(f'arm_{n}')
        m.tube([(X(74), 148, 10, 13), (X(94), 160, 20, 13), (X(104), 178 if s < 0 else 164, 32, 13)], SAND_, 7)
    m.part('arm_l')  # a red bucket for a boxing glove
    m.turned((26, 176, 30), (-0.35, 1, 0.55), [(0, 0), (0, 25), (4, 25), (4, 22), (44, 16), (44, 0)], lambda i, j: SUN if i in (1, 2) else '#f2404f~wet', 11)
    m.part('arm_r')
    m.ball((233, 164, 34), (14, 14, 14), SAND_LT, 7, 5)
    m.tube([(233, 194, 38, 5), (233, 120, 42, 5)], '#2f9fe0', 6)
    m.tube([(222, 196, 38, 5), (244, 196, 38, 5)], '#2f9fe0', 6)
    m.plate([(214, 122, 46), (252, 122, 46), (252, 92, 48), (233, 72, 48), (214, 92, 48)], 6, '#49b6f2', 1)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=3, stride=24, arms=14, over_the_top=0.6, tail=16, throw=(
        dict(body=(-14, 0, 14), arm_r=(-30, -80, 0), arm_l=(0, 30, 0), top=(-10, 0, 0)),
        dict(body=(20, 0, -16, 0, -3, 0), arm_r=(70, 10, 0), arm_l=(20, 0, 0), top=(12, 0, 0)))))
