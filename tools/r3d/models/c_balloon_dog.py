"""A blue balloon dog."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

BLUE_, DEEP = '#5cb0e8', '#3f8fcf'
m = Singer('balloon_dog').part('body')


def sausage(a, b, r, colour=BLUE_, shine=True):
    """One blown length from a to b, pinched at its ends."""
    A, B = Vector(a), Vector(b)
    m.tube([(*A.lerp(B, t), r * q) for t, q in ((0.0, 0.3), (0.14, 0.82), (0.5, 1.0), (0.86, 0.82), (1.0, 0.3))], colour, 6)
    if shine:
        q = A.lerp(B, 0.35)
        m.ball((q.x - r * 0.4, q.y - r * 0.35, q.z + r * 0.82), (r * 0.2, r * 0.34, r * 0.16), '#e6f7ff', 5, 3)


# Facing the eye: head and chest toward it, rump behind.
sausage((128, 154, 44), (128, 150, -66), 27, BLUE_, False)
sausage((128, 150, 46), (128, 96, 58), 24)
for s in (-1, 1):
    sausage((128 + s * 20, 152, 42), (128 + s * 32, 242, 50), 22)
    sausage((128 + s * 20, 152, -60), (128 + s * 34, 240, -66), 21, DEEP, False)
m.ball((128, 74, 64), (33, 30, 30), BLUE_, 8, 6)
head = Egg((128, 74, 64), (33, 30, 30))
m.tube([(128, 84, 80, 16), (128, 88, 106, 20), (128, 90, 122, 10)], BLUE_, 7)
m.ball((128, 86, 130), (7, 7, 6), DEEP, 6, 3)
m.eyes(head, ((113, 66), (143, 66)), 10, (0, 1), 0.6)
m.smile(Egg((128, 90, 106), (21, 20, 20)), 128, 97, 12, 5, '#1d4f80', 2.2)
m.gape(Egg((128, 90, 106), (21, 20, 20)), 128, 102, 10, 7, False, 'hit_face')
for s, n in ((-1, 'ear_l'), (1, 'ear_r')):
    m.limb(n, 128 + s * 16, 56, 52)
    sausage((128 + s * 15, 56, 52), (128 + s * 42, 8, 44), 19, BLUE_)
m.limb('tail', 128, 140, -72)
sausage((128, 142, -74), (128, 78, -104), 15, DEEP, False)
m.tube([(128, 78, -104, 4), (128, 64, -108, 3)], DEEP, 4)
finish(m)
