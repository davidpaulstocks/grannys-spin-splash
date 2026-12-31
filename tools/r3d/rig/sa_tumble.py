"""Tumbleweed Ted, a fodder roller: a ball of dry twigs that turns under his own scowl. Run: blender -b --python sa_tumble.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

TWIG, TWIG_LT, TWIG_DK, CORE = '#e2b678', '#f6d9a0', '#a86c44', '#8f5a3c'
C, R = (128, 142, 0), 82
BONES = {
    'body': ((128, 226, 0), (128, 142, 0), None),
    'ball': ((128, 142, 0), (128, 80, 0), 'body'),
    'top': ((128, 142, 60), (128, 90, 60), 'body'),
    'tie': ((128, 168, 80), (128, 220, 84), 'top'),
}


def hoop(m, tilt, turn, r, wob, n, thick, colour, sides=3):
    """One long twig wound right round the ball: a great circle, tilted and turned, wandering in and out."""
    pts = []
    ct, st, cu, su = math.cos(tilt), math.sin(tilt), math.cos(turn), math.sin(turn)
    for j in range(n):
        a = TAU * j / n
        k = r * (1 + wob * math.sin(a * 3 + turn * 5))
        x, y, z = math.cos(a) * k, math.sin(a) * k * ct, math.sin(a) * k * st
        pts.append((C[0] + x * cu + z * su, C[1] + y, C[2] - x * su + z * cu, thick))
    m.tube(pts, colour, sides, 1.0, True)


def build():
    m = RigModel('sa_tumble')
    m.part('ball')
    m.ball(C, (R * 0.84, R * 0.84, R * 0.84), CORE, 10, 6)
    for k in range(22):
        hoop(m, 0.35 + k * 1.13, k * 0.77, R * (0.9 + 0.09 * (k % 4) / 3), 0.05, 11, 5.4 - (k % 3) * 0.7, (TWIG, TWIG_LT, TWIG_DK)[k % 3])
    # Broken ends sticking out all round.
    gold = math.pi * (3 - math.sqrt(5))
    for i in range(14):
        ny = 1 - 2 * (i + 0.5) / 14
        q = math.sqrt(1 - ny * ny)
        d = (math.cos(i * gold) * q, ny, math.sin(i * gold) * q)
        a = [C[t] + d[t] * R * 0.9 for t in range(3)]
        b = [C[t] + d[t] * R * 1.14 + (4, -6, 3)[t] for t in range(3)]
        e = [C[t] + d[t] * R * (1.3 + 0.1 * (i % 3)) + (12, -4, -6)[t] for t in range(3)]
        m.tube([(*a, 3.6), (*b, 2.8), (*e, 1)], (TWIG, TWIG_DK, TWIG_LT)[i % 3], 3)
    m.part('top')
    # The scowl rides in front and never turns over.
    eyes(m, 128, 122, 74, 25, 19, look=(0, 3), tilt=24)
    m.part('tie')
    kerchief(m, 128, 144, 84, 54, 62, 0.42)
    return m


def tumble(p, busy):
    if busy == 1:
        return dict(ball=(360 * p, 0, 0))
    return dict(ball=(bend(p, 16), 0, bend(p, 6)))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=12, lean=3, own=tumble, over_the_top=0.5, throw=(
        dict(body=(-10, 0, 0, 0, 0, -3), ball=(-90, 0, 0)), dict(body=(10, 0, 0, 0, -4, 5), ball=(120, 0, 0), tie=(40, 0, 0)))))
