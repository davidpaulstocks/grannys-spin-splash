"""The golden football: polished gold with twelve darker five-sided patches and raised seams running between them. It turns as it goes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403
from mathutils import Vector  # noqa: E402

GOLD_, PATCH, SEAM = '#f2bf49~gold', '#b67a24~gold', '#ffe49a~gold'
C, R = Vector((128, 128, 0)), 114.0
G = (1 + math.sqrt(5)) / 2
m = Creature('golden_football').part('body')
m.ball(tuple(C), (R, R, R), GOLD_, 16, 10)
hubs = [Vector(v).normalized() for a in (-1, 1) for b in (-1, 1) for v in ((0, a, b * G), (a, b * G, 0), (b * G, 0, a))]
tilt = math.radians(20)
hubs = [Vector((h.x, h.y * math.cos(tilt) - h.z * math.sin(tilt), h.y * math.sin(tilt) + h.z * math.cos(tilt))) for h in hubs]
near = lambda a: [b for b in hubs if 0 < (a - b).length < 1.2]
corner = lambda a, b: (a * 2 + b).normalized()
at = lambda d, r: tuple(C + d * r)
for a in hubs:
    around = near(a)
    u = (around[0] - a * around[0].dot(a)).normalized()
    w = a.cross(u)
    around.sort(key=lambda b: math.atan2(b.dot(w), b.dot(u)))
    ring = [corner(a, b) for b in around]
    m.rings([[at((d * 0.92 + a * 0.08).normalized(), R - 6) for d in ring], [at((d * 0.92 + a * 0.08).normalized(), R + 2.6) for d in ring], [at(a, R + 3.4)]], PATCH)
    for b in near(a):  # the seam from this patch to the next
        if hubs.index(a) < hubs.index(b):
            m.tube([(*at(corner(a, b), R + 0.5), 3.2), (*at(corner(b, a), R + 0.5), 3.4)], SEAM, 4)
finish(m)
