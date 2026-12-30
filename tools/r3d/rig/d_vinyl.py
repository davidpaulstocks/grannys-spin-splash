"""Scratch: a long-playing record on two legs. He runs by spinning: the disc turns behind a face that stays put. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

BONES = {
    'body': ((128, 128, 0), (128, 90, 0), None),
    'disc': ((128, 118, -6), (128, 60, -6), 'body'),
    'arm_l': ((62, 140, 4), (32, 176, 14), 'body'),
    'arm_r': ((194, 140, 4), (224, 176, 14), 'body'),
    'leg_l': ((104, 196, 0), (102, 238, 10), 'body'),
    'leg_r': ((152, 196, 0), (154, 238, 10), 'body'),
}


def face_ring(m, y0, rows, colour, n=24):
    """Turned about the line toward the eye: `rows` of (z, radius)."""
    m.rings([[(128, y0, z)] if r <= 0 else [(128 + math.sin(a) * r, y0 - math.cos(a) * r, z) for a in (2 * math.pi * j / n for j in range(n))] for z, r in rows], colour)


def build():
    m = RigModel('d_vinyl')
    m.part('disc')
    band = lambda i, j: PINK if i in (2, 6) else ('#46358c' if i in (1, 3, 5, 7) else ('#5a46ad' if j % 6 < 2 else '#372a72'))
    face_ring(m, 118, [(-13, 0), (-13, 92), (-8, 97), (-2, 97), (3, 93), (4, 78), (5, 74), (6, 70), (6, 50), (6, 0)], band)
    # The shine of the grooves: two pale fans, so its spin is seen.
    for a0 in (35, 215):
        a, b = math.radians(a0 - 10), math.radians(a0 + 10)
        m.disc([(128 + math.sin(t) * r, 118 - math.cos(t) * r, 7.2) for t, r in ((a, 44), (a, 88), (b, 88), (b, 44))], '#a78cff')
    m.part('body')
    face_ring(m, 118, [(0, 0), (0, 44), (9, 46), (13, 42), (14, 0)], lambda i, j: AMBER if i < 2 else '#ffd45e', 18)
    cross_eyes(m, (128, 108, 15), 16, 12.5)
    grin(m, 128, 136, 15, 21, 9, 6)
    bowtie(m, 128, 172, 14, 0.85)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 60, 140, 0, 7), (128 + s * 84, 160, 8, 6.4), (128 + s * 94, 178, 14, 6)], CYAN, 6)
        fist(m, 128 + s * 97, 186, 16, 11.5, CREAM)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 24, 196, -4, 8), (128 + s * 25, 226, 4, 8)], CYAN, 6)
        shoe(m, 128 + s * 26, 234, 4, s, PINK)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat'):
        return dict(disc=(0, 150 * v, 0))
    if kind == 'attack':
        return dict(disc=(0, -110 * v, 0))
    if kind == 'dizzy':
        return dict(disc=(sw(v, 10), sw(v, 60), sw(v, 10, .25)))
    # A half turn a loop looks the same either way up: the two shines are half a turn apart.
    return dict(disc=(0, (180 * v if kind == 'walk' else sw(v, 24)), 0))


def clips():
    out = disco_clips(BONES, 'walk', extra, up=2.5)
    for n in ('walk', 'run'):  # the last key carries the turn on instead of jumping back
        length, keys = out[n]
        r, s = keys[length]['disc']
        keys[length]['disc'] = ((r[0], 180, r[2]), s)
    return out


if __name__ == '__main__':
    finish_rig(build, BONES, clips())
