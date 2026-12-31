"""Creeping Kate, the miniboss: the vine curtain off the temple door. A mossy log for a head, two flytrap hands, and a wide magenta mouth behind the flowers.
Run: blender -b --python ju_curtain.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

LOG, LOG_DK, CUT, MOSS = '#8a5a3a~wood', '#5f3a2a~wood', '#e8bd84~wood', '#a6dc3e~fur'
VEIN, VEIN_DK, LEAFA, LEAFB = '#2fa39a', '#1f7a78', '#4fc9b4', '#8fe6cf'
TRAP, TRAP_DK, LIPS = '#e8357c', '#a01f58', '#c8f05a'
BONES = {
    'body': ((128, 226, 0), (128, 130, 0), None),
    'top': ((128, 76, 0), (128, 30, 0), 'body'),
    'jaw': ((128, 134, 6), (128, 156, 50), 'body'),
    'tie': ((92, 66, 30), (80, 220, 34), 'top'),
    'tail': ((164, 66, 30), (176, 220, 34), 'top'),
    'arm_l': ((54, 92, 6), (22, 150, 26), 'body'),
    'trap_l': ((22, 150, 26), (8, 112, 34), 'arm_l'),
    'arm_r': ((202, 92, 6), (234, 150, 26), 'body'),
    'trap_r': ((234, 150, 26), (248, 112, 34), 'arm_r'),
    'leg_l': ((104, 218, 0), (92, 240, 10), 'body'),
    'leg_r': ((152, 218, 0), (164, 240, 10), 'body'),
}


def strand(m, x, z, y0, y1, k, bloom=None):
    """One hanging vine with leaves either side, a flower on it if asked."""
    m.tube([(x, y0, z, 4.6), (x + 4 * math.sin(k), (y0 + y1) / 2, z + 5, 4.2), (x - 3 * math.sin(k), y1, z, 2)], VEIN_DK, 4)
    n = max(3, int((y1 - y0) / 27))
    for i in range(n):
        y = y0 + (y1 - y0) * (i + 0.6) / n
        for s in (-1, 1):
            leaf(m, (x, y, z + 4), (x + s * 17, y + 18, z + 8), 16, LEAFB if (i + (s > 0)) % 3 == 0 else LEAFA, (0, 0, 1), 0.5, 0.18)
    if bloom:
        flower(m, x, bloom, z + 12, 19)


def flytrap(m, x, y, z, s):
    """A hand: two toothed lips on a stalk."""
    for q in (-1, 1):
        m.ball((x + q * 14, y - 16, z + 2), (10, 23, 19), TRAP if q * s > 0 else TRAP_DK, 7, 4)
        m.tube([(x + q * 10, y - 35, z + 13, 3), (x + q * 19, y - 12, z + 18, 3.4)], LIPS, 4)
        for k in range(3):
            fang(m, x + q * (9 + k * 3), y - 34 + k * 9, z + 17, 6, -14 if k == 0 else -11, '#fff8dc', 4)


def build():
    m = RigModel('ju_curtain')
    m.part('body')
    # What is behind the curtain: a dark green heart of a body with a mouth across it.
    m.egg((128, 150, -14), (72, 76, 40), VEIN, 10, 6)
    for s in (-1, 1):
        m.ball((128 + s * 44, 200, -6), (30, 30, 34), VEIN_DK, 6, 3)
    m.ball((128, 150, 14), (54, 32, 18), TRAP_DK, 10, 4)
    m.ball((128, 156, 24), (40, 20, 12), '#4a1030', 9, 3)
    m.ball((128, 168, 30), (22, 10, 9), '#ff8fb4', 8, 3)
    fangs(m, 128, 126, 34, 84, 7, 22, 10, '#fff8dc')
    m.tube([(74, 144, 14, 5), (96, 125, 28, 6), (128, 119, 34, 6.6), (160, 125, 28, 6), (182, 144, 14, 5)], LIPS, 5)
    eyes(m, 128, 98, 30, 26, 22, look=(0, 4), tilt=22, white='#fff2a0')
    m.part('jaw')
    m.tube([(74, 148, 16, 5), (96, 176, 28, 7), (128, 184, 34, 8), (160, 176, 28, 7), (182, 148, 16, 5)], LIPS, 5)
    fangs(m, 128, 182, 36, 66, 5, -18, -8, '#fff8dc')
    m.part('top')
    # The log it hung from.
    m.tube([(26, 52, 0, 19), (70, 48, 2, 21), (128, 46, 4, 22), (186, 48, 2, 21), (230, 52, 0, 19)], lambda i, j: LOG if j % 3 else LOG_DK, 8)
    for s in (-1, 1):
        m.ball((128 + s * 113, 52.5, 0), (4, 14, 14), CUT, 8, 3)
        m.tube([(128 + s * 74, 40, 6, 7), (128 + s * 88, 14, 10, 4)], LOG_DK, 5)
        leaf(m, (128 + s * 87, 16, 10), (128 + s * 112, 2, 14), 18, LEAFB, (0, 0, 1))
    for x, r in ((70, 26), (130, 30), (188, 24)):
        m.ball((x, 34, 4), (r, 9, 21), MOSS, 7, 2)
    flower(m, 112, 34, 28, 21, '#ffb13d', '#fff2a0')
    m.part('tie')
    strand(m, 42, 18, 60, 176, 1.0, 118)
    strand(m, 66, 34, 60, 214, 2.2, 190)
    m.part('tail')
    strand(m, 214, 18, 60, 182, 2.0, 140)
    strand(m, 190, 34, 60, 208, 0.4, 82)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube(spline([(X(62), 96, -4, 12), (X(92), 120, 6, 10), (X(98), 146, 22, 9)], 3), VEIN, 6)
        m.part(f'trap_{n}')
        m.tube([(X(98), 148, 22, 9), (X(103), 134, 28, 8)], VEIN_DK, 6)
        flytrap(m, X(104), 132, 30, s)
        m.part(f'leg_{n}')
        for d in (-0.6, 0.6):
            m.tube([(X(26 + d * 8), 214, 0, 11), (X(32 + d * 16), 234, 8 + 4, 9), (X(36 + d * 22), 240, 20 + 4, 3)], VEIN_DK if d > 0 else VEIN, 4)
    return m


def sway(p, busy):
    k = (1, 1.4, 1.3)[busy]
    return dict(jaw=(4 + bend(2 * p, 7 * k), 0, 0), tie=(bend(p, 6 * k), 0, bend(p, 5 * k, .2)), tail=(bend(p, 6 * k, .3), 0, bend(p, 5 * k, .5)), trap_l=(0, bend(2 * p, 14 * k), 0), trap_r=(0, bend(2 * p, 14 * k, .3), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=3, stride=26, arms=20, tail=5, own=sway, over_the_top=0.45))
