"""The golden cricket ball: a polished gold ball with a raised seam of six rows of stitches round its middle, two quarter seams and a maker's star. It turns as it goes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403
from mathutils import Vector  # noqa: E402

GOLD_, DEEP, THREAD = '#f2bf49~gold', '#c98a2b~gold', '#fff3c9~gold'
C, R = Vector((128, 128, 0)), 114.0
m = Creature('golden_cricket_ball').part('body')
m.ball(tuple(C), (R, R, R), GOLD_, 14, 9)
# The seam's plane leans, so it reads as a swept line across the front.
N = Vector((0.42, 0.86, 0.3)).normalized()
U = N.cross(Vector((0, 0, 1))).normalized()
W = N.cross(U)


def on(a, off, r):
    """A point on the ball at angle `a` along the seam, `off` radians to one side of it."""
    d = (U * math.cos(a) + W * math.sin(a)) * math.cos(off) + N * math.sin(off)
    return tuple(C + d * r)


n = 22
ring = lambda off, r: [(*on(2 * math.pi * i / n, off, r), 3.4) for i in range(n + 1)]
m.tube(ring(0.0, R + 0.4), DEEP, 4)
for off in (0.075, -0.075):
    m.tube(ring(off, R - 0.2), DEEP, 3)
k = 12
for i in range(k):  # the stitches, a short thread each side
    a = 2 * math.pi * i / k
    for s in (1, -1):
        m.tube([(*on(a - 0.02, s * 0.03, R + 1.6), 2.6), (*on(a + 0.02, s * 0.12, R + 1.0), 2.6)], THREAD, 3)
for s in (1, -1):  # the quarter seams over each half
    arc = [math.radians(20 + 14 * j) for j in range(11)]
    m.tube([(*(tuple(C + (U * math.cos(t) + N * s * math.sin(t)) * (R + 0.2))), 2.4) for t in arc if 0.3 < math.sin(t)], DEEP, 3)
finish(m)
