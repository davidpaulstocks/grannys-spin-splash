"""Slowcoach, the bruiser: a turtle on his hind legs in a limpet helmet, his shell on his back and one like it on his fist. Run: blender -b --python se_turtle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

SKIN, SKIN_D, SKIN_L, SHELL, SHELL_D, RIM, PLATE, PLATE_D, HELM, HELM_D = '#8fd64a~wet', '#5da738~wet', '#c6f07e~wet', '#c4622d', '#8a3d1e', '#ffc65c', '#ffeab0', '#e0b765', '#ff7a8a', '#fff0dc'
BONES = {
    'body': ((128, 190, 0), (128, 130, 0), None),
    'top': ((128, 112, 10), (128, 56, 18), 'body'),
    'tie': ((128, 40, 20), (128, 10, 22), 'top'),
    'arm_l': ((84, 138, 14), (38, 164, 32), 'body'),
    'arm_r': ((172, 138, 14), (218, 164, 32), 'body'),
    'leg_l': ((104, 196, 4), (94, 232, 12), 'body'),
    'leg_r': ((152, 196, 4), (162, 232, 12), 'body'),
    'tail': ((128, 204, -40), (128, 220, -62), 'body'),
}


def shellback(m, cx, cy, cz, r, d, front=False):
    """A turtle's shell seen on edge: a dome with a thick pale rim and raised plates."""
    s = 1 if front else -1
    n = 14
    ring = lambda k, z: [(cx + math.sin(TAU * j / n) * r * k, cy - math.cos(TAU * j / n) * r * k * 1.12, cz + s * z) for j in range(n)]
    m.rings([[(cx, cy, cz - s * 4)], ring(.94, -4), ring(1.08, 1), ring(1.04, 9), ring(.86, d * .55), ring(.52, d * .9), [(cx, cy, cz + s * d)]],
            lambda i, j: PLATE_D if i == 0 else RIM if i in (1, 2) else SHELL_D if (j // 2 + i) % 2 else SHELL)
    return ring


def build():
    m = BossModel('se_turtle')
    m.part('body')
    shellback(m, 128, 150, -12, 66, 56)
    m.egg((128, 156, 0), (50, 50, 36), SKIN_D, 12, 6)
    plate = m.egg((128, 158, 10), (40, 44, 34), PLATE, 11, 7)
    m.lie(plate, [(128, 118 + k * 16, 1) for k in range(6)], PLATE_D, 2.2, 4)
    for y, w in ((136, 32), (156, 36), (176, 32)):
        m.lie(plate, [(128 + w * u, y + 4 * (1 - u * u), 1) for u in (-1, -.5, 0, .5, 1)], PLATE_D, 2.2, 4)
    m.part('top')
    m.tube([(128, 128, 4, 21), (128, 104, 10, 20)], SKIN_D, 8)
    head = m.egg((128, 78, 20), (39, 34, 38), SKIN, 12, 7)
    m.ball((128, 90, 44), (30, 19, 20), SKIN_L, 10, 5)
    eyes(m, 128, 72, 52, 21, 16, tilt=24)
    m.tube([(128 + 25 * u, 97 - 5 * abs(u) ** 2 * -1, 61 - 12 * abs(u), 3) for u in (-1, -.5, 0, .5, 1)], '#35611f', 4)
    fang(m, 116, 98, 62, 8, 9)
    fang(m, 140, 98, 62, 8, 9)
    # The helmet: a striped limpet.
    m.lathe(128, [(18, 0), (20, 6), (34, 24), (50, 40), (56, 44), (56, 0)], lambda i, j: HELM if j % 2 else HELM_D, 14, 14, .95)
    m.part('tie')
    lure(m, 128, 26, 16, 0.9, 1, 0.5)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{k}')
        m.tube([(128 + s * 44, 138, 12, 15), (128 + s * 70, 150, 24, 14), (128 + s * 88, 160, 34, 12)], SKIN, 7)
        if s < 0:
            shellback(m, 128 + s * 92, 160, 44, 36, 20, True)  # his shield
        else:
            m.ball((128 + s * 92, 162, 38), (18, 17, 16), SKIN_L, 8, 5)
            for d in (-9, 0, 9):
                m.ball((128 + s * 94 + d, 172 - abs(d) * .3, 50), (4.6, 5, 5), PLATE, 5, 3)
        m.part(f'leg_{k}')
        m.tube([(128 + s * 26, 192, 4, 19), (128 + s * 32, 220, 8, 16)], SKIN, 7)
        m.ball((128 + s * 34, 232, 16), (20, 9, 24), SKIN, 8, 4)
        for d in (-11, 0, 11):
            m.ball((128 + s * 34 + d, 235, 38 - abs(d) * .3), (4.6, 4.6, 5), PLATE, 5, 3)
    m.part('tail')
    spike(m, (128, 200, -34), (128, 218, -66), 12, SKIN_D, 6)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=3, lean=7, stride=34, arms=22, tail=16))
