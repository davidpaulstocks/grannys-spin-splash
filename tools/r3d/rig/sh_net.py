"""Tangle, the carrier: a fishing net so full that two flying fish still in it do the flying. Run: blender -b --python sh_net.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

DEEP, DEEP_LT = '#1f6f9a~wet', '#3f9cc4~wet'
CORAL_, YEL, TEAL_, PINK = '#ff7148~wet', '#ffc93c~wet', '#23b7a8~wet', '#ff8fc0~wet'
BONES = {
    'body': ((128, 176, 0), (128, 120, 0), None),
    'top': ((128, 82, 0), (128, 30, 0), 'body'),
    'tail': ((128, 206, 0), (128, 246, 6), 'body'),
    'arm_l': ((76, 140, 6), (22, 120, 10), 'body'),
    'fin_l': ((52, 126, 10), (20, 70, 0), 'arm_l'),
    'arm_r': ((180, 140, 6), (234, 120, 10), 'body'),
    'fin_r': ((204, 126, 10), (236, 70, 0), 'arm_r'),
}


def fan(m, root, tips, colour, dark, thick=4.0):
    """A fish's fin: a fan of ribs from one root, two sided."""
    r = Vector(root)
    pts = [Vector(t) for t in tips]
    v = [tuple(r + Vector((0, 0, thick))), tuple(r - Vector((0, 0, thick)))]
    for t in pts:
        v += [tuple(t + Vector((0, 0, 1.6))), tuple(t - Vector((0, 0, 1.6)))]
    f, c = [], []
    for i in range(len(pts) - 1):
        a, b = 2 + 2 * i, 4 + 2 * i
        for face in ((0, a, b), (1, b + 1, a + 1), (a, a + 1, b + 1, b)):
            f.append(face)
            c.append(colour if i % 2 else dark)
    f += [(0, 1, 3, 2), (0, len(v) - 2, len(v) - 1, 1)]
    m.raw(v, f, c + [dark, dark])


def fish(m, s, n, colour, dark):
    """One flying fish thrust out of the net's side, its long fin the bag's wing."""
    X = lambda d: 128 + s * d
    m.part(f'arm_{n}')
    m.tube(spline([(X(44), 146, 6, 15), (X(66), 136, 12, 20), (X(90), 124, 16, 17), (X(108), 116, 18, 8)], 2), lambda i, j: colour if j not in (3, 4) else '#fff0d0~wet', 7)
    eye(m, X(90), 116, 32, 9, s, brow=0)
    m.tube([(X(104), 120, 25, 2), (X(94), 129, 32, 2)], dark, 4)
    m.part(f'fin_{n}')
    fan(m, (X(70), 124, 8), [(X(50), 66, -4), (X(68), 44, -6), (X(90), 38, -6), (X(110), 52, -4), (X(118), 74, 0), (X(104), 98, 4)], '#bfe9f4~wet', '#7fc6e6~wet')


def build():
    m = BossModel('sh_net')
    m.part('body')
    on = m.egg((128, 150, 0), (60, 60, 54), DEEP, 12, 7)
    # The catch, bulging through.
    for x, y, r, c in ((92, 186, 20, CORAL_), (166, 188, 19, YEL), (128, 200, 20, TEAL_), (78, 152, 15, YEL), (180, 154, 14, PINK)):
        p = on.front(x, y, -r * 0.55)
        m.ball(p, (r, r * 0.8, r * 0.7), c, 6, 4)
    # The mesh: ropes over the bag, a little proud of it.
    for j in range(8):
        a = TAU * j / 8
        for tw in (-1, 1):
            m.tube([(128 + math.sin(a + tw * t * 0.62) * 63 * math.sin(0.35 + t * 2.4), 150 - math.cos(0.35 + t * 2.4) * 63, math.cos(a + tw * t * 0.62) * 57 * math.sin(0.35 + t * 2.4), 2.1) for t in (0, .33, .67, 1)], ROPE_, 3)
    eyes(m, 128, 134, 50, 22, 19, tilt=26)
    grin(m, on, 128, 168, 34, 19, 5, 4.4, 0.12)
    bandana(m, 128, 104, 0, 46, 42, 8, 36, 1)
    m.part('top')  # the tied neck, a loop, a tail that did not fit
    m.lathe(128, [(52, 0), (54, 30), (66, 18), (82, 14), (98, 34)], lambda i, j: ROPE_ if j % 2 else ROPE_DK, 8, 0)
    hoop(m, 128, 76, 0, 17, 17, 5, RED_, 7)
    m.tube([(128 + math.sin(a) * 13, 40 - math.cos(a) * 15, -4, 4) for a in (TAU * j / 9 for j in range(9))], ROPE_, 4, 1.0, True)
    m.tube([(150, 62, 4, 9), (164, 40, 8, 6)], TEAL_, 6, 0.6)
    fan(m, (164, 42, 8), [(150, 20, 8), (162, 26, 8), (174, 20, 8), (186, 30, 8)], TEAL_, '#178a80~wet')
    m.part('tail')
    for k in (-1, 0, 1):
        m.tube([(128 + k * 14, 204, 8, 3.4), (128 + k * 18, 226, 12, 3), (128 + k * 21, 244, 10, 3)], ROPE_ if k else ROPE_DK, 4)
        m.ball((128 + k * 21, 246, 10), (7, 7, 7), CORAL_ if k else YEL, 5, 3)  # cork floats
    fish(m, -1, 'l', CORAL_, '#cf4a2c~wet')
    fish(m, 1, 'r', YEL, '#d9952a~wet')
    return m


def flying(p, busy):
    k = (0.9, 1.2, 0.8)[busy]
    t = math.sin((p * 2 - 0.12) * TAU)
    return dict(fin_l=(0, 30 * k * t, 0), fin_r=(0, -30 * k * t, 0), top=(0, bend(p, 8), 0), tail=(bend(p, 10, .3), bend(p, 14, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=16, tail=6, own=flying, over_the_top=0.8, throw=(
        dict(body=(-24, 0, 0, 0, 3, 3), top=(-14, 0, 0), arm_l=(0, 30, 0), arm_r=(0, -30, 0), tail=(-30, 0, 0)),
        dict(body=(30, 0, 0, 0, -6, -2), top=(20, 0, 0), arm_l=(0, -24, 0), arm_r=(0, 24, 0), tail=(40, 0, 0)))))
