"""Flapjack, the flyer: a fat fluffy bat who is all ears and one snaggle fang. Run: blender -b --python ha_bat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT, WING, INNER = '#7d7fd0~fur', '#54559c~fur', '#a7a9ec~fur', '#ff7fae', '#ff9fc0'
BONES = {
    'body': ((128, 170, 0), (128, 100, 0), None),
    'arm_l': ((86, 122, -10), (44, 100, -14), 'body'),
    'tip_l': ((50, 104, -14), (0, 120, -18), 'arm_l'),
    'arm_r': ((170, 122, -10), (212, 100, -14), 'body'),
    'tip_r': ((206, 104, -14), (256, 120, -18), 'arm_r'),
    'ear_l': ((98, 76, 0), (78, 24, 0), 'body'),
    'ear_r': ((158, 76, 0), (178, 24, 0), 'body'),
    'leg_l': ((112, 186, 4), (108, 212, 10), 'body'),
    'leg_r': ((144, 186, 4), (148, 212, 10), 'body'),
}


def web(m, pts, colour, back, thick=4.0):
    """A stretch of wing over its points, both sides."""
    f = [(x, y, z) for x, y, z in pts]
    n = len(f)
    m.raw(f + [(x, y, z - thick) for x, y, z in f], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], [colour, back] + [back] * n)


def build():
    m = BossModel('ha_bat')
    m.part('body')
    on = m.egg((128, 130, 0), (56, 62, 48), FUR, 13, 8)
    m.tufts(on, 46, 20, 18, lambda i, ny: FUR_DK if i % 3 == 0 else (FUR_LT if i % 3 == 1 else FUR), skip=lambda x, y, z: z > 0.45 and y < 0.5, lift=0.4)
    m.ball((128, 116, 14), (47, 40, 38), FUR_LT, 12, 6)
    eyes(m, 128, 104, 46, 22, 19, tilt=26, white='#fff7d0')
    m.ball((128, 122, 54), (9, 7, 6), '#ff8fb4', 7, 4)  # a snub nose
    for s in (-1, 1):
        m.ball((128 + s * 3.4, 122, 59.4), (2, 2.8, 1.6), GUM, 4, 2)
    m.ball((128, 140, 44), (24, 12, 9), GUM, 10, 4)
    m.ball((130, 146, 50), (12, 6, 4), TONGUE, 7, 3)
    fang(m, 114, 131, 51, 11, 17, BONE)
    fang(m, 143, 131, 51, 8, 9, BONE)
    batbow(m, 128, 170, 46, 0.8)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'ear_{n}')
        m.tube([(X(28), 84, -2, 17), (X(40), 52, -2, 20), (X(52), 22, -4, 11), (X(56), 8, -4, 2)], FUR, 8, 0.5)
        m.tube([(X(30), 78, 8, 9), (X(41), 52, 9, 12), (X(51), 26, 5, 4)], INNER, 7, 0.35)
        m.part(f'arm_{n}')
        w = [(X(36), 118, -10), (X(84), 80, -14), (X(82), 158, -12), (X(66), 142, -10), (X(42), 164, -8)]
        web(m, w[::-s], WING, BAT_DK)
        m.tube([(X(34), 124, -10, 8), (X(60), 96, -13, 6.4), (X(84), 78, -14, 5.6)], FUR_DK, 6)
        m.tube([(X(84), 80, -13, 4.4), (X(82), 158, -11, 2)], FUR_DK, 5)
        spike(m, (X(84), 78, -12), (X(80), 60, -6), 4.4, BONE, 5)
        m.part(f'tip_{n}')
        w = [(X(82), 80, -14), (X(128), 92, -20), (X(124), 126, -20), (X(112), 118, -18), (X(104), 148, -16), (X(94), 136, -14), (X(80), 160, -12)]
        web(m, w[::-s], WING, BAT_DK)
        m.tube([(X(84), 79, -13, 5), (X(108), 82, -17, 4.2), (X(128), 92, -19, 2.4)], FUR_DK, 5)
        m.tube([(X(88), 82, -12, 3.4), (X(104), 148, -15, 1.6)], FUR_DK, 4)
        m.part(f'leg_{n}')
        for d in (-1, 0, 1):
            m.tube([(X(16), 186, 8, 5), (X(18 + d * 7), 206, 20, 3.4)], '#ff8fb4', 4)
    return m


def flapping(p, busy):
    k = (0.8, 1.2, 0.8)[busy]
    t = math.sin((p * 2 - 0.2) * TAU)
    return dict(tip_l=(0, 34 * k * t, 0), tip_r=(0, -34 * k * t, 0), ear_l=(bend(2 * p, 8, .1), -5 + bend(p, 6), 0), ear_r=(bend(2 * p, 8, .2), 5 + bend(p, 6, .4), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=36, own=flapping, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 3, 3), arm_l=(0, 60, 0), arm_r=(0, -60, 0), ear_l=(-24, 0, 0), ear_r=(-24, 0, 0)),
        dict(body=(32, 0, 0, 0, -6, -2), arm_l=(0, -36, 0), arm_r=(0, 36, 0), ear_l=(30, 0, 0), ear_r=(30, 0, 0)))))
