"""Buckles, the Bunch's sneak: a seat belt gone wild, creeping on its own coils with a buckle that bites. Run: blender -b --python ca_belt.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

STRAP, STRAP_DK, STITCH = '#c93a68', '#972650', '#ffd3dc'
HEAD = '#7683b8'
BONES = {
    'body': ((128, 230, 0), (128, 196, 0), None),
    'neck': ((128, 206, -20), (128, 150, 0), 'body'),
    'top': ((128, 112, 10), (128, 80, 40), 'neck'),
    'jaw': ((128, 118, 0), (128, 132, 60), 'top'),
    'tie': ((128, 146, 24), (128, 184, 28), 'neck'),
    'tail': ((190, 226, -30), (236, 216, -40), 'body'),
}


def ribbon(m, pts, wide, colour, edge, thick=5.0):
    """A flat strap along `pts` of (x, y, z, tilt degrees): its width across the way, lying on its side by `tilt` (0: standing on edge)."""
    ps = [Vector(p[:3]) for p in pts]
    n = len(ps)
    rows = []
    for i, p in enumerate(pts):
        d = (ps[min(i + 1, n - 1)] - ps[max(i - 1, 0)]).normalized()
        side = d.cross(Vector((0, 1, 0)))
        side = side.normalized() if side.length > 0.1 else Vector((1, 0, 0))
        up = side.cross(d).normalized()
        t = math.radians(p[3])
        u = up * math.cos(t) + side * math.sin(t)
        w = side * math.cos(t) - up * math.sin(t)
        rows.append((ps[i], u * wide / 2, w * thick / 2))
    v, f, c = [], [], []
    for o, u, w in rows:
        v += [tuple(o + u + w), tuple(o + u * .72 + w), tuple(o - u * .72 + w), tuple(o - u + w), tuple(o - u - w), tuple(o - u * .72 - w), tuple(o + u * .72 - w), tuple(o + u - w)]
    for i in range(n - 1):
        for j in range(8):
            a, b = i * 8 + j, i * 8 + (j + 1) % 8
            f.append((a, b, b + 8, a + 8))
            c.append(colour if j in (1, 5) else edge)
    f += [tuple(range(8)), tuple(range(8 * n - 1, 8 * n - 9, -1))]
    c += [edge, edge]
    m.raw(v, f, c)


def build():
    m = RigModel('ca_belt')
    m.part('body')
    # Two turns of strap standing on edge, one inside the other.
    for r, y, a0, a1, w in ((70, 224, -0.2, 6.0, 32), (48, 212, 1.2, 7.2, 40)):
        pts = [(128 + math.sin(a0 + (a1 - a0) * i / 16) * r, y - i * 0.5, math.cos(a0 + (a1 - a0) * i / 16) * r * 0.86, 14) for i in range(17)]
        ribbon(m, pts, w, STRAP, STRAP_DK)
    m.lathe(128, [(196, 0), (200, 30), (226, 40), (238, 34), (238, 0)], STRAP_DK, 12)
    m.part('neck')
    # The strap rises flat to the eye, like a cobra.
    up = spline([(128, 214, -20, 90), (128, 190, -10, 90), (128, 162, 6, 90), (128, 132, 6, 90), (128, 108, 4, 90)], 8)
    v = []
    wide = [36, 36, 40, 48, 54, 54, 46, 38, 32]
    for (x, y, z, _), w in zip(up, wide):
        v += [(x - w / 2 * k, y, z + (abs(k) < 1) * 3.4) for k in (-1, -.76, .76, 1)] + [(x + w / 2 * k, y, z - 5) for k in (1, .76, -.76, -1)][::-1]
    f, c = [], []
    for i in range(len(up) - 1):
        for a, b, q in ((0, 1, STRAP_DK), (1, 2, STRAP), (2, 3, STRAP_DK), (3, 7, STRAP_DK), (7, 6, STRAP_DK), (6, 5, STRAP_DK), (5, 4, STRAP_DK), (4, 0, STRAP_DK)):
            f.append((i * 8 + a, i * 8 + b, i * 8 + 8 + b, i * 8 + 8 + a))
            c.append(q)
    e = 8 * (len(up) - 1)
    f += [(0, 4, 5, 6, 7, 3, 2, 1), (e, e + 1, e + 2, e + 3, e + 7, e + 6, e + 5, e + 4)]
    c += [STRAP_DK, STRAP_DK]
    m.raw(v, f, c)
    for k in (-1, 1):
        for i in range(1, 8, 2):
            (x, y, z, _), w = up[i], wide[i]
            (x2, y2, z2, _), w2 = up[i + 1], wide[i + 1]
            m.strip((x + k * w * .3, y, z + 3.8), (x2 + k * w2 * .3, y2, z2 + 3.8), 2.2, STITCH, 1)
    m.part('top')
    # The buckle for a head: its red button a snout, chrome teeth, eyes on top.
    m.box((128, 88, 26), (74, 40, 76), HEAD, 9)
    m.box((128, 80, 60), (50, 22, 14), PRESS, 5)
    m.box((128, 108, 28), (56, 4, 60), MAW, 0)
    for s in (-1, 1):
        m.tube([(128 + s * 38, 92, -4, 3), (128 + s * 38, 92, 52, 3)], CHROME, 5)
        m.ball((128 + s * 24, 60, 22), (20, 20, 18), HEAD, 9, 5)
        eye(m, 128 + s * 24, 57, 35, 16.5, s, tilt=24)
    fangs(m, 128, 107, 60, 62, 5, 17, 3, CHROME_LT)
    m.part('jaw')
    # The tongue that clicks in: a chrome plate with its slot.
    m.box((128, 121, 28), (62, 8, 70), CHROME, 3)
    m.box((128, 116.5, 32), (34, 3, 28), MAW, 0)
    m.tube([(128, 118, 40, 5), (128, 116, 74, 5), (120, 118, 92, 3)], TONGUE, 6, 0.6)
    fangs(m, 128, 119, 62, 52, 4, -11, 0, CHROME_LT)
    m.part('tie')
    bow(m, 128, 150, 22, 0.86)
    m.part('tail')
    ribbon(m, [(186, 226, -26, 14), (206, 222, -38, 10), (222, 208, -40, 4), (226, 186, -34, 0)], 26, STRAP, STRAP_DK)
    m.box((226, 178, -33), (22, 22, 12), CHROME, 3)
    return m


def creep(p, busy):
    k = (1, 1.7, 1.3)[busy]
    return dict(neck=(bend(p, 7 * k, .1), bend(p, 9 * k), bend(p, 10 * k, .25)), jaw=(10 + 10 * k * max(0.0, bend(2 * p, 1)), 0, 0), top=(-bend(p, 9 * k, .1), -bend(p, 9 * k, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=3, lean=2, tail=26, own=creep, over_the_top=0.7, throw=(
        dict(neck=(-36, 0, 0), top=(-10, 0, 0), jaw=(44, 0, 0), tail=(0, -30, 0)),
        dict(neck=(52, 0, 0, 0, -5, 0), top=(-30, 0, 0), jaw=(4, 0, 0), tail=(0, 30, 0))),
        extra=lambda n: dict(neck=(-14, 0, 0, 0, 0, 0), jaw=(30, 0, 0)) if n in ('fall', 'hit') else {}))
