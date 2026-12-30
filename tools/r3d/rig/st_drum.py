"""Boom Drum: the terrace's bass drum on two stout legs, its skin for a face, beating itself with its own sticks. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

SHELL, SHELL_DK, HOOP, SKIN, WOOD = '#4a7fd0', '#335f9f', '#ffc93c', '#fbf0d8', '#b98250~wood'
CY, R = 118, 82
BONES = {
    'body': ((128, 202, 0), (128, 120, 0), None),
    'arm_l': ((50, 104, 8), (20, 150, 40), 'body'),
    'stick_l': ((20, 150, 40), (50, 110, 76), 'arm_l'),
    'arm_r': ((206, 104, 8), (236, 150, 40), 'body'),
    'stick_r': ((236, 150, 40), (206, 110, 76), 'arm_r'),
    'leg_l': ((102, 194, 0), (94, 242, 14), 'body'),
    'leg_r': ((154, 194, 0), (162, 242, 14), 'body'),
}


class Flat:
    """The drum's skin: flat, a little full in the middle."""

    def front(self, x, y, out=0.0):
        d = math.hypot(x - 128, y - CY) / R
        return (x, y, 50 + 7 * max(0.0, 1 - d * d) + out)


def build():
    m = BossModel('st_drum')
    m.part('body')
    n = 18
    ring = lambda z, r: [(128 + math.sin(TURN * j / n) * r, CY + math.cos(TURN * j / n) * r, z) for j in range(n)]
    m.rings([[(128, CY, -50)], ring(-46, R - 5), ring(-44, R - 3), ring(42, R - 3), ring(46, R - 6), ring(53, R * 0.55), [(128, CY, 57)]],
            lambda i, j: SKIN if i in (0, 4, 5) else (SHELL_DK if j % 3 == 0 else SHELL))
    for z in (-38, 38):
        m.tube([(128 + math.sin(TURN * j / n) * (R + 1), CY + math.cos(TURN * j / n) * (R + 1), z, 7.5) for j in range(n)], HOOP, 5, 1.0, True)
    for j in range(0, 12):  # the cords that pull the hoops together
        a, b = TURN * j / 12, TURN * (j + 0.5) / 12
        m.tube([(128 + math.sin(a) * (R + 2), CY + math.cos(a) * (R + 2), 34, 2.4), (128 + math.sin(b) * (R + 2), CY + math.cos(b) * (R + 2), -34, 2.4)], CREAM, 3)
    on = Flat()
    cross_eyes(m, on, 98, 27, 16, tilt=20)
    grin(m, on, 128, 142, 42, 24, 6, 1.2)
    m.tube([(128 - 50, 62, 48, 3), (128 - 22, 50, 50, 3)], PINK, 4)
    for s in (-1, 1):  # team paint on his cheeks
        for k, col in enumerate((PINK, SKY)):
            m.box((128 + s * 56, 118 + k * 9, 53.5), (20, 7, 2.4), col, 0, (0, 0, s * 8))
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{k}')
        m.tube([(128 + s * 76, 104, 8, 10), (128 + s * 100, 124, 24, 10), (128 + s * 106, 146, 38, 9)], SHELL_DK, 6)
        m.ball((128 + s * 107, 152, 42), (13, 13, 12), CREAM, 8, 5)
        m.part(f'stick_{k}')
        m.tube([(128 + s * 114, 162, 36, 4), (128 + s * 92, 130, 66, 4)], WOOD, 6)
        m.ball((128 + s * 86, 121, 74), (13, 13, 13), '#f2b04a~fur', 8, 5)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{k}')
        leg(m, s, 128 + s * 28, 128 + s * 34, 190, 248, '#33406e', 14, BOOT, 1.25)
    return m


def clips():
    def boom(clip, p):  # left, right, left, right on his own skin
        k = {'idle': 1.0, 'walk': 1.25, 'run': 1.45, 'dizzy': 0.5}[clip]
        q = 2 * p if clip == 'idle' else p
        a, b = max(0.0, sw(q, 1)), max(0.0, sw(q, 1, .5))
        return dict(stick_l=(0, -34 * a * k, 0), arm_l=(-10 * a * k, 22 * a * k, 0), stick_r=(0, 34 * b * k, 0), arm_r=(-10 * b * k, -22 * b * k, 0),
                    body=(0, 0, 0, 0, 0, 0))
    both = once(18, [
        (0, {}),
        (6, dict(body=(-16, 0, 0, 0, 0, 1), arm_l=(-40, 96, 0), arm_r=(-40, -96, 0), stick_l=(0, 30, 0), stick_r=(0, -30, 0))),
        (9, dict(body=(18, 0, 0, 0, -3, -1), arm_l=(26, -14, 0), arm_r=(26, 14, 0), stick_l=(10, -26, 0), stick_r=(10, 26, 0))),
        (11, dict(body=(6, 0, 0, 0, 0, 2), arm_l=(0, 30, 0), arm_r=(0, -30, 0))),
        (18, {}),
    ])
    return walkers({'stick_l': (0, 10, 0, .2), 'stick_r': (0, -10, 0, .2)}, lean=4, stride=32, rise=3.4, swing=6, arms=4, roll=9, head=False, extra=boom, strike=both)


if __name__ == '__main__':
    done(build, BONES, clips())
