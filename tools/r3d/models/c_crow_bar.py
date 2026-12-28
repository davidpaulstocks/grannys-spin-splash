"""Baron Crow-Bar, the Garden's villain: a pumpkin-headed scarecrow. Four faces, arms that rise and droop."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

PUMP, PUMP_DK, HAT, BAND, POST = '#f08a2c', '#d96f1c', '#3a3d55', '#6b5238', '#9c6b42'
PLUM, RUST, MOSS, STRAW, GLOW = '#8b5f94', '#d9653c', '#8a8f4a', '#ecc36a', '#ffe35c'
SHAPE = ((40, 8), (46, 26), (56, 38), (70, 43), (84, 41), (96, 31), (103, 14), (104, 0))


def pumpkin(part, dx=0.0, dy=0.0):
    m.part(part)
    m.lathe(128 + dx, [(41 + dy, 0), *((y + dy, r) for y, r in SHAPE)], lambda i, j: PUMP_DK if j % 2 else PUMP, 22, 8, 0.94, 0.09)
    return Egg((128 + dx, 72 + dy, 8), (43, 33, 42))


def cut(part, on, pts, colour=GLOW, out=1.0, edge=True):
    """A hole cut in the pumpkin with the light behind it."""
    m.part(part)
    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    if edge:
        m.disc([on.front(cx + (x - cx) * 1.22, cy + (y - cy) * 1.3, out) for x, y in pts], '#5c2a10')
    m.disc([on.front(x, y, out + 1.6) for x, y in pts], colour)


m = Singer('crow_bar').part('body')
m.box((128, 206, -6), (15, 88, 15), POST, 2)
m.box((128, 122, -12), (128, 13, 13), POST, 2)
patch = lambda i, j: (PLUM, PLUM, RUST, PLUM, MOSS, PLUM, '#b0563a')[(i * 3 + j * 2) % 7]
m.lathe(128, [(104, 0), (106, 24), (118, 36), (142, 33), (164, 36), (186, 48), (204, 56)], patch, 15, 0, 0.72)
m.box((128, 146, 24), (30, 62, 9), RUST, 2)
for y in (132, 150, 168):
    m.ball((128, y, 31), (4.5, 4.5, 3), '#f6d98a', 6, 3)
for s in (-1, 1):
    m.plate([(128 + s * 5, 146, 30), (128 + s * 30, 108, 22), (128 + s * 36, 132, 24)], 6, MOSS, 0)
for i in range(11):
    a = 2 * math.pi * i / 11
    x, z = math.sin(a), math.cos(a)
    m.rings([[(128 + math.sin(a + d) * 54, 200, math.cos(a + d) * 39) for d in (-0.27, 0.27)] + [(128 + x * 44, 200, z * 31)],
             [(128 + x * 60, 226 - (i % 3) * 6, z * 43)]], (PLUM, RUST, MOSS)[i % 3])
for i in range(13):
    a = 2 * math.pi * i / 13
    x, z = math.sin(a), math.cos(a)
    m.rings([[(128 + math.sin(a + d) * 24, 104, 4 + math.cos(a + d) * 22) for d in (-0.3, 0.3)] + [(128 + x * 16, 100, 4 + z * 15)],
             [(128 + x * 50, 118 + (i % 2) * 8, 4 + z * 42)]], STRAW if i % 2 else '#d9a94e')
# The head up, under its hat; in defeat it hangs, bare, and the hat lies on the grass.
up = pumpkin('nosad_head', 0, 5)
m.part('nosad_head')
m.lathe(128, [(40, 0), (41, 44), (46, 45), (49, 30)], HAT, 14, 8)
m.lathe(128, [(-4, 0), (-2, 32), (8, 30), (31, 25), (42, 26)], lambda i, j: BAND if i == 3 else HAT, 12, 8)
m.tube([(102, 36, 26, 3), (78, 20, 32, 9), (62, 10, 34, 2)], '#4d5272', 5, 0.4)
m.tube([(102, 38, 26, 3), (76, 34, 34, 8), (58, 34, 36, 2)], '#5d6386', 5, 0.4)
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
    m.ball(p, (14, 15, 7), WHITE, 9, 4)
    for r in (9.5, 4):
        m.tube([(p[0] + math.sin(a) * r, p[1] - math.cos(a) * r, p[2] + 7.2 + (9.5 - r) * 0.2, 1.5) for a in (2 * math.pi * j / 9 for j in range(9))], INK, 3, 1, True)
cut('ok_face', up, [(98, 84), (111, 90), (119, 86), (128, 92), (137, 86), (145, 90), (158, 84), (147, 101), (138, 97), (128, 104), (118, 97), (109, 101)])
m.part('wind_face')
m.gape(up, 128, 95, 25, 13, False, 'wind_face', RUST)
for x, y, d in ((114, 85, 9), (128, 83, 10), (142, 85, 9), (120, 107, -8), (136, 107, -8)):
    m.rings([[(x - 5, y, 48), (x + 5, y, 48), (x, y, 53)], [(x, y + d, 51)]], PUMP)
m.gape(up, 128, 96, 19, 8, False, 'hit_face', RUST)
low = pumpkin('sad_head', 8, 22)
m.part('sad_head')
m.tube([(136, 66, 8, 8), (146, 50, 6, 6), (156, 48, 6, 5)], '#7c8b42', 6)
for s in (-1, 1):
    q = lambda *pts: [(136 + s * x, y) for x, y in pts]
    cut('sad_head', low, q((8, 84), (28, 94), (22, 99), (9, 95)))
    m.tube([(136 + s * 20, 100, 47, 3), (136 + s * 24, 114, 42, 6)], TEAR, 5)
cut('sad_head', low, [(118, 119), (128, 109), (136, 106), (144, 109), (154, 119), (145, 115), (136, 113), (127, 115)])
m.lathe(196, [(200, 0), (201, 24), (228, 28), (234, 26)], lambda i, j: BAND if i == 2 else HAT, 11, 26)
m.lathe(196, [(230, 0), (231, 44), (238, 45), (240, 0)], HAT, 13, 26)
m.part('body')
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    X = lambda dx: 128 + s * dx
    m.limb(n, X(30), 118, 4)
    m.tube(spline([(X(26), 118, 4, 13), (X(56), 136, 12, 13), (X(80), 126, 22, 13)], 4), lambda i, j: (PLUM, MOSS, PLUM, RUST)[(i + j) % 4], 8)
    m.tube([(X(79), 127, 21, 16), (X(86), 123, 25, 16)], RUST, 9)
    m.ball((X(97), 116, 30), (12, 13, 10), STRAW, 7, 4)
    for a, long in ((-34, 25), (-8, 29), (18, 27), (62, 20)):
        t = math.radians(a)
        m.tube([(X(97 + math.sin(t) * 8), 116 - math.cos(t) * 8, 31, 5), (X(97 + math.sin(t) * long), 116 - math.cos(t) * long, 38, 2.4)], '#d9a94e', 5)
finish(m)
