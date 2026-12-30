"""Tangle: a cassette that flaps about on two wings of its own unspooled tape, its reels for eyes. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

SHELL, SHELL_DK, TAPE = '#2fc4c0', '#1c8f94', '#8a5a3c'
BONES = {
    'body': ((128, 130, 0), (128, 90, 0), None),
    'reel_l': ((96, 118, 12), (96, 100, 12), 'body'),
    'reel_r': ((160, 118, 12), (160, 100, 12), 'body'),
    'wing_l': ((66, 120, -4), (10, 90, -8), 'body'),
    'wing_r': ((190, 120, -4), (246, 90, -8), 'body'),
    'tail_a': ((112, 176, -2), (104, 214, -6), 'body'),
    'tail_b': ((146, 176, -2), (154, 214, -6), 'body'),
}


def build():
    m = RigModel('d_tape')
    m.part('body')
    m.box((128, 126, 0), (134, 92, 26), SHELL, 6)
    m.box((128, 164, 3), (92, 20, 28), SHELL_DK, 3)
    m.box((128, 122, 11), (112, 62, 10), CREAM, 2)
    m.box((128, 91, 14), (112, 11, 8), PINK, 1)
    for x in (70, 186):
        for y in (86, 166):
            m.ball((x, y, 13), (4, 4, 2.5), CHROME, 6, 3)
    for s in (-1, 1):
        m.box((128 + s * 34, 96, 24), (46, 12, 10), INK, 0, (0, 0, -s * 22))
    grin(m, 128, 146, 17, 30, 9, 8)
    bowtie(m, 128, 178, 16, 0.85)
    for s, n in ((-1, 'reel_l'), (1, 'reel_r')):
        m.part(n)
        x = 128 + s * 32
        m.ball((x, 118, 16), (17, 17, 7), WHITE, 12, 4)
        # Three teeth round the hub: they are what is seen to turn.
        for k in range(3):
            a = math.radians(k * 120)
            m.box((x + math.sin(a) * 11.5, 118 - math.cos(a) * 11.5, 21), (5, 8, 4), SHELL_DK, 0, (0, 0, k * 120))
        m.ball((x - s * 1, 119, 22), (7, 8, 4), INK, 7, 3)
    for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        # Loops of tape for feathers.
        for k, (dx, dy, w) in enumerate(((52, -44, 13), (56, -14, 12), (46, 14, 10))):
            m.tube([(X(62), 116 + k * 9, -4, w * .5), (X(62 + dx * .5), 112 + k * 12 + dy * .7, -6, w), (X(62 + dx), 116 + k * 10 + dy, -8, w * .5)], TAPE if k % 2 == 0 else '#b27a50', 6, 0.3)
        m.tube([(X(60), 122, -3, 8), (X(74), 110, -5, 7)], SHELL_DK, 6)
    for n, x, s in (('tail_a', 112, -1), ('tail_b', 146, 1)):
        m.part(n)
        m.tube([(x, 172, -2, 6), (x + s * 9, 190, 2, 6.5), (x - s * 2, 206, -3, 6), (x + s * 10, 224, 0, 5), (x + s * 4, 238, -2, 2.6)], TAPE, 5, 0.35)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        return dict(wing_l=(0, 70 * v, 0), wing_r=(0, -70 * v, 0), reel_l=(0, 240 * v, 0), reel_r=(0, -240 * v, 0), tail_a=(50 * v, 20 * v, 0), tail_b=(50 * v, -20 * v, 0))
    a = sw(v * (1 if kind == 'fly' else 2), 44 if kind == 'fly' else 24)
    turn = 120 * v if kind != 'dizzy' else 60 + sw(v, 90)
    tail = 26 if kind == 'fly' else 4
    return dict(wing_l=(0, 6 + a, 0), wing_r=(0, -6 - a, 0), reel_l=(0, turn, 0), reel_r=(0, turn, 0),
                tail_a=(tail + sw(v, 14, .2), sw(v, 12), 0), tail_b=(tail + sw(v, 14, .7), sw(v, 12, .5), 0))


def clips():
    out = disco_clips(BONES, 'fly', extra, fly=True, beat=.8)
    for n in ('idle', 'fly'):
        length, keys = out[n]
        for r in ('reel_l', 'reel_r'):
            keys[length][r] = ((0, 120, 0), keys[length][r][1])
    return out


if __name__ == '__main__':
    finish_rig(build, BONES, clips())
