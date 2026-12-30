"""Petty Cash, the carrier: a green cash tin legging it with the coffee money, its lid flapping. Run: blender -b --python of_cash.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

TIN, TIN_DK, TIN_LT = '#3f8a63', '#2b6349', '#62ab80'
COIN, COIN_DK = '#ffcf4a~gold', '#d99a2b~gold'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 126, -44), (128, 110, 40), 'body'),
    'gold': ((128, 130, 0), (128, 100, 0), 'body'),
    'arm_l': ((66, 160, 10), (34, 186, 26), 'body'),
    'arm_r': ((190, 160, 10), (222, 186, 26), 'body'),
    'leg_l': ((102, 204, 0), (100, 236, 8), 'body'),
    'leg_r': ((154, 204, 0), (156, 236, 8), 'body'),
}


def coin(m, at, r, turn):
    m.turned(at, turn, [(-3, 0), (-3, r * 0.9), (-1.6, r), (1.6, r), (3, r * 0.9), (3, 0)], lambda i, j: COIN_DK if i == 2 else COIN)


class Tin(RigModel):
    def turned(self, at, axis, rows, colour, segs=11):
        o, d = Vector(at), Vector(axis).normalized()
        u = d.cross(Vector((0, 1, 0.01))).normalized()
        w = d.cross(u)
        self.rings([[tuple(o + d * t)] if r <= 0 else
                    [tuple(o + d * t + (u * math.cos(a) + w * math.sin(a)) * r) for a in (2 * math.pi * j / segs for j in range(segs))]
                    for t, r in rows], colour)


def build():
    m = Tin('of_cash')
    m.part('body')
    m.box((128, 168, 0), (130, 82, 92), TIN, 7)
    m.box((128, 130, 0), (136, 9, 98), TIN_DK, 3)
    m.box((128, 206, 0), (134, 8, 96), TIN_DK, 3)
    # The face on its front, the lock for a nose.
    eyes(m, 128, 154, 47, 26, 13)
    m.ball((128, 168, 49), (10, 10, 6), COIN, 9, 4)
    m.box((128, 171, 55), (3.4, 8, 2), INK, 0)
    m.box((128, 190, 47), (64, 13, 4), '#4a1420', 1.5)
    fangs(m, 128, 184, 51, 60, 7, 8)
    for x in (72, 184):
        for y in (138, 198):
            m.ball((x, y, 46), (4, 4, 3), METAL_LT, 5, 3)
    m.part('gold')
    m.ball((128, 134, 0), (54, 13, 36), COIN_DK, 10, 4)
    for x, y, z, r, a in ((96, 118, 14, 17, (0.4, -0.5, 1)), (130, 112, 20, 19, (-0.1, -0.4, 1)), (160, 119, 12, 16, (-0.5, -0.6, 0.8)), (112, 110, -12, 17, (0.6, -0.3, 0.7)), (148, 108, -10, 16, (-0.3, -0.8, 0.6))):
        coin(m, (x, y, z), r, a)
    m.part('top')
    m.box((128, 106, 0), (134, 26, 96), TIN_LT, 8)
    m.box((128, 119, 0), (138, 7, 100), TIN_DK, 2)
    m.box((128, 108, 49), (22, 18, 6), COIN, 2)
    m.tube([(104, 93, 6, 4.6), (106, 78, 6, 4.6), (150, 78, 6, 4.6), (152, 93, 6, 4.6)], METAL, 6)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 62, 160, 10, 9), (128 + s * 82, 176, 18, 8.5), (128 + s * 92, 188, 26, 8)], RUBBER)
        m.ball((128 + s * 95, 193, 30), (12, 12, 11), WHITE, 8, 4)
        coin(m, (128 + s * 99, 180, 38), 13, (0, -0.2, 1))
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 26, 206, 0, 10), (128 + s * 27, 226, 4, 9)], RUBBER)
        shoe(m, 128 + s * 27, 233, 6, s, '#7a3b32~leather', 1.05)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=34, up=7, lean=10, stride=56, arms=44, own=lambda p, busy: dict(gold=(0, 0, bend(p, 6), 0, 0, (0.4, 2.2, 1)[busy] * abs(bend(2 * p, 1)))), extra=lambda n: dict(gold=(0, 0, 0, 0, 0, 7)) if n in ('fall', 'hit') else {}))
