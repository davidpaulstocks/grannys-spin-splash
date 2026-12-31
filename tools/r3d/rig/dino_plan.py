"""What Dinosaur Valley's gang share (docs/WORLD_DINO_2026-12-30.md): a cave-dweller's red spotted hide pinned with a little bone, three-toed feet with
pale claws, bones, spots and cracked eggshell. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py). Drawn in picture pixels
(256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

HIDE, HIDE_D, HIDE_L, DOT = '#d9363e', '#a3222f', '#f06a5e', '#5c1f3a'
BONE, BONE_D, BONE_L = '#f6ecd2', '#d2bf98', '#fffaf0'
CLAW, MAW, TONGUE_ = '#fff3d6', '#5a2034', '#ef7f92'
TAU = 2 * math.pi


def bone(m, a, b, r=4.0, colour=BONE, sides=5):
    """A cartoon bone from a to b: a shaft and two knuckles at each end."""
    m.tube([(*a, r), (*b, r)], colour, sides)
    d = Vector(b) - Vector(a)
    n = Vector((-d.y, d.x, 0)).normalized() * r * 0.95
    for at in (a, b):
        for k in (-1, 1):
            m.ball((at[0] + n.x * k, at[1] + n.y * k, at[2]), r * 1.45, colour, 5, 3)


def hide(m, x, y, z, w, drop, band=True, depth=0.9, bow=0.36, pin=True):
    """The gang's red hide: a strap round the neck and a spotted bib with a torn hem, pinned by a bone at its knot."""
    if band:
        n = 9
        m.tube([(x + math.sin(TAU * j / n) * w, y, z + math.cos(TAU * j / n) * w * depth, 5) for j in range(n)], HIDE_D, 5, 1.0, True)
        z += w * depth
    n, rows = 8, (0.0, 0.5, 1.0)
    hem = (0.6, 0.98, 0.72, 1.1, 0.84, 1.14, 0.74, 1.0, 0.62)

    def at(i, v):
        k = i / n * 2 - 1
        return (x + k * w * (1 - 0.22 * v), y - 2 + drop * v * (hem[i] if v > 0.9 else 0.86), z + 5 - bow * w * k * k + 2.6 * math.sin(v * 3))
    verts = [at(i, v) for v in rows for i in range(n + 1)]
    verts += [(a, b, c - 5) for a, b, c in verts]
    q, half, f, col = n + 1, (n + 1) * 3, [], []
    for r in range(2):
        for i in range(n):
            a = r * q + i
            f += [(a, a + q, a + q + 1, a + 1), (half + a, half + a + 1, half + a + q + 1, half + a + q)]
            col += [HIDE_L if r == 0 else HIDE, HIDE_D]
        a, b = r * q, r * q + n
        f += [(a, half + a, half + a + q, a + q), (b, b + q, half + b + q, half + b)]
        col += [HIDE_D, HIDE_D]
    for i in range(n):
        a, b = i, half - q + i
        f += [(a, a + 1, half + a + 1, half + a), (b, half + b, half + b + 1, b + 1)]
        col += [HIDE_L, HIDE_D]
    m._add(verts, f, col)
    for i, v, s in ((2, 0.36, 0.11), (6, 0.42, 0.1), (3, 0.72, 0.08), (5, 0.7, 0.12)):
        px, py, pz = at(i, v)
        m.ball((px, py, pz + 0.8), (w * s, w * s * 0.8, 1.8), DOT, 6, 2)
    if pin:
        bone(m, (x - w * 0.42, y - 3, z + 8), (x + w * 0.42, y + 2, z + 8), 3.6)


def foot(m, x, y, z, s, colour, k=1.0, claw=CLAW, toes=3, pads=True):
    """A three-toed foot standing at (x, y), a pale claw on every toe. `pads` False: a stump with claws."""
    m.ball((x, y - 6 * k, z + 6 * k), (15 * k, 9.5 * k, 18 * k), colour, 7, 4)
    for i in range(toes):
        d = i - (toes - 1) / 2
        if pads:
            m.ball((x + d * 9.6 * k, y - 3.6 * k, z + (22 - 3 * abs(d)) * k), (6 * k, 6 * k, 8 * k), colour, 5, 3)
        m.ball((x + d * 10.4 * k, y - 1.6 * k, z + (29 - (0 if pads else 5) - 3 * abs(d)) * k), (3.8 * k, 3.6 * k, 5.6 * k), claw, 4, 3)


def spots(m, on, all_, colour, out=-0.6):
    """Flat spots lying on an egg: (x, y, r) in the picture."""
    for x, y, r in all_:
        m.ball(on.front(x, y, out), (r, r * 0.9, 2.2), colour, 7, 2)


def spike(m, root, tip, r, colour, sides=5, flat=1.0):
    """A soft cone: a horn, a plate, a claw."""
    a, b = Vector(root), Vector(tip)
    d = (b - a).normalized()
    u = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((0, 1, 0))).normalized()
    w = d.cross(u) * flat
    ring = lambda at, k: [tuple(at + (u * math.cos(TAU * j / sides) + w * math.sin(TAU * j / sides)) * k) for j in range(sides)]
    m.rings([[tuple(a - d * r * 0.3)], ring(a, r), ring(a + (b - a) * 0.55, r * 0.62), [tuple(b)]], colour)


def leaf(m, root, tip, wide, colour, lift=2.0):
    """One small leaf, a thin pointed blade from root to tip."""
    a, b = Vector(root), Vector(tip)
    d = (b - a).normalized()
    side = d.cross(Vector((0, 0, 1)))
    side = (side if side.length > 0.2 else d.cross(Vector((0, 1, 0)))).normalized() * wide
    up = side.normalized().cross(d) * lift
    c = a + (b - a) * 0.42
    m.raw([tuple(v) for v in (a, c + side, b, c - side, c + up, c - up)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], colour)


def cracked(m, at, r, cut, zig, colour, inside, n=16, lower=True, turns=5):
    """Half an eggshell with a jagged rim: the part under (or over) height `cut`, hollow, its broken edge `zig` px deep."""
    cx, cy, cz = at
    rx, ry, rz = r
    end = math.acos(max(-1.0, min(1.0, (cut - cy) / ry)))  # 0 is the foot
    rows = []

    def ring(t, k, jag=0.0):
        s = math.sin(t) * k
        return [(cx + math.sin(TAU * j / n) * rx * s, cy + math.cos(t) * ry * k + (jag if j % 2 else -jag), cz + math.cos(TAU * j / n) * rz * s) for j in range(n)]
    pole = (cx, cy + ry * (1 if lower else -1), cz)
    span = (lambda q: end * q) if lower else (lambda q: math.pi - (math.pi - end) * q)
    rows = [[pole], *[ring(span(q / turns), 1) for q in range(1, turns)], ring(span(1), 1, zig), ring(span(1), 0.9, zig), [(cx, cut + (12 if lower else -12), cz)]]
    m.rings(rows, lambda i, j: inside if i > turns else colour)
