"""What the Jungle's gang share (docs/WORLD_JUNGLE_2026-12-30.md): Grumbo's vine garland with one hot pink flower, leaves, flower, paws. Eyes, teeth, limbs and
the bending clips are the Office's plan (office_plan.py). Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

VINE, VINE_DK, LEAF_LT = '#a6dc3e', '#5f9a2c', '#cdf06a'
PETAL, PETAL_DK, POLLEN = '#ff5fa8', '#e03a86', '#ffd84a'
TAU = 2 * math.pi


def leaf(m, root, tip, wide, colour, up=(0, 0, 1), swell=0.42, fat=0.16):
    """One flat leaf from `root` to `tip`, `wide` across at `swell` of its length, its face toward `up`. Eight triangles."""
    a, b, n = Vector(root), Vector(tip), Vector(up).normalized()
    d = b - a
    side = d.cross(n).normalized() * wide / 2
    mid = a + d * swell
    lift = side.cross(d).normalized() * wide * fat
    pts = [a, mid + side, b, mid - side, mid + lift, mid - lift]
    m.raw([tuple(p) for p in pts], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], colour)


def flower(m, x, y, z, r, petal=PETAL, heart=POLLEN, face=(0, 0, 1), dark=PETAL_DK):
    """A five-petalled flower facing `face`."""
    n = Vector(face).normalized()
    u = n.cross(Vector((0, 1, 0)))
    u = u.normalized() if u.length > 0.1 else Vector((1, 0, 0))
    w = n.cross(u)
    c = Vector((x, y, z))
    for k in range(5):
        a = TAU * k / 5
        out = u * math.sin(a) - w * math.cos(a)
        leaf(m, c, c + out * r + n * r * 0.18, r * 0.98, petal if k % 2 else dark if k == 4 else petal, n, 0.62, 0.2)
    m.ball(tuple(c + n * r * 0.2), (r * 0.3, r * 0.3, r * 0.26), heart, 6, 3)


def garland(m, x, y, z, w, depth=0.8, thick=5.5, at=0.5, r=17, leaves=6, sag=6.0):
    """The gang's mark: two vines twisted round the neck, leaves standing out of them and a pink flower at the front. `at`: how far round to one side it sits."""
    n = 12
    for q, c in ((0, VINE), (1, VINE_DK)):
        m.tube([(x + math.sin(TAU * j / n) * w, y + sag * math.cos(TAU * j / n) + math.sin(TAU * 3 * j / n + q * math.pi) * thick * 0.62, z + math.cos(TAU * j / n) * w * depth + math.cos(TAU * 3 * j / n + q * math.pi) * thick * 0.4, thick * 0.92) for j in range(n)], c, 4, 1.0, True)
    for k in range(leaves):
        a = TAU * (k + 0.5) / leaves
        s, c = math.sin(a), math.cos(a)
        p = (x + s * w, y + sag * c, z + c * w * depth)
        leaf(m, p, (p[0] + s * 9 + (6 if k % 2 else -6), p[1] + (19 if k % 3 else -13), p[2] + c * 12), 12, LEAF_LT if k % 2 else VINE, (s, 0, c))
    a, r = at, r * 1.25
    s, c = math.sin(a), math.cos(a)
    flower(m, x + s * (w + thick), y + sag * c, z + c * (w * depth + thick), r, face=(s, -0.05, c))


def paw(m, x, y, z, r, colour, toe=None, k=1.0):
    """A soft foot with three toes to the front."""
    m.ball((x, y, z), (r, r * 0.62, r * 1.25), colour, 8, 4)
    for d in (-1, 0, 1):
        m.ball((x + d * r * 0.56, y + r * 0.12, z + r * (1.1 - 0.12 * abs(d))), (r * 0.34 * k, r * 0.36 * k, r * 0.36 * k), toe or colour, 5, 3)


def mouth(m, x, y, z, w, h, dark='#5c1f38', tongue='#ff7f96', bow=0.0):
    """An open mouth lying on the front of a face."""
    m.ball((x, y, z), (w, h, 6), dark, 10, 4)
    m.ball((x, y + h * 0.42, z + 3.5), (w * 0.56, h * 0.42, 4), tongue, 7, 3)
