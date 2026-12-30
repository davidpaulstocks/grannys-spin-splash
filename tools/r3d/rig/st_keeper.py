"""Spike the Keeper: a hedgehog in goal, all quills and enormous gloves, shuffling side to side to block the way. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

QUILL, QUILL_DK, FACE, SHIRT, SHIRT_DK, GLOVE, PALM = '#5f6a92~fur', '#454e74~fur', '#f3d3ae~fur', '#7fd96a', '#56ad48', '#ff8a3d', '#fff1d6'
BONES = {
    'body': ((128, 204, 0), (128, 140, 0), None),
    'head': ((128, 126, 6), (128, 66, 14), 'body'),
    'arm_l': ((84, 142, 6), (44, 112, 24), 'body'),
    'hand_l': ((46, 112, 24), (26, 66, 30), 'arm_l'),
    'arm_r': ((172, 142, 6), (212, 112, 24), 'body'),
    'hand_r': ((210, 112, 24), (230, 66, 30), 'arm_r'),
    'leg_l': ((106, 202, 0), (98, 246, 14), 'body'),
    'leg_r': ((150, 202, 0), (158, 246, 14), 'body'),
}


def build():
    m = BossModel('st_keeper')
    m.part('body')
    m.egg((128, 172, 0), (52, 44, 40), SHIRT, 12, 6)
    m.lathe(128, [(184, 50), (196, 46), (208, 34), (210, 0)], '#33406e', 12, 0, 0.8)
    for s in (-1, 1):  # a pale chevron on his shirt
        m.box((128 + s * 17, 170, 41), (40, 9, 4), CREAM, 1, (0, s * 16, -s * 28))
    for i in range(16):  # quills down his back
        a, y = math.radians(100 + (i % 8) * 23), 142 + (i // 8) * 26
        x, z = math.sin(a) * 44, math.cos(a) * 34
        spike(m, (128 + x * 0.9, y, z * 0.9), (128 + x * 1.55, y - 10, z * 1.55), 11, QUILL if i % 2 else QUILL_DK)
    m.part('head')
    on = m.egg((128, 90, 12), (44, 38, 38), FACE, 12, 7)
    m.ball((128, 78, -8), (52, 46, 38), QUILL_DK, 10, 5)
    # A crown of quills standing up and back, three deep.
    for r, (n, tilt, long) in enumerate(((9, 12, 34), (8, 40, 36), (7, 66, 34))):
        for i in range(n):
            a = math.radians((i / (n - 1) - 0.5) * (200 - r * 14))
            t = math.radians(tilt)
            d = Vector((math.sin(a), -math.cos(a), 0)) * math.cos(t) + Vector((0, 0, -1)) * math.sin(t)
            c = Vector((128, 80, 6 - r * 6))
            b, e = c + d * 38, c + d * (38 + long * (1.12 if i % 2 else 0.9))
            spike(m, b, e, 12.5, (QUILL, QUILL_DK, QUILL)[r] if i % 2 else (QUILL_DK, QUILL, QUILL_DK)[r])
    m.tube([(128, 96, 44, 14), (128, 95, 62, 9)], FACE, 8, 0.85)
    m.ball((128, 91, 73), (10, 8.5, 8), INK, 8, 5)
    cross_eyes(m, on, 80, 19, 11.5, tilt=22)
    grin(m, on, 128, 113, 25, 11, 4, 1.6)
    m.tube([(92, 58, 26, 5), (128, 52, 40, 5), (164, 58, 26, 5)], PINK, 5)  # his headband
    for s, k in ((-1, 'l'), (1, 'r')):
        X = lambda x: 128 + s * x
        m.part(f'arm_{k}')
        m.tube([(X(42), 146, 8, 14), (X(66), 136, 16, 13), (X(82), 112, 24, 12)], SHIRT_DK, 7)
        m.part(f'hand_{k}')  # the gloves: as big as his head
        m.tube([(X(81), 114, 24, 14), (X(86), 100, 27, 15)], CREAM, 6, 0.8)
        m.ball((X(92), 76, 30), (24, 25, 13), GLOVE, 9, 5)
        m.ball((X(92), 77, 39), (17, 18, 7), PALM, 7, 4)
        for f, (dx, dy) in enumerate(((-17, -27), (-5, -36), (8, -36), (20, -27))):
            m.tube([(X(92 + dx * 0.7), 72 + dy * 0.45, 31, 8.4), (X(92 + dx), 74 + dy, 34, 8)], GLOVE, 5)
        m.tube([(X(76), 84, 32, 8), (X(62), 72, 37, 7.6)], GLOVE, 5)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{k}')
        leg(m, s, 128 + s * 23, 128 + s * 30, 202, 248, FACE, 12, BOOT, 1.1)
    return m


def clips():
    kin = {'hand_l': (0, 9, 0, .15), 'hand_r': (0, -9, 0, .15)}

    def guard(clip, p):  # on his toes, arms wide, a step to one side and back
        if clip == 'dizzy':
            return dict(arm_l=(0, -20, 0), arm_r=(0, 20, 0))
        k = {'idle': 1, 'walk': 1.8, 'run': 2.6}[clip]
        return dict(body=(3, 0, 0, 2.2 * k * sw(p, 1, .2), 0, 0), arm_l=(0, 9 * k * sw(p, 1, .3), 0), arm_r=(0, 9 * k * sw(p, 1, .3), 0))
    c = walkers(kin, lean=5, stride=30, rise=3.4, swing=8, arms=2, roll=8, extra=guard, strike=once(18, [
        (0, {}),
        (6, dict(body=(4, -10, 0, 0, 0, -5), head=(-10, 0, 0), arm_l=(20, -50, 0), arm_r=(20, 50, 0), leg_l=(-20, 10, 0), leg_r=(-20, -10, 0))),
        (9, dict(body=(14, 6, 0, 0, -4, 7), head=(-6, 0, 0), arm_l=(20, 34, 0), arm_r=(20, -34, 0), hand_l=(20, 20, 0), hand_r=(20, -20, 0), leg_l=(20, 20, 0), leg_r=(20, -20, 0))),
        (18, {}),
    ]))
    # His arms are already up: a blow brings them down and in, not further out.
    for name, table in (('hit', {2: (20, -60), 5: (-10, 10)}), ('defeat', {3: (20, 24), 8: (-20, -70), 15: (20, 10), 24: (30, -96)})):
        for f, (x, y) in table.items():
            c[name][1][f]['arm_l'] = ((x, y, 0), (0, 0, 0))
            c[name][1][f]['arm_r'] = ((x, -y, 0), (0, 0, 0))
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
