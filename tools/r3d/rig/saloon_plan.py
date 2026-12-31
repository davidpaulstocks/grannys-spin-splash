"""What the Wild West's gang share (docs/WORLD_SALOON_2026-12-30.md): Black Bart's red bandana, a cowboy hat, a boot with a spur. Eyes, teeth, limbs and
the bending clips are the Office's plan (office_plan.py). Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

RED_, RED_D, RED_L, DOT = '#d9363e', '#a3222f', '#f06a5e', '#ffe3d2'
BOOT, BOOT_D, SOLE = '#8a4a2c~leather', '#5e2f22~leather', '#3a2430'
ROPE, ROPE_D = '#d9b273', '#a87c44'
TAU = 2 * math.pi


def hat(m, x, y, z, s, colour, band, dark=None, curl=15.0, tall=1.0, segs=14):
    """A cowboy hat sitting at (x, y): the brim's sides curled up, its crown pinched."""
    dark = dark or colour

    def ring(r, dy, up=0.0, pinch=1.0):
        out = []
        for j in range(segs):
            a = TAU * j / segs
            side = abs(math.sin(a)) ** 1.7
            out.append((x + math.sin(a) * r * s, y + (dy - up * side + up * 0.28 * max(0.0, math.cos(a)) ** 2) * s, z + math.cos(a) * r * s * 0.84 * pinch))
        return out
    t = 30 * tall
    rows = [[(x, y - (t - 7) * s, z)], ring(12, -t - 1, 0, 0.72), ring(20, -t + 5, 0, 0.94), ring(23.5, -10), ring(24.5, -2), ring(46, 0, curl), ring(47, 4, curl), ring(24, 5), [(x, y + 4 * s, z)]]
    m.rings(rows, lambda i, j: band if i == 3 else (dark if i >= 6 else colour))


def bandana(m, x, y, z, w, drop, tie=True, depth=0.8, up=8.0):
    """The gang's red bandana: a rolled band round the neck, a kerchief hanging to a point in front with pale spots, a knot behind one ear."""
    n = 10
    m.tube([(x + math.sin(TAU * j / n) * w, y, z + math.cos(TAU * j / n) * w * depth, up * 0.72) for j in range(n)], RED_D, 5, 1.0, True)
    kerchief(m, x, y - up * 0.3, z + w * depth, w * 1.02, drop)
    if tie:
        for k, (dx, dy) in enumerate(((20, -7), (18, 13))):
            m.tube([(x + w * 0.95, y, z + 2, 4), (x + w + dx * 0.6, y + dy * 0.6, z + 2, 6.4), (x + w + dx, y + dy, z, 2)], RED_ if k else RED_L, 5, 0.45)
        m.ball((x + w + 2, y, z + 3), (6.5, 6.5, 6), RED_D, 6, 4)


def kerchief(m, x, y, z, w, drop, bow=0.36, spots=True):
    """The kerchief alone: `w` half as wide, hanging `drop`, wrapped back at its corners by `bow` of its half width."""
    n = 6
    at = lambda k, v: (x + k * w * (1 - v * 0.98), y + drop * v + 5 * k * k * (1 - v), z + 5 - bow * w * k * k * (1 - v) + 2.4 * math.sin(v * 3))
    rows = (0, 0.36, 0.72, 1)
    grid = [[at(i / n * 2 - 1, v) for i in range(n + 1)] for v in rows]
    verts = [p for r in grid for p in r]
    verts += [(a, b, c - 5) for a, b, c in verts]
    k, half = n + 1, (n + 1) * len(rows)
    f, col = [], []
    for r in range(len(rows) - 1):
        for i in range(n):
            a = r * k + i
            f += [(a, a + k, a + k + 1, a + 1), (half + a, half + a + 1, half + a + k + 1, half + a + k)]
            col += [RED_L if r == 0 else RED_, RED_D]
    for i in range(n):
        a, b = i, half - k + i
        f += [(a, a + 1, half + a + 1, half + a), (b, half + b, half + b + 1, b + 1)]
        col += [RED_L, RED_D]
    for r in range(len(rows) - 1):
        a, b = r * k, r * k + n
        f += [(a, half + a, half + a + k, a + k), (b, b + k, half + b + k, half + b)]
        col += [RED_D, RED_D]
    m._add(verts, f, col)
    if spots:
        for kx, v in ((-0.6, 0.18), (0, 0.24), (0.6, 0.18), (-0.36, 0.5), (0.36, 0.5), (0, 0.66)):
            px, py, pz = at(kx, v)
            m.ball((px, py, pz + 0.8), (w * 0.075, w * 0.075, 1.6), DOT, 6, 2)


def boot(m, x, y, z, s, k=1.0, colour=BOOT, spur=True):
    """A cowboy boot standing at (x, y): its shaft, a pointed foot, a heel, a brass spur."""
    m.tube([(x, y - 22 * k, z, 9.6 * k), (x, y - 12 * k, z, 8 * k), (x, y - 3 * k, z + 1, 8.6 * k)], colour, 7)
    m.tube([(x, y - 21 * k, z, 10.4 * k), (x, y - 18 * k, z, 10.2 * k)], BOOT_D, 7)
    m.tube([(x, y - 2 * k, z - 2, 8.6 * k), (x + s * 1.5 * k, y, z + 13 * k, 8 * k), (x + s * 3 * k, y + 1.5 * k, z + 29 * k, 3.6 * k)], colour, 7, 0.86)
    m.box((x + s * 1.5 * k, y + 7 * k, z + 13 * k), (13 * k, 3, 26 * k), SOLE, 0)
    m.box((x, y + 6.5 * k, z - 4 * k), (12 * k, 6 * k, 9 * k), SOLE, 0)
    if spur:
        m.disc([(x + s * 9.4 * k, y - 4 * k + math.cos(TAU * j / 10) * (6.4 if j % 2 else 3.4) * k, z - 7 * k + math.sin(TAU * j / 10) * (6.4 if j % 2 else 3.4) * k) for j in range(10)][::1 if s > 0 else -1], GOLD)
