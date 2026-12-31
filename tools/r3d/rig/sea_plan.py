"""What the gang of Under the Sea share (docs/WORLD_SEA_2026-12-30.md): Deep Gloom's little lamp, a brass-capped yellow bulb bobbing on a bent stalk, the V brow,
ribbed fins, suckers and the fan of a shell. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the open grin is the
Stadium's. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel  # noqa: E402,F401
from a_stadium import grin  # noqa: E402,F401
from dino_plan import spike  # noqa: E402,F401

STALK, BULB, BULB_LT, BRASS = '#3a3f66~wet', '#ffd83a', '#fff8c8', '#d89a2e~gold'
TAU = 2 * math.pi


def lure(m, x, y, z, s=1.0, lean=1, tall=1.0, fwd=1.0):
    """The crew's mark: a stalk that rises from (x, y, z), bends to one side and hangs a lit bulb in its brass cap."""
    tip = (x + 30 * s * lean, y - 25 * s * tall, z + 22 * s * fwd)
    m.tube(spline([(x, y + 4, z, 5 * s), (x + 1 * lean, y - 24 * s * tall, z + 2 * s, 3.8 * s), (x + 15 * s * lean, y - 42 * s * tall, z + 12 * s * fwd, 3.2 * s), (*tip, 2.8 * s)], 5), STALK, 5)
    m.tube([(tip[0], tip[1] - 1 * s, tip[2], 5 * s), (tip[0] + 1.5 * s * lean, tip[1] + 6 * s, tip[2], 6 * s)], BRASS, 7)
    m.ball((tip[0] + 2 * s * lean, tip[1] + 14 * s, tip[2] + 1), (9.6 * s, 10.6 * s, 9.6 * s), BULB, 9, 5)
    m.ball((tip[0] - 1.5 * s, tip[1] + 11 * s, tip[2] + 8 * s), (3.6 * s, 4.2 * s, 3 * s), BULB_LT, 5, 3)


def web(m, roots, tips, colour, ray=None, thick=3.0, scallop=0.0):
    """A ribbed fin: a thin sheet from the line of `roots` to the line of `tips` (points in space), every other panel in the colour `ray`."""
    r, t = [Vector(p) for p in roots], [Vector(p) for p in tips]
    n = len(r)
    if scallop:  # the edge dips between the rays
        t = [p if i % 2 == 0 else p + (r[i] - p) * scallop for i, p in enumerate(t)]
    face = (t[n // 2] - r[n // 2]).cross(r[-1] - r[0])
    if face.length < 1e-3:
        face = Vector((0, 0, 1))
    off = face.normalized() * thick / 2
    front = [tuple(p + off) for p in (*r, *t)]
    back = [tuple(p - off * 1.0) for p in (*r, *t)]
    q = 2 * n
    f, c = [], []
    for i in range(n - 1):
        col = ray if ray and i % 2 else colour
        for tri in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i)):
            f += [tri, tuple(q + k for k in reversed(tri))]
            c += [col, col]
        f += [(n + i, n + i + 1, q + n + i + 1, q + n + i), (i, q + i, q + i + 1, i + 1)]
        c += [ray or colour, ray or colour]
    f += [(0, n, q + n, q), (n - 1, q + n - 1, q + 2 * n - 1, 2 * n - 1)]
    c += [colour, colour]
    m.raw(front + back, f, c)


def fan(at, a0, a1, r0, r1, n, plane='xy', squash=1.0):
    """The root and tip lines of a fan of `n` + 1 rays about `at`: degrees from straight up, turning right (`plane` 'zy': toward the eye)."""
    roots, tips = [], []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        for out, r in ((roots, r0), (tips, r1(i / n) if callable(r1) else r1)):
            dx, dy = math.sin(a) * r * squash, -math.cos(a) * r
            out.append((at[0] + dx, at[1] + dy, at[2]) if plane == 'xy' else (at[0], at[1] + dy, at[2] + dx))
    return roots, tips


def suckers(m, pts, r, colour, ahead=(0, 0, 1)):
    for x, y, z in pts:
        m.ball((x + ahead[0], y + ahead[1], z + ahead[2]), (r, r, r * 0.6), colour, 6, 3)


def valve(m, hinge, out, up, right, reach, wide, dome, colours, rim, inner, ribs=6, rows=5, thick=7.0):
    """Half a shell: a ribbed fan from `hinge` along `out`, `reach` long and `wide` to each side, bulging `dome` along `up`, its edge scalloped.
    `colours` two for its ribs, `rim` the edge's, `inner` the pearly inside's (one, or two for its ribs)."""
    H, O, U, R = (Vector(v) for v in (hinge, out, up, right))
    O, U, R = O.normalized(), U.normalized(), R.normalized()
    cols = ribs * 2
    verts, idx = [], {}

    def at(i, k, side):
        u = i / cols * 2 - 1
        v = k / rows
        a = u * math.pi * 0.62
        crest = 1 if i % 2 else 0
        r = v * (1 + 0.075 * crest * v)
        x = math.sin(a) * wide * r
        y = (0.42 + 0.58 * math.cos(a)) * reach * r + (0.08 * reach * v if abs(u) == 1 else 0)
        h = dome * math.sin(min(1.0, 0.12 + 0.86 * (1 - v)) * math.pi * 0.62) * (v ** 0.5) * (1 - 0.3 * u * u) + crest * 6 * v
        return H + R * x + O * y + U * (h - (thick if side else 0))
    for side in (0, 1):
        for k in range(rows + 1):
            for i in range(cols + 1):
                idx[side, k, i] = len(verts)
                verts.append(tuple(at(i, k + 0.02 if k == 0 else k, side)))
    f, c = [], []
    for k in range(rows):
        for i in range(cols):
            f.append((idx[0, k, i], idx[0, k, i + 1], idx[0, k + 1, i + 1], idx[0, k + 1, i]))
            c.append(rim if k == rows - 1 else colours[(i // 2 + k) % 2] if k % 2 else colours[i // 2 % 2])
            f.append((idx[1, k, i], idx[1, k + 1, i], idx[1, k + 1, i + 1], idx[1, k, i + 1]))
            c.append(rim if k == rows - 1 else inner if isinstance(inner, str) else inner[i // 2 % 2])
    for i in range(cols):
        for k in (0, rows):
            f.append((idx[0, k, i], idx[0, k, i + 1], idx[1, k, i + 1], idx[1, k, i]))
            c.append(rim)
    for k in range(rows):
        for i in (0, cols):
            f.append((idx[0, k, i], idx[0, k + 1, i], idx[1, k + 1, i], idx[1, k, i]))
            c.append(rim)
    m.raw(verts, f, c)
