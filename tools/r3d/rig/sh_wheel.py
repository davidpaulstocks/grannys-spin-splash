"""Hard-a-Lee, a roller: the ship's wheel, off on a course of its own. The rim turns; the face in the hub never does. Run: blender -b --python sh_wheel.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 132, 0), (128, 90, 0), None),
    'rim': ((128, 132, 0), (128, 40, 0), 'body'),
    'top': ((128, 132, 16), (128, 90, 24), 'body'),
}
C = (128, 132)


def build():
    m = BossModel('sh_wheel')
    m.part('rim')
    at = lambda a, r, z=0.0: (C[0] + math.sin(a) * r, C[1] - math.cos(a) * r, z)
    n = 24
    m.tube([(*at(TAU * j / n, 82), 10.5) for j in range(n)], lambda i, j: WOOD_LT if j in (0, 5) else (WOOD_DK if i % 3 == 0 else WOOD_), 6, 1.0, True)
    m.tube([(*at(TAU * j / n, 82, 9.6), 3.4) for j in range(n)], GOLD_, 3, 1.0, True)
    for k in range(8):
        a = TAU * k / 8
        king = k == 0  # the king spoke, bound in red rope, so its turning is seen
        c, d = ('#e8343c', '#a81f34') if king else (WOOD_, WOOD_LT)
        m.tube([(*at(a, 40), 6.6), (*at(a, 76), 6)], c, 5)
        m.tube([(*at(a, 90), 5), (*at(a, 104), 8.4), (*at(a, 114), 7.4), (*at(a, 118), 2)], d, 5)
    m.part('top')
    on = m.egg((C[0], C[1], 14), (55, 55, 34), WOOD_LT, 14, 7)
    m.tube([(*at(TAU * j / 14, 52, 12), 6) for j in range(14)], GOLD_, 4, 1.0, True)
    eyes(m, 128, 122, 42, 22, 18, tilt=26)
    grin(m, on, 128, 154, 32, 18, 5, 1.6, 0.12)
    m.ball((128, 138, 50), (8, 7, 7), RED_, 7, 4)
    bandana(m, 128, 94, 14, 42, 30, 8, 38, 1)
    return m


def wheel(p, busy):
    # A quarter turn a cycle (the spokes are eight alike, but for one) while it rolls; at rest it only rocks.
    return dict(rim=(0, 360 * p, 0)) if busy == 1 else dict(rim=(0, bend(p, 16 if busy == 0 else 40), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=3, lean=4, arms=0, own=wheel, over_the_top=0.7, throw=(
        dict(body=(-12, -10, 0, 3, 2, 2), rim=(0, -80, 0), top=(-10, 0, 0)),
        dict(body=(14, 12, 0, -3, -6, 0), rim=(0, 80, 0), top=(12, 0, 0)))))
