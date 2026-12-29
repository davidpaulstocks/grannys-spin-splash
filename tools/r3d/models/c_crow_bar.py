"""Baron Crow-Bar, the Garden's villain: a pumpkin-headed scarecrow. Four faces, arms that rise and droop."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

PUMP, PUMP_DK, HAT, BAND, POST = '#f08a2c', '#d96f1c', '#3a3d55', '#6b5238', '#9c6b42'
PLUM, RUST, MOSS, STRAW, GLOW = '#8b5f94', '#d9653c', '#8a8f4a', '#ecc36a', '#ffd23f'
SHAPE = ((40, 8), (46, 26), (56, 38), (70, 43), (84, 41), (96, 31), (103, 14), (104, 0))


def chaikin(pts, n=2, k=0.2):
    """A closed outline with its corners rounded off: what was a jagged cut is a soft one."""
    for _ in range(n):
        out = []
        for i, p in enumerate(pts):
            q = pts[(i + 1) % len(pts)]
            out += [(p[0] * (1 - k) + q[0] * k, p[1] * (1 - k) + q[1] * k), (p[0] * k + q[0] * (1 - k), p[1] * k + q[1] * (1 - k))]
        pts = out
    return pts


def pumpkin(part, dx=0.0, dy=0.0, lobes=11, segs=44):
    """The pumpkin: a smooth profile turned with soft lobes (no flat panels) and a colour that swells and fades across each."""
    m.part(part)
    prof = spline([(41 + dy, 0), *((y + dy, r) for y, r in SHAPE)], 11)
    rows = []
    for y, r in prof:
        if r <= 0.01:
            rows.append([(128 + dx, y, 0.0)])
            continue
        ring = []
        for j in range(segs):
            a = 2 * math.pi * j / segs
            k = r * (1 - 0.075 * (0.5 - 0.5 * math.cos(lobes * a)))
            ring.append((128 + dx + math.sin(a) * k, y, math.cos(a) * k * 0.94))
        rows.append(ring)
    m.rings(rows, lambda i, j: mix(PUMP_DK, PUMP, 0.5 + 0.5 * math.cos(lobes * 2 * math.pi * (j + 0.5) / segs)))
    return Egg((128 + dx, 72 + dy, 8), (43, 33, 42))


def cut(part, on, pts, colour=GLOW, out=1.0, edge=True):
    """A hole cut in the pumpkin with the light behind it."""
    m.part(part)
    pts = chaikin(pts)
    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    if edge:
        m.disc([on.front(cx + (x - cx) * 1.22, cy + (y - cy) * 1.3, out) for x, y in pts], '#5c2a10')
    m.disc([on.front(x, y, out + 1.6) for x, y in pts], colour)


m = Singer('crow_bar').part('body')
m.box((128, 206, -6), (15, 88, 15), POST, 2)
m.box((128, 122, -12), (128, 13, 13), POST, 2)
def patch(i, j):
    """A plum coat with a few big sewn-on patches, not a chequerboard."""
    if (j // 4 + i // 3) % 5 == 0:
        return RUST
    return MOSS if (j // 4) % 7 == 3 and i > 6 else PLUM


m.lathe(128, spline([(104, 0), (106, 24), (118, 36), (142, 33), (164, 36), (186, 48), (204, 56)], 14), patch, 28, 0, 0.72)
m.box((128, 146, 24), (30, 62, 9), RUST, 2)
for y in (132, 150, 168):
    m.ball((128, y, 31), (4.5, 4.5, 3), '#f6d98a', 12, 6)
for s in (-1, 1):
    m.plate([(128 + s * 5, 146, 30), (128 + s * 30, 108, 22), (128 + s * 36, 132, 24)], 6, MOSS, 0)
for i in range(9):
    a = 2 * math.pi * i / 9
    x, z = math.sin(a), math.cos(a)
    m.tube([(128 + x * 51, 198, z * 37, 9), (128 + x * 57, 213, z * 40, 7.5), (128 + x * 60, 226 - (i % 3) * 5, z * 43, 2.6)], (PLUM, RUST, MOSS)[i % 3], 7, 0.3)
for i in range(9):
    a = 2 * math.pi * i / 9
    x, z = math.sin(a), math.cos(a)
    m.tube([(128 + x * 24, 108, 4 + z * 22, 3.6), (128 + x * 40, 114 + (i % 2) * 5, 4 + z * 33, 1.8)], STRAW if i % 2 else '#d9a94e', 5, 0.7)
# The head up, under its hat; in defeat it hangs, bare, and the hat lies on the grass.
up = pumpkin('nosad_head', 0, 5)
m.part('nosad_head')
m.lathe(128, spline([(40, 0), (41, 44), (46, 47), (50, 40), (50, 30)], 6), HAT, 36, 8)
m.lathe(128, spline([(-4, 0), (-2, 32), (8, 31), (31, 26), (42, 26)], 8), lambda i, j: BAND if 5 <= i <= 7 else HAT, 32, 8)
m.tube(spline([(102, 36, 26, 3.5), (78, 20, 32, 10), (62, 10, 34, 2.4)], 6), '#4d5272', 9, 0.45)
m.tube(spline([(102, 38, 26, 3.5), (76, 34, 34, 9), (58, 34, 36, 2.4)], 6), '#5d6386', 9, 0.45)
nose = [(128, 75), (121, 85), (135, 85)]
for f in ('ok_face', 'wind_face', 'hit_face'):
    cut(f, up, nose, GLOW if f != 'hit_face' else '#5c2a10', edge=f != 'hit_face')
for s in (-1, 1):
    q = lambda *pts: [(128 + s * x, y) for x, y in pts]
    cut('ok_face', up, q((7, 72), (33, 57), (33, 71), (20, 77)))
    cut('wind_face', up, q((6, 75), (34, 54), (34, 72), (20, 80)))
    # Dazed: goggling eyes with a spiral in each.
    m.part('hit_face')
    p = up.front(128 + s * 18, 67, -2)
    m.ball(p, (14, 15, 7), WHITE, 12, 6)
    for r in (9.5, 4):
        m.tube([(p[0] + math.sin(a) * r, p[1] - math.cos(a) * r, p[2] + 7.2 + (9.5 - r) * 0.2, 1.5) for a in (2 * math.pi * j / 12 for j in range(12))], INK, 4, 1, True)
cut('ok_face', up, [(98, 84), (111, 90), (119, 86), (128, 92), (137, 86), (145, 90), (158, 84), (147, 101), (138, 97), (128, 104), (118, 97), (109, 101)])
m.part('wind_face')
m.gape(up, 128, 95, 25, 13, False, 'wind_face', RUST)
for x, y, d in ((114, 85, 9), (128, 83, 10), (142, 85, 9), (120, 107, -8), (136, 107, -8)):
    m.rings([[(x - 5, y, 48), (x + 5, y, 48), (x, y, 53)], [(x, y + d, 51)]], PUMP)
m.gape(up, 128, 96, 19, 8, False, 'hit_face', RUST)
low = pumpkin('sad_head', 8, 22)
m.part('sad_head')
m.tube(spline([(136, 66, 8, 8), (146, 50, 6, 6), (156, 48, 6, 5)], 4), '#7c8b42', 9)
for s in (-1, 1):
    q = lambda *pts: [(136 + s * x, y) for x, y in pts]
    cut('sad_head', low, q((8, 84), (28, 94), (22, 99), (9, 95)))
    m.tube(spline([(136 + s * 20, 100, 47, 3), (136 + s * 24, 114, 42, 6)], 3), TEAR, 8)
cut('sad_head', low, [(118, 119), (128, 109), (136, 106), (144, 109), (154, 119), (145, 115), (136, 113), (127, 115)])
m.lathe(196, spline([(200, 0), (201, 24), (228, 28), (234, 26)], 6), lambda i, j: BAND if 4 <= i <= 5 else HAT, 28, 26)
m.lathe(196, spline([(230, 0), (231, 44), (238, 46), (240, 0)], 6), HAT, 30, 26)
m.part('body')
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    X = lambda dx: 128 + s * dx
    m.limb(n, X(30), 118, 4)
    m.tube(spline([(X(26), 118, 4, 13), (X(56), 136, 12, 13), (X(80), 126, 22, 13)], 7), lambda i, j: (PLUM, PLUM, MOSS, PLUM, RUST, PLUM)[(i // 3 + j // 3) % 6], 14)
    m.tube([(X(79), 127, 21, 16), (X(86), 123, 25, 16)], RUST, 14)
    m.ball((X(97), 116, 30), (12, 13, 10), STRAW, 14, 8)
    for a, long in ((-34, 25), (-8, 29), (18, 27), (62, 20)):
        t = math.radians(a)
        m.tube([(X(97 + math.sin(t) * 8), 116 - math.cos(t) * 8, 31, 5), (X(97 + math.sin(t) * long), 116 - math.cos(t) * long, 38, 2.4)], '#d9a94e', 7)
finish(m)
