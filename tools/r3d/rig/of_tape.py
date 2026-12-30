"""Red Tape, the sneak: a slow office slug in half-moon glasses with a roll of red tape for a shell. Run: blender -b --python of_tape.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

SKIN, SKIN_DK, SOLE = '#a48be0~wet', '#7a63bd~wet', '#d8cbf5~wet'
TAPE, TAPE_DK, CORE = '#e0454f', '#b83040', '#e8d3a8'
BONES = {
    'body': ((128, 226, 0), (128, 190, 0), None),
    'top': ((128, 200, 40), (128, 110, 62), 'body'),
    'shell': ((128, 206, -16), (128, 120, -20), 'body'),
    'tail': ((128, 226, -50), (128, 226, -100), 'body'),
    'arm_l': ((112, 122, 60), (96, 72, 66), 'top'),
    'arm_r': ((144, 122, 60), (160, 72, 66), 'top'),
    'tie': ((128, 176, 74), (128, 220, 80), 'top'),
    'loose': ((128, 100, -76), (128, 190, -100), 'shell'),
}


def disc(m, x0, x1, r0, r1, colour, y=128, z=-18, segs=18):
    m.side_lathe(y, [(x0, r0), (x0 + 3, r1), (x1 - 3, r1), (x1, r0)], colour, segs, z)


def build():
    m = RigModel('of_tape')
    m.part('body')
    foot = [(128, 226, 96, 13), (128, 222, 62, 25), (128, 221, 20, 32), (128, 222, -24, 31), (128, 225, -58, 23)]
    m.tube(foot, SKIN_DK, 10, 1.0)
    m.box((128, 240, 14), (60, 6, 140), SOLE, 2)
    m.part('tail')
    m.tube([(128, 225, -52, 22), (128, 229, -80, 14), (128, 234, -102, 5)], SKIN_DK, 9)
    m.part('shell')
    # The roll: red tape on a card core, a loose end off the back with the cutter's teeth.
    rows = [(92, 34), (92, 74), (164, 74), (164, 34)]
    m.side_lathe(128, rows, lambda i, j: TAPE_DK if i != 1 else TAPE, 22, -18)
    for x in (90, 166):
        s = 1 if x > 128 else -1
        m.side_lathe(128, [(x - 1.5, 0), (x - 1.5, 40), (x + 1.5, 40), (x + 1.5, 0)], CORE, 16, -18)
        m.side_lathe(128, [(x + s * 2, 0), (x + s * 2.2, 26), (x + s * 4, 26), (x + s * 4.2, 0)], '#6b4a34', 14, -18)
        for k in (56, 65):
            ring = [(x + s * 2.6, 128 + math.cos(a) * k, -18 + math.sin(a) * k, 1.6) for a in (2 * math.pi * j / 18 for j in range(18))]
            m.tube(ring, '#f0868a', 3, 1.0, True)
    m.part('loose')
    band = spline([(0, 128 - 60, -64), (0, 128 - 20, -98), (0, 150, -112), (0, 186, -104), (0, 200, -112)], 7)
    v = [(94, y, z) for _, y, z in band] + [(162, y, z) for _, y, z in band]
    v += [(x, y + 2, z + 6) for x, y, z in v]
    k = len(band)
    f = []
    for i in range(k - 1):
        f += [(i, i + 1, k + i + 1, k + i), (2 * k + i, 3 * k + i, 3 * k + i + 1, 2 * k + i + 1), (i, 2 * k + i, 2 * k + i + 1, i + 1), (k + i, k + i + 1, 3 * k + i + 1, 3 * k + i)]
    f += [(0, k, 3 * k, 2 * k), (k - 1, 3 * k - 1, 4 * k - 1, 2 * k - 1)]
    m.raw(v, f, TAPE)
    fangs(m, 128, 200, -109, 66, 6, 11, 0, TAPE)
    m.part('top')
    m.tube([(128, 214, 48, 28), (128, 184, 60, 27), (128, 152, 66, 29), (128, 134, 66, 25)], SKIN, 11)
    face = m.egg((128, 148, 68), (31, 27, 28), SKIN, 11, 6)
    # A sour little mouth, and half-moon glasses down its nose.
    m.tube([(*face.front(112, 164, 1), 2.4), (*face.front(128, 158, 1), 2.8), (*face.front(144, 164, 1), 2.4)], INK, 4)
    for s in (-1, 1):
        ring = [(128 + s * 14 + math.cos(a) * 11, 142 + max(-4, math.sin(a) * 10), 98 + math.sin(a) * 1, 1.9) for a in (2 * math.pi * j / 10 for j in range(10))]
        m.tube(ring, GOLD, 4, 1.0, True)
    m.tube([(125, 140, 99, 1.8), (131, 140, 99, 1.8)], GOLD, 4)
    m.part('tie')
    tie(m, 128, 172, 86, 0.75)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        # Its eyes on stalks.
        m.part(n)
        m.tube([(128 + s * 14, 128, 64, 8), (128 + s * 22, 104, 66, 7), (128 + s * 30, 80, 66, 8)], SKIN, 7)
        eye(m, 128 + s * 32, 66, 70, 18, s, look=(0, 3), tilt=22)
    return m


def creep(p, busy):
    k = (1, 1.6, 1.2)[busy]
    return dict(shell=(bend(p, 5 * k, .2), bend(p, 4 * k), 0), loose=(bend(p, 14 * k), 0, 0), top=(bend(p, 6 * k, .1), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=3, lean=2, tail=10, own=creep, over_the_top=0.7, throw=(
        dict(body=(-6, 0, 0), top=(-30, 0, 0), arm_l=(-20, 20, 0), arm_r=(-20, -20, 0), loose=(-50, 0, 0)),
        dict(body=(6, 0, 0, 0, -3, 0), top=(24, 0, 0), arm_l=(8, 0, 0), arm_r=(8, 0, 0), loose=(40, 0, 0)))))
