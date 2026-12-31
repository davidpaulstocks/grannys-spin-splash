"""Hiss Majesty, the sneak: a black cat puffed up to twice her size, back arched, tail like a bottle brush. Run: blender -b --python ha_cat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT, INNER, SOCK = '#54488c~fur', '#352c63~fur', '#7a6cbc~fur', '#ff8fc0', '#f4eeff~fur'
BONES = {
    'body': ((128, 170, -10), (128, 90, -20), None),
    'top': ((128, 130, 24), (128, 80, 40), 'body'),
    'tail': ((128, 112, -64), (150, 60, -76), 'body'),
    'tip': ((156, 58, -76), (160, 6, -66), 'tail'),
    'ear_l': ((98, 88, 40), (80, 46, 40), 'top'),
    'ear_r': ((158, 88, 40), (176, 46, 40), 'top'),
    'leg_l': ((102, 172, 26), (98, 234, 34), 'body'),
    'leg_r': ((154, 172, 26), (158, 234, 34), 'body'),
    'hind_l': ((100, 170, -46), (92, 234, -40), 'body'),
    'hind_r': ((156, 170, -46), (164, 234, -40), 'body'),
}


def spikes(m, pts, long, r, colours):
    """Hackles standing up: root and way of each."""
    for i, (x, y, z, dx, dy, dz) in enumerate(pts):
        k = long * (0.85 + 0.3 * (i % 3) / 2)
        spike(m, (x, y, z), (x + dx * k, y + dy * k, z + dz * k), r, colours[i % len(colours)], 4)


def build():
    m = BossModel('ha_cat')
    m.part('body')
    # Arched like a bridge: high in the middle, both ends down.
    m.tube(spline([(128, 158, 34, 32), (128, 126, 14, 36), (128, 104, -22, 37), (128, 126, -52, 34), (128, 160, -60, 28)], 6), FUR, 9)
    ridge = []
    for i in range(7):
        a = -1.15 + 2.3 * i / 6
        y, z = 122 - 58 * math.cos(a) + 6, -20 + 58 * math.sin(a)
        for s in (-1, 0, 1):
            ridge.append((128 + s * 24, y + abs(s) * 13, z, s * .55, -math.cos(a), math.sin(a)))
    spikes(m, ridge, 27, 9, (FUR_DK, FUR_LT, FUR))
    m.ball((128, 156, 52), (22, 26, 18), SOCK, 9, 5)  # a white bib
    batbow(m, 128, 158, 74, 0.86)
    m.part('top')
    on = m.egg((128, 108, 44), (52, 43, 38), FUR, 12, 7)
    spikes(m, [(128 + s * 44, 112 + k * 10, 40 - k * 6, s * .95, .1 + k * .3, 0) for s in (-1, 1) for k in range(3)], 26, 9, (FUR_LT, FUR_DK, FUR))
    eyes(m, 128, 98, 78, 23, 19, tilt=26, white='#d8ff6a')
    for s in (-1, 1):  # slit pupils over the round ones
        m.ball((128 + s * 23 - s * 3.4, 100, 88), (4.6, 12.5, 4), INK, 6, 4)
        m.ball((128 + s * 12, 124, 80), (13, 9.5, 8), SOCK, 8, 4)  # cheeks
        for k in (-1, 1):
            m.tube([(128 + s * 22, 124 + k * 3, 84, 1.8), (128 + s * 62, 120 + k * 9, 84, 1.1)], WHITE, 3)
    m.tube([(119, 114, 88, 4), (128, 117, 91, 5), (137, 114, 88, 4)], INNER, 5)
    m.ball((128, 139, 72), (17, 11, 9), GUM, 9, 4)  # mid hiss
    m.ball((128, 145, 78), (9, 5, 4), TONGUE, 6, 3)
    for s in (-1, 1):
        fang(m, 128 + s * 11, 130, 82, 7.5, 13, BONE)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'ear_{n}')
        m.tube([(X(30), 86, 42, 19), (X(42), 62, 40, 13), (X(50), 40, 38, 1.6)], FUR, 7, 0.55)
        m.tube([(X(31), 82, 51, 10), (X(41), 62, 47, 7), (X(48), 47, 42, 1.4)], INNER, 6, 0.4)
        m.part(f'leg_{n}')
        m.tube([(X(25), 164, 26, 15), (X(28), 200, 30, 11), (X(29), 226, 32, 11)], FUR, 7)
        m.ball((X(30), 233, 40), (14, 10, 18), SOCK, 8, 4)
        m.part(f'hind_{n}')
        m.tube([(X(26), 160, -52, 19), (X(33), 196, -44, 12), (X(34), 226, -48, 10)], FUR_DK, 7)
        m.ball((X(35), 233, -38), (13, 9, 17), FUR, 7, 4)
    m.part('tail')
    m.tube([(128, 126, -66, 10), (138, 92, -78, 14), (152, 62, -78, 19)], FUR, 7)
    m.part('tip')
    m.tube([(152, 66, -78, 19), (162, 36, -74, 24), (164, 8, -66, 15), (158, -8, -58, 3)], FUR, 8)
    spikes(m, [(160 + math.sin(a) * 16, 46 - k * 24, -74 + math.cos(a) * 16 + k * 5, math.sin(a) * .85, -.5, math.cos(a) * .85) for k in range(2) for a in (TAU * j / 5 + k * .6 for j in range(5))], 20, 8, (FUR_DK, FUR_LT))
    return m


def prowl(p, busy):
    k = (0.0, 1.0, 0.4)[busy]
    s = bend(p, 1)
    q = (0.8, 1.2, 1.0)[busy]
    return dict(hind_l=(-s * 30 * k, 0, 0), hind_r=(s * 30 * k, 0, 0), tail=(0, bend(p, 9 * q, .1), 0), tip=(bend(p, 9 * q), bend(p, 17 * q, -.1), 0), ear_l=(bend(2 * p, 7), -4, 0), ear_r=(bend(2 * p, 7, .3), 4, 0))


def held(name):
    legs = dict(leg_l=(-46, 26, 0), leg_r=(-46, -26, 0), hind_l=(44, 26, 0), hind_r=(44, -26, 0))
    return {'hit': dict(legs, tail=(-20, 0, 0), tip=(-20, 0, 0)), 'fall': dict(hind_l=(30, 14, 0), hind_r=(24, -14, 0), tip=(24, 20, 0)), 'wind': dict(tip=(-20, 0, 0), leg_r=(-60, 0, 0)), 'out': dict(leg_r=(-96, -10, 0), tip=(24, 0, 0))}.get(name, {})


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=3, stride=34, tail=0, own=prowl, extra=held, over_the_top=0.8, throw=(
        dict(body=(-20, 0, 6, 0, 2, 3), top=(-10, 0, 0)), dict(body=(16, 0, -6, 0, -7, 0), top=(8, 0, 0)))))
