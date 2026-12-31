"""Whacker: a willow bat that does its own hitting, rubber grip for a topknot, a chip out of its shoulder. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

GRIP, GRIP_DK = '#ef5f96~rubber', '#c93f78~rubber'
BONES = {
    'body': ((128, 212, 0), (128, 150, 0), None),
    'handle': ((128, 76, 0), (128, 40, 0), 'body'),
    'tipp': ((128, 40, 0), (128, 4, 0), 'handle'),
    'arm_l': ((86, 142, 6), (56, 172, 20), 'body'),
    'arm_r': ((170, 142, 6), (200, 172, 20), 'body'),
    'leg_l': ((108, 208, 0), (100, 246, 14), 'body'),
    'leg_r': ((148, 208, 0), (156, 246, 14), 'body'),
}


class Blade:
    """The face of the blade: a shallow bow."""

    def front(self, x, y, out=0.0):
        return (x, y, 17 - ((x - 128) / 46) ** 2 * 4 + out)


def build():
    m = BossModel('cr_bat')
    m.part('body')
    rows = []
    for y, w, z in ((70, 8, 9), (76, 14, 11), (90, 36, 14), (100, 46, 16), (150, 47, 17), (200, 46, 17), (212, 40, 15), (217, 24, 9)):
        c = min(6.0, w * 0.4)
        ring = [(-w + c, z - 1), (0, z + 2), (w - c, z - 1), (w, z - c), (w, -z + c), (w - c, -z), (0, -z - 13), (-w + c, -z), (-w, -z + c), (-w, z - c)]
        rows.append([(128 + x, y, q) for x, q in ring])
    m.rings(rows, lambda i, j: WILLOW_LT if j in (0, 1) else (WILLOW_DK if j in (5, 6) else WILLOW))
    on = Blade()
    for x, a, b in ((100, 108, 196), (158, 104, 200), (113, 190, 208), (145, 186, 210)):  # the willow's grain
        m.tube([(*on.front(x, a, -0.4), 1.5), (*on.front(x + 2, (a + b) / 2, -0.2), 1.7), (*on.front(x, b, -0.4), 1.4)], WILLOW_DK, 4)
    cross_eyes(m, on, 124, 20.5, 14.5, tilt=24)
    grin(m, on, 128, 156, 32, 18, 5, 1.8, 0.16)
    m.box((128, 190, 17), (78, 13, 6), CLUB, 0)  # a sponsor's band, and cherries from last week's innings
    m.box((128, 190, 19), (78, 4, 5), CLUB_LT, 0)
    for x, y, r in ((157, 110, 7), (99, 178, 6)):
        m.ball(on.front(x, y, -1), (r, r * 0.9, 2.6), CHERRY, 7, 3)
    for s in (-1, 1):  # tape on the toe
        m.box((128 + s * 30, 208, 13), (18, 8, 10), PAD, 0)
    m.part('handle')
    m.tube([(128, 80, 0, 9.5), (128, 58, 0, 10.5), (128, 38, 0, 11)], lambda i, j: GRIP, 9)
    for y in (46, 57, 68):
        m.lathe(128, [(y - 3, 11), (y, 12.6), (y + 3, 11)], GRIP_DK, 9)
    m.part('tipp')
    m.tube([(128, 42, 0, 11), (128, 26, 0, 11.5), (128, 12, 0, 12)], GRIP, 9)
    for y in (22, 33):
        m.lathe(128, [(y - 3, 11.4), (y, 13), (y + 3, 11.4)], GRIP_DK, 9)
    m.ball((128, 9, 0), (15, 7, 15), GRIP_DK, 9, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        X = lambda d: 128 + s * d
        limbs(m, s, n, X(44), 140, 6, 28, WILLOW_DK, PAD, 7, 14)
        for k in range(3):  # a batting glove's sausage fingers
            m.tube([(X(62 + k * 9), 172 - k * 2, 34, 5.4), (X(64 + k * 9), 186 - k * 3, 32, 5)], (CLUB, PAD_DK, CLUB)[k], 5)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        pad_leg(m, s, 128 + s * 21, 128 + s * 27, 208, 249, WILLOW_DK, 1.0)
    return m


def clips():
    kin = {'handle': (8, 8, 0, .15), 'tipp': (14, 14, 0, 0)}
    c = walkers(kin, lean=9, stride=40, rise=4, swing=36, arms=10, roll=8, head=False, strike=once(18, [
        (0, {}),
        (6, dict(body=(-34, 0, 24, 0, 4, 0), handle=(-14, 0, 0), tipp=(-22, 0, 0), arm_l=(-20, 70, 0), arm_r=(-20, -90, 0))),
        (9, dict(body=(56, 0, -16, 0, -4, 1), handle=(20, 0, 0), tipp=(34, 0, 0), arm_l=(40, 40, 0), arm_r=(40, -40, 0), leg_l=(-40, 0, 0), leg_r=(-50, 0, 0))),
        (13, dict(body=(16, 0, 0), handle=(-10, 0, 0), tipp=(-16, 0, 0))),
        (18, {}),
    ]))
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
