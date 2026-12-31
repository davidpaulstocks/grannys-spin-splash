"""Dizzy Dust, the gang's sneak: a sand devil that will not stand still, picked-up litter going round and round him. Run: blender -b --python de_devil.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

DUST, DUST_D, DUST_L = '#ee7f5c', '#b9503f', '#ffd9a0'
BONES = {
    'body': ((128, 200, 0), (128, 120, 0), None),
    'top': ((128, 86, 0), (128, 40, 0), 'body'),
    'cap': ((128, 60, 0), (128, 30, 0), 'top'),
    'belt': ((128, 150, 0), (128, 130, 0), 'body'),
    'tail': ((128, 190, 0), (128, 214, 0), 'body'),
    'tip': ((128, 214, 0), (128, 240, 0), 'tail'),
    'tie': ((128, 146, 44), (128, 176, 44), 'body'),
    'arm_l': ((72, 120, 6), (30, 130, 20), 'body'),
    'arm_r': ((184, 120, 6), (226, 130, 20), 'body'),
}


def swirl(m, y0, y1, r0, r1, thick, turns, colour, n=10, cx=0.0, off=0.0):
    """A rope of dust wound up from (y0, r0) to (y1, r1), thin at both its ends."""
    k = int(n * turns)
    pts = []
    for i in range(k + 1):
        v = i / k
        a = off + v * turns * TAU
        r = r0 + (r1 - r0) * v
        pts.append((128 + cx + math.sin(a) * r, y0 + (y1 - y0) * v, math.cos(a) * r * 0.86, max(1.5, thick * math.sin(math.pi * min(1, 0.12 + v * 0.86)) ** 0.5)))
    m.tube(pts, colour, 6, 0.8)


def build():
    m = RigModel('de_devil')
    m.part('body')
    m.lathe(128, [(78, 0), (80, 58), (98, 58), (122, 52), (148, 42), (172, 32), (174, 0)], lambda i, j: DUST if i < 4 else DUST_D, 14, 0, 0.9)
    eyes(m, 128, 108, 48, 23, 19, look=(0, 2), tilt=24)
    # A wobbling howl of a mouth.
    m.ball((128, 142, 40), (21, 13, 8), DARK, 10, 4)
    fangs(m, 128, 132, 47, 32, 4, 9, 2)
    m.part('tie')
    bib(m, 128, 152, 36, 36, 34, 0.5)
    m.part('top')
    m.lathe(128, [(40, 0), (42, 74), (56, 78), (70, 72), (86, 58), (88, 0)], lambda i, j: DUST_L if (i + j) % 3 == 0 else DUST, 14, 0, 0.9)
    swirl(m, 84, 50, 64, 84, 9, 1.5, DUST_L, 11)
    m.part('cap')
    m.lathe(128, [(22, 0), (30, 26), (40, 50), (44, 52), (46, 0)], DUST_D, 12, 4, 0.9)
    swirl(m, 40, 14, 58, 12, 9, 1.7, DUST_L, 10, 0, 2.0)
    m.part('belt')
    swirl(m, 122, 104, 62, 66, 6, 0.62, DUST_L, 14, 0, 1.3)
    # What he has picked up.
    for a, y, r in ((0.6, 132, 66), (2.7, 146, 60), (4.4, 128, 70)):
        m.solid([(128 + math.sin(a) * r + dx, y + dy, math.cos(a) * r * 0.86 + dz) for dx, dy, dz in ((0, -9, 0), (9, 0, 3), (0, 1, 9), (-8, 2, -2), (0, 9, 0))], [(0, 1, 2)[::-1], (0, 2, 3)[::-1], (0, 3, 1)[::-1], (4, 1, 2), (4, 2, 3), (4, 3, 1)], TURQ_L, 0)
    m.part('tail')
    m.lathe(128, [(168, 0), (170, 34), (184, 28), (198, 19), (212, 13), (214, 0)], lambda i, j: DUST_D if (i + j) % 3 else DUST, 12, 0, 0.9)
    swirl(m, 208, 190, 18, 32, 6, 1.2, DUST_L, 10)
    m.part('tip')
    m.tube([(128, 208, 0, 14), (132, 222, 2, 10), (126, 234, 4, 6), (130, 244, 2, 2)], DUST_D, 8)
    swirl(m, 238, 222, 26, 14, 5, 1.0, DUST_L, 9)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        m.tube([(128 + s * 50, 118, 4, 7), (128 + s * 76, 134, 12, 10), (128 + s * 92, 122, 22, 12)], DUST, 7)
        for k in range(3):
            m.tube([(128 + s * (92 + k * 3), 118 - 4 + k * 8, 24, 6.5), (128 + s * (106 + k * 2), 106 + k * 10, 30, 2)], DUST_L, 5)
    return m


def spin(p, busy):
    t = 360 * p
    lean = (6, 14, 10)[busy]
    return dict(top=(0, bend(p, lean), 0, bend(p, 3, .1), 0, 0), cap=(0, bend(p, lean, -.1), -2 * t, bend(p, 3), 0, 0), belt=(0, 0, 2 * t), tail=(0, -bend(p, lean * 1.4), 2 * t), tip=(0, bend(p, 16, .2), t))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', tail=0, flap=20, own=spin, over_the_top=0.7, throw=(
        dict(body=(-12, 0, 50, 0, 0, -3), top=(0, 0, 60), cap=(0, 0, 200), belt=(0, 0, 160), tail=(0, 0, 160), arm_l=(0, 40, 0), arm_r=(0, -100, 0)),
        dict(body=(22, 0, -20, 0, -6, 2), top=(16, 0, -40), cap=(0, 0, -160), belt=(0, 0, -120), tail=(0, 0, -120), arm_l=(30, 0, 0), arm_r=(60, -10, 0)))))
