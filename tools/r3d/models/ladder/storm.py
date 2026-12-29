"""Rungs 67 to 77: weather, fire and the first rockets."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403

ICE, ICE_DK, ICE_LT, SNOW = '#a9d9f2~wet', '#6fb0dc~wet', '#d9f1fc~wet', '#f7fcff'


def icy(i, j):
    return (ICE, ICE_LT, ICE_DK, ICE)[(i * 3 + j) % 4]


def flake(m, at, r, colour=SNOW):
    """A six-armed snowflake."""
    x, y, z = at
    for k in range(3):
        a = math.pi * k / 3
        dx, dy = math.sin(a) * r, math.cos(a) * r
        m.strip((x - dx, y - dy, z), (x + dx, y + dy, z), r * .28, colour)


@launcher
def blizzard_blaster(m):
    """A crossbow carved out of ice, hung with icicles."""
    cx = m.muzzle[0]
    m.moving('ride', cx, 250, 24)
    m.rod((cx, 250, 24), (cx, 50, 24), 5, SILVER, 7)
    m.spike((cx, 60, 24), (cx, 0, 24), 15, ICE_LT, 4, .3)
    m.ball((cx, 252, 26), 10, SILVER_DK, 8, 5)
    m.part('body')
    for s in (-1, 1):
        m.lathe(cx + s * 17, [(56, 0), (60, 13), (150, 16), (190, 22), (300, 24), (306, 0)], icy, 7, 2, 1.3)
        m.box((cx + s * 40, 82, 0), (44, 38, 32), ICE, 7)
        flake(m, (cx + s * 40, 82, 17), 13)
    m.box((cx, 180, -6), (30, 220, 26), ICE_DK, 4)
    def limb(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 56), 80)
        m.tube(spline([(X(cx - 54), 82, 0, 17), (X(cx - 100), 92, 0, 15), (X(cx - 134), 134, 0, 12), (X(cx - 182), 156, 0, 6)], 7), icy, 6)
        for x, y, n in ((66, 96, 34), (84, 98, 46), (102, 108, 36), (122, 130, 40), (142, 150, 28), (158, 156, 38)):
            m.spike((X(cx - x), y, 2), (X(cx - x), y + n, 3), 6.5, ICE_LT, 5)
        m.ball((X(cx - 92), 78, 2), (30, 8, 14), SNOW, 8, 4, s * 12)
    m.both(limb)
    m.moving('spinz', cx + 48, 186, -4)
    m.disc_wheel((cx + 48, 186, -4), 26, 10, ICE, ICE_DK, 9)
    m.part('body')
    for k, (y, x, z) in enumerate(((236, 46, 6), (262, 52, 4), (288, 48, 8))):
        m.spike((cx + 30, y + 14, z), (cx + x + 16, y - 16, z), 15, icy, 5, .5)
        m.spike((cx - 32, y - 20, z), (cx - x + 4, y - 52, z), 12, icy, 5, .5)
    pot = m.jar(cx, [(300, 0), (300, 45), (318, 48), (420, 47), (448, 34), (462, 14), (462, 0)], 348, '#7cc3ea~wet', '#4f9fd6~wet')
    m.collar(cx, 298, 318, 50, ICE_LT, 14, 0, .06)
    for x, y, r in ((-16, 392, 15), (17, 420, 11), (14, 368, 9)):
        flake(m, (cx + x, y, 51 - abs(x) * .2), r)
    m.shine(pot, cx - 30, 380, 24, 4, 4)
    m.tied(cx - 164, 156)
    m.cradle(390, 49)
    m.ammo()
    m.ball((0, 6, 0), 74, ICE, 10, 6)
    for k in range(6):
        a = TAU * k / 6
        x, y = math.sin(a), -math.cos(a)
        m.spike((x * 58, 6 + y * 58, 0), (x * 128, 6 + y * 128, 0), 20, ICE_LT, 5, .3)
        for e in (-1, 1):
            m.spike((x * 92, 6 + y * 92, 0), (x * 104 - y * e * 28, 6 + y * 104 + x * e * 28, 0), 10, SNOW, 4)
    m.eye((-24, -2, 64), 17)
    m.eye((24, -2, 64), 17)


@launcher
def turbo_tornado(m):
    """A hand-cranked twister machine."""
    cx = m.muzzle[0]
    shell, shell_dk, teal, teal_dk = '#f4803a', '#cf5f22', '#3fae94', '#2b8873'
    m.lathe(cx, [(120, 0), (124, 40), (136, 54), (292, 56), (302, 52), (302, 0)], lambda i, j: shell if i < 3 else shell_dk, 18)
    m.hoop((cx, 124, 0), 42, 42, 7, teal, 16, 6, 82)
    def horn_(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 44), 142, 0, 21), (X(cx - 78), 120, 0, 19), (X(cx - 104), 84, 0, 18), (X(cx - 109), 26, 0, 17)], 7), shell, 10)
        for y in (12, 60):
            m.collar(X(cx - 109 + (y > 50) * 2), y, y + 22, 24, teal, 12, 0, .1)
        m.tube([(X(cx - 40), 144, 0, 26), (X(cx - 76), 122, 0, 24)], teal, 10)
    m.both(horn_)
    for s in (-1, 1):
        m.plate([(cx + s * 30, 246, 44), (cx + s * 52, 246, 22), (cx + s * 52, 290, 22), (cx + s * 30, 290, 44)], 8, teal, 2)
        for k in range(4):
            m.strip((cx + s * 32, 254 + k * 9, 48), (cx + s * 52, 254 + k * 9, 27), 3.5, teal_dk)
    m.moving('spiny_twister', cx, 170, 36)
    for k in range(7):
        t = k / 6
        r = 50 * (1 - t) ** 1.15 + 6
        m.orbit((cx + math.sin(k * 1.7) * 6, 124 + k * 18, 50 - t * 2), r, 6.5 - t * 2.5, '#dff6f2~wet' if k % 2 else '#a5e0d6~wet', 18, (-1) ** k * 7, 14 if k < 3 else 9, 5)
    m.part('body')
    m.side_lathe(200, [(cx + 50, 0), (cx + 50, 32), (cx + 66, 30), (cx + 68, 0)], teal, 14)
    m.moving('spinx', cx + 72, 200, 0)
    m.rod((cx + 64, 200, 0), (cx + 84, 200, 0), 8, SILVER, 7)
    m.rod((cx + 84, 196, 0), (cx + 94, 244, 0), 7, SILVER, 7)
    m.rod((cx + 94, 244, 0), (cx + 104, 244, 0), 6, SILVER, 6)
    m.side_lathe(244, [(cx + 102, 0), (cx + 102, 11), (cx + 142, 12), (cx + 146, 0)], shell, 10)
    m.part('body')
    pot = m.jar(cx, [(300, 0), (300, 42), (316, 45), (396, 44), (424, 30), (436, 12), (436, 0)], 306, '#6fd0bd~wet', '#3fae9c~wet')
    m.swirl((cx - 2, 352, 48), 26, '#d9f7f1~wet', 5, 1.8, 14)
    m.swirl((cx + 6, 402, 46), 17, '#d9f7f1~wet', 4, 1.5, 11)
    m.shine(pot, cx - 30, 340, 26, 5, 4)
    m.tied(cx - 109, 24)
    m.cradle(368, 47)
    m.ammo()
    for k in range(5):
        t = k / 4
        m.orbit((math.sin(k * 1.9) * 9, -74 + k * 40, 0), 74 * (1 - t) + 20, 24 - t * 7, ('#8fdccd~wet', '#d5f4ee~wet')[k % 2], 14, 0, 9 - k, 4)
    m.lathe(0, [(-90, 0), (-88, 74), (20, 36), (96, 6), (104, 0)], '#5fc0ae~wet', 8)
    m.eye((-25, -50, 100), 19)
    m.eye((25, -50, 100), 19)


@launcher
def inferno(m):
    """A brazier on trunnions over a jar of fire."""
    cx = m.muzzle[0]
    red, red_dk, brass, soot = '#d8402c', '#a82c22', '#c98a3c~gold', '#6d3a24'
    m.moving('cock_seat', cx, 168, 0)
    m.lathe(cx, [(158, 0), (158, 44), (150, 50), (60, 64), (60, 0)], lambda i, j: red, 18)
    m.collar(cx, 48, 74, 70, brass, 18)
    m.studs([(cx + math.sin(a) * 70, 62, math.cos(a) * 70) for a in (-1.1, -.55, 0, .55, 1.1)], 5, GOLD)
    m.hoop((cx, 46, 0), 64, 64, 7, brass, 18, 6, 80)
    m.lathe(cx, [(47, 0), (47, 56), (49, 0)], '#ff8a2e', 14)
    for k in range(9):
        a = TAU * k / 9
        m.leaf([(cx + math.sin(a) * 36, 50, math.cos(a) * 36), (cx + math.sin(a) * 30, 32, math.cos(a) * 30), (cx + math.sin(a + .3) * 20, 12 + k % 3 * 6, math.cos(a + .3) * 20)], 13, ('#f8a23a', '#f0562a', '#ffe07a')[k % 3])
    for k in range(5):
        a = (k - 2) * .5
        x, z = math.sin(a) * 55, math.cos(a) * 55
        m.flame((cx + x, 154, z), 62 - k % 2 * 14, 13, ('#f59130', '#ffd95e'), (k % 2 - .5) * 8)
    m.part('body')
    for s in (-1, 1):
        m.side_lathe(76, [(cx + s * 60, 0), (cx + s * 60, 13), (cx + s * 78, 13), (cx + s * 78, 18), (cx + s * 84, 18), (cx + s * 84, 0)], brass, 9)
        m.tube(spline([(cx + s * 74, 76, -4, 9), (cx + s * 70, 130, -10, 9), (cx + s * 40, 180, -10, 10)], 5), red_dk, 7)
    m.lathe(cx, [(150, 0), (150, 17), (190, 17), (190, 0)], soot, 10)
    m.lathe(cx, [(178, 0), (178, 34), (190, 44), (280, 50), (290, 0)], red, 16)
    for k in range(5):
        a = (k - 2) * .52
        m.flame((cx + math.sin(a) * 48, 284, math.cos(a) * 47), 74 - k % 2 * 24, 15, ('#f59130', '#ffd95e'), (.5 - k % 2) * 10)
    m.collar(cx, 288, 312, 55, brass, 18)
    m.studs([(cx + math.sin(a) * 55, 300, math.cos(a) * 55) for a in (-1, -.5, 0, .5, 1)], 5, GOLD)
    m.moving('spinx', cx + 62, 226, 0)
    m.rod((cx + 44, 226, 0), (cx + 70, 226, 0), 9, brass, 7)
    m.hoop((cx + 72, 226, 0), 24, 24, 6, GOLD_DK, 12, 5)
    m.part('body')
    pot = m.jar(cx, [(308, 0), (308, 44), (320, 47), (396, 46), (424, 32), (436, 12), (436, 0)], 330, '#f8862e~wet', '#e2532a~wet')
    m.moving('swell_fire', cx, 412, 26)
    m.flame((cx, 412, 34), 74, 34, ('#ffb43c', '#ffe27a', '#fff6cc'))
    m.part('body')
    m.shine(pot, cx - 31, 356, 26, 5, 4)
    m.cradle(364, 48)
    m.ammo()
    m.ball((0, 26, 0), (76, 72, 74), '#ef5a2a', 8, 6)
    m.ball((0, 42, 26), (52, 46, 54), '#f9a63c', 9, 5)
    for k in range(6):
        a = TAU * k / 6
        m.leaf([(math.sin(a) * 58, 16, math.cos(a) * 58), (math.sin(a) * 58, -40, math.cos(a) * 58), (math.sin(a) * 26 + 8, -92 - k % 2 * 22, math.cos(a) * 26)], 32, ('#ef5a2a', '#f9a63c')[k % 2])
    m.spike((0, -20, 0), (6, -136, 0), 40, '#ffd95e', 6)
    m.eye((-26, 18, 76), 18)
    m.eye((26, 18, 76), 18)


RAINBOW = ('#4aa3e8', '#5cc98a', '#f7d64a', '#f59338', '#ee6aa0', '#a86fd8')


@launcher
def rainbow_rocket(m):
    """A white rocket with a window full of rainbow."""
    cx = m.muzzle[0]
    white, white_dk, blue = '#f3f4fb', '#c9cfe6', '#3f8fcb'
    m.lathe(cx, [(0, 0), (6, 6), (24, 18), (50, 30), (52, 36), (100, 48), (180, 56), (260, 56), (320, 46), (372, 34), (376, 0)],
            lambda i, j: GOLD if i < 3 else white_dk if j in (6, 7, 11, 12) else white, 18, 0, .9)
    m.hoop((cx, 51, 0), 34, 31, 4, blue, 16, 4, 80)
    m.star((cx, 78, 42), 17, 8, GOLD)
    m.plate([(cx + x, y, 44) for x, y in ((-36, 114), (-26, 104), (26, 104), (36, 114), (45, 278), (36, 292), (-36, 292), (-45, 278))], 16, GOLD, 3)
    m.moving('squash_rainbow', cx, 284, 48)
    for k, c in enumerate(RAINBOW):
        y = 118 + k * 27
        w = 26 + k * 1.7
        m.plate([(cx - w, y, 54), (cx - w * .4, y - 6, 57), (cx + w * .4, y + 5, 57), (cx + w, y - 2, 54), (cx + w + 1, y + 26, 54), (cx + w * .4, y + 32, 57), (cx - w * .4, y + 21, 57), (cx - w - 1, y + 27, 54)], 10, c + '~wet', 1.5)
    for x, y, r in ((8, 146, 5), (-12, 190, 4), (12, 226, 5), (-8, 252, 4), (2, 174, 3)):
        m.ball((cx + x, y, 63), r, WHITE, 6, 3)
    m.part('body')
    def pin(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 48), 104)
        for y0, x1, y1 in ((98, 106, 80), (124, 96, 142)):
            m.rod((X(cx - 40), y0, 0), (X(cx - x1), y1, 0), 8, white_dk, 7)
            m.ball((X(cx - x1), y1, 0), 13, '#dfe3f4', 9, 5)
    m.both(pin)
    m.part('body')
    for s in (-1, 1):
        m.plate([(cx + s * 42, 318, 2), (cx + s * 68, 354, 2), (cx + s * 84, 424, 2), (cx + s * 74, 426, 2), (cx + s * 52, 388, 2), (cx + s * 28, 382, 2)], 14, blue, 3)
        m.tube([(cx + s * 44, 318, 2, 4), (cx + s * 69, 353, 2, 4), (cx + s * 84, 424, 2, 4)], GOLD, 5)
    m.plate([(cx - 6, 310, 46), (cx, 296, 48), (cx + 6, 310, 46), (cx + 6, 396, 50), (cx, 404, 50), (cx - 6, 396, 50)], 24, blue, 2)
    m.lathe(cx, [(368, 0), (368, 34), (386, 32), (392, 24), (404, 28), (432, 38), (438, 36), (424, 0)], lambda i, j: GOLD if i < 3 else GOLD_DK, 14)
    m.moving('swell_flame', cx, 430)
    m.flame((cx, 430, 0), 40, 26, ('#f0562a', '#f8a23a', '#ffe07a'), 0, True)
    m.tied(cx - 105, 90)
    m.cradle(340, 44)
    m.ammo()
    for k, c in enumerate(RAINBOW):
        a0, a1 = k * TAU / 6, 0
        m.lathe(0, [(-86 + k * 29, 0), (-86 + k * 29, 84 * math.sin(max(.2, k / 6 * math.pi))), (-57 + k * 29, 84 * math.sin(max(.2, min(2.94, (k + 1) / 6 * math.pi)))), (-57 + k * 29, 0)], c, 9)
    m.star((0, -88, 0), 34, 16, GOLD)
    for s in (-1, 1):
        m.eye((s * 26, -10, 78), 18)
        m.ball((s * 88, 12, 0), 14, GOLD, 5, 3)


@launcher
def iceberg_cannon(m):
    """An iceberg with a catapult frozen into it."""
    cx, bx = m.muzzle[0], 204
    m.lathe(bx, [(404, 0), (396, 10), (352, 46), (316, 82), (296, 92), (280, 84), (268, 0)], icy, 9, 0, .85)
    m.ball((bx, 290, 0), (96, 15, 80), SNOW, 13, 5)
    for x, y0, y1, z, r in ((-28, 292, 104, -26, 44), (-60, 296, 190, 2, 28), (62, 296, 196, 0, 30), (30, 296, 214, -34, 30), (-14, 300, 232, 30, 22), (36, 302, 246, 38, 20), (-66, 304, 250, 36, 20), (82, 302, 252, 22, 16)):
        m.spike((bx + x, y0, z), (bx + x, y1, z), r, icy, 7, .3)
        m.spike((bx + x, y1 + (y0 - y1) * .28, z), (bx + x, y1 - 2, z), r * .42, SNOW, 7, .2)
    for k in range(9):
        a = TAU * k / 9 + .2
        m.spike((bx + math.sin(a) * 82, 300, math.cos(a) * 68), (bx + math.sin(a) * 84, 330 + k % 3 * 12, math.cos(a) * 70), 7, ICE_LT, 5)
    for s in (-1, 1):
        m.lathe(bx + 26 + s * 32, [(200, 0), (204, 12), (222, 17), (262, 17), (264, 0)], ICE, 9, 34)
    m.moving('cock_seat', bx + 26, 228, 34)
    m.side_lathe(228, [(bx - 2, 0)] + [(bx + 2 + k * 6, 17 if k % 2 else 12) for k in range(9)] + [(bx + 54, 0)], SILVER, 10, 34)
    m.ball((bx + 78, 228, 34), (8, 13, 13), GOLD, 9, 5)
    m.tube([(bx + 26, 222, 34, 15), (bx + 30, 150, 28, 14), (cx, 70, 8, 13)], icy, 7)
    m.cup((cx, 36, 2), 47, 40, ICE, ICE_DK, 38, SNOW, 14)
    for k in range(6):
        a = (k - 2.5) * .55
        m.spike((cx + math.sin(a) * 45, 40, 6 + math.cos(a) * 38), (cx + math.sin(a) * 46, 70 + k % 3 * 11, 8 + math.cos(a) * 38), 6, ICE_LT, 5)
    for s in (-1, 1):
        m.ball((cx + s * 46, 50, 4), (7, 10, 10), GOLD, 8, 4)
    m.part('body')
    m.cradle(326, 72)
    m.ammo()
    m.ball((0, 34, 0), (92, 34, 84), SNOW, 10, 5)
    for x, y1, z, r in ((0, -112, -6, 56), (-48, -46, 16, 32), (50, -58, 10, 32), (8, -22, 48, 28)):
        m.spike((x, 46, z), (x, y1, z), r, icy, 7, .3)
    m.spike((0, 36, 0), (0, 124, 0), 72, icy, 8)
    m.eye((-28, 32, 78), 18)
    m.eye((28, 32, 78), 18)


@launcher
def sandstorm_blower(m):
    """A golden horn curled in a carved fork, sand on the wind."""
    cx = m.muzzle[0]
    gold, gold_dk, sand = '#dba93e~gold', '#b07f26~gold', '#ecd9a4'
    m.fork([(cx, 440, 0, 30), (cx, 330, 0, 26), (cx - 12, 238, 0, 34), (cx - 60, 196, 0, 26), (cx - 88, 140, 0, 20), (cx - 97, 84, 0, 18)], gold, 11, 13)
    m.collar(cx, 428, 452, 36, gold_dk, 14)
    for s in (-1, 1):
        m.collar(cx + s * 97, 78, 92, 22, gold_dk, 11)
        m.lathe(cx + s * 97, [(80, 0), (80, 12), (82, 0)], INK, 9)
        m.swirl((cx + s * 34, 214, 28), 15, gold_dk, 4, 1.6, 11)
        m.swirl((cx + s * 76, 158, 20), 11, gold_dk, 3.5, 1.5, 9)
    for k in range(4):
        m.swirl((cx + (-1) ** k * 6, 258 + k * 42, 30 if k < 1 else 27), 13, gold_dk, 4, 1.5, 10)
    m.moving('swell_horn', cx, 176, 10)
    m.lathe(cx, [(6, 0), (2, 52), (0, 68), (8, 66), (34, 46), (60, 34), (76, 30), (84, 32), (90, 0)], lambda i, j: gold if i != 1 else GOLD, 18, 10)
    m.lathe(cx, [(3, 0), (3, 54), (5, 0)], '#7a5016', 14, 10)
    m.tube(spline([(cx, 78, 10, 29), (cx + 16, 116, 12, 25), (cx + 32, 146, 14, 21), (cx + 18, 178, 16, 18), (cx - 14, 176, 18, 15), (cx - 26, 152, 20, 12), (cx - 8, 136, 22, 9), (cx + 8, 148, 24, 6), (cx + 2, 160, 26, 4)], 15), gold, 9)
    m.moving('spiny_sand', cx, 130, 0)
    for k, (y, r, t, l) in enumerate(((96, 142, 16, 10), (132, 128, 18, -12), (166, 146, 14, 6))):
        pts = []
        for i in range(10):
            a = k * 2.1 + i * .36
            pts.append((cx + math.sin(a) * r, y + math.cos(a) * 20 + (i - 5) * l * .5, math.cos(a) * r * .8, 1.5 + 7 * math.sin(i / 9 * math.pi)))
        m.tube(pts, sand, 5, .6)
        for i in range(3):
            a = k * 2.1 + 3.6 + i * .3
            m.ball((cx + math.sin(a) * r, y + math.cos(a) * 20, math.cos(a) * r * .8), 4.5 - i, sand, 5, 3)
    m.part('body')
    m.tied(cx - 95, 106)
    m.cradle(346, 30)
    m.ammo()
    m.ball((0, 14, 0), (82, 74, 80), sand, 10, 6)
    m.tube(spline([(70, 46, 0, 26), (96, -8, 0, 28), (66, -66, 0, 28), (6, -88, 0, 24), (-34, -64, 0, 18), (-20, -34, 0, 10)], 8), '#dcc07c', 6)
    m.tube([(math.sin(TAU * k / 11) * 88, 34 + math.sin(k) * 6, math.cos(TAU * k / 11) * 86, 11) for k in range(11)], '#cfae66', 5, 1, True)
    m.eye((-30, 2, 74), 18)
    m.eye((22, 2, 76), 18)


@launcher
def oasis_soaker(m):
    """A painted bowl of desert island, palm trees and a pool."""
    cx, bx = m.muzzle[0], 214
    clay, clay_dk, teal, sand, water = '#d98a5a', '#b5683c', '#3fb5a8', '#f0dcaa', '#5fcbe0~wet'
    m.lathe(bx, [(256, 0), (256, 80), (264, 90), (282, 89), (318, 76), (352, 48), (364, 44), (378, 44), (382, 0)],
            lambda i, j: (clay_dk, clay_dk, teal if j % 2 else clay, clay, clay, clay_dk, teal if j % 2 else GOLD, clay_dk)[min(i, 7)], 22, 0, .9)
    m.studs([(bx + math.sin(a) * 66, 338, math.cos(a) * 58) for a in (-1.1, -.55, 0, .55, 1.1)], 8, GOLD)
    m.lathe(bx, [(258, 0), (252, 60), (257, 82), (262, 0)], sand, 18, 0, .9)
    m.ball((bx - 10, 251, 26), (50, 6, 30), water, 13, 4)
    m.moving('wag_palms', bx - 40, 250, -20)
    for x0, z0, x1, y1, r in ((-26, -24, -38, 118, 44), (-60, 0, -66, 186, 26), (62, 6, 68, 208, 24)):
        m.tube(spline([(bx + x0, 256, z0, 7 * r / 34), (bx + x0 + (x1 - x0) * .2, (256 + y1) / 2, z0, 6 * r / 34), (bx + x1, y1, z0, 5 * r / 34)], 5), '#a8703c', 6)
        for k in range(7 if r > 30 else 5):
            a = TAU * k / (7 if r > 30 else 5) + .3
            m.leaf([(bx + x1, y1, z0), (bx + x1 + math.sin(a) * r * .6, y1 - r * .28, z0 + math.cos(a) * r * .6), (bx + x1 + math.sin(a) * r * 1.15, y1 + r * .2, z0 + math.cos(a) * r * 1.15)], r * .3, ('#5fae3f', '#3f8f38')[k % 2])
        m.ball((bx + x1 + 4, y1 + 6, z0 + 5), r * .13, '#8a5a2c', 6, 4)
    m.part('body')
    for s in (-1, 1):
        m.box((bx + 20 + s * 24, 222, -2), (13, 62, 26), clay_dk, 3)
        m.disc_wheel((bx + 20 + s * 24, 198, 12), 13, 7, GOLD, teal)
    m.moving('cock_seat', bx + 20, 202, -2)
    m.side_lathe(202, [(bx - 2, 0), (bx - 2, 14), (bx + 42, 14), (bx + 42, 0)], teal, 10, -2)
    pts = spline([(bx + 20, 204, -2, 15), (bx + 36, 150, -4, 15), (cx + 26 - 26, 98, -4, 14), (cx, 72, 0, 13)], 8)
    m.tube(pts, lambda i, j: clay if i % 2 else clay_dk, 9)
    m.cup((cx, 40, 0), 48, 42, teal, '#8a5a2c', 40, GOLD, 16)
    m.hoop((cx, 52, 4), 45, 45, 5, clay, 16, 5, 74)
    m.part('body')
    m.cradle(330, 74)
    m.ammo()
    m.ball((0, 26, 0), (84, 66, 82), '#a8703c~fur', 10, 6)
    m.ball((0, -6, 0), (74, 44, 72), '#c08a52~fur', 9, 5)
    for k in range(6):
        a = TAU * k / 6
        m.leaf([(0, -48, 0), (math.sin(a) * 52, -80, math.cos(a) * 52), (math.sin(a) * 104, -44, math.cos(a) * 104)], 26, ('#5fae3f', '#3f8f38')[k % 2])
    m.eye((-26, 14, 74), 18)
    m.eye((26, 14, 74), 18)


@launcher
def aurora_blaster(m):
    """Northern lights poured into a fork, a moonstone at its heart."""
    cx = m.muzzle[0]
    night, green, violet, moon = '#5b4bb0', '#6fe0b8~wet', '#c98be8~wet', '#a9d8f2~wet'
    m.fork([(cx, 412, 0, 32), (cx, 330, 0, 36), (cx, 220, 0, 34), (cx - 50, 160, 0, 28), (cx - 96, 108, 0, 25), (cx - 116, 24, 0, 24)], night, 12, 14)
    for s in (-1, 1):
        m.disc_wheel((cx + s * 116, 20, 20), 12, 10, '#8f7be0', violet)
    m.moving('swell_lights', cx, 200, 30)
    for s, a, b in ((-1, green, violet), (1, violet, green)):
        m.tube(spline([(cx + s * 118, 60, 22, 3), (cx + s * 106, 70, 25, 7), (cx + s * 98, 104, 26, 10), (cx + s * 62, 144, 30, 10), (cx + s * 28, 164, 34, 4)], 8), a, 6, .6)
        m.tube(spline([(cx + s * 124, 88, 14, 2), (cx + s * 110, 118, 20, 5), (cx + s * 74, 160, 24, 6), (cx + s * 40, 180, 30, 2)], 6), b, 5, .6)
    for off, c, r in ((0, green, 10), (.5, violet, 9)):
        m.tube([(cx + math.sin((k / 10 + off) * TAU * .85) * 31, 238 + k * 17, 16 + 22 * abs(math.cos((k / 10 + off) * TAU * .85)) - (k > 7) * (k - 7) * 2, r * math.sin((k + 1) / 12 * math.pi)) for k in range(11)], c, 6, .6)
    m.swirl((cx + 4, 388, 34), 14, green, 4, 1.5, 11)
    m.part('body')
    m.eyelet((cx, 186, 34), 31, GOLD, moon)
    m.moving('swell_moon', cx, 186, 44)
    m.ball((cx, 186, 42), (24, 24, 14), moon, 13, 6)
    m.ball((cx - 8, 177, 55), (7, 4, 2), WHITE, 6, 3, -30)
    m.part('body')
    for s in (-1, 1):
        m.swirl((cx + s * 46, 172, 32), 11, GOLD, 3, 1.5, 10)
    for x, y, r in ((24, 348, 11), (-12, 306, 6), (22, 264, 6), (-18, 366, 5), (82, 116, 8), (-104, 48, 6), (112, 50, 5), (-70, 134, 5)):
        m.star((cx + x, y, 38 if abs(x) < 40 else 28), r, 5, '#fff0b8', 4, .3)
    m.tied(cx - 118, 28)
    m.cradle(350, 36)
    m.ammo()
    m.tube(spline([(-104, 34, 0, 14), (-60, -46, 0, 36), (0, -74, 0, 42), (60, -46, 0, 36), (104, 34, 0, 14)], 7), night, 7)
    m.tube(spline([(-90, 18, 22, 6), (-52, -46, 32, 12), (0, -70, 40, 13), (52, -46, 32, 12), (90, 18, 22, 6)], 8), green, 5)
    m.tube(spline([(-78, 28, 10, 6), (-42, -14, 18, 12), (0, -34, 22, 12), (42, -14, 18, 12), (78, 28, 10, 6)], 6), violet, 5)
    m.eye((-22, -62, 46), 15)
    m.eye((22, -62, 46), 15)
    m.star((0, 16, 0), 26, 14, '#fff0b8', 4, .4)


@launcher
def volcano_blaster(m):
    """A smoking volcano on a basalt handle, veined with lava."""
    cx = m.muzzle[0]
    rock = lambda i, j: ('#565d78', '#434960', '#6a728e', '#3a4056')[(i * 3 + j) % 4]  # noqa: E731
    lava, hot = '#f56a22~wet', '#ffc23e~wet'
    m.lathe(cx, [(178, 0), (180, 58), (240, 56), (290, 40), (330, 28), (346, 0)], rock, 11)
    m.lathe(cx, [(330, 0), (332, 27), (380, 32), (410, 32), (424, 22), (428, 0)], rock, 10)
    for k in range(12):
        a = TAU * k / 12
        m.box((cx + math.sin(a) * 76, 166 + k % 2 * 6, math.cos(a) * 72), (42, 38 + k % 3 * 6, 34), rock(k, k * 2), 5, (0, math.degrees(a), 0))
    m.moving('squash_cone', cx, 172)
    m.lathe(cx, [(56, 0), (52, 32), (62, 40), (100, 52), (140, 70), (168, 82), (170, 0)], rock, 13)
    m.lathe(cx, [(51, 0), (51, 28), (55, 0)], hot, 11)
    m.hoop((cx, 54, 0), 35, 35, 8, '#434960', 11, 5, 84)
    for a, long in ((-.95, 100), (-.4, 112), (.05, 78), (.45, 114), (1, 96)):
        pts = []
        for k in range(6):
            t = k / 5
            r = 38 + 38 * t
            w = a + (.13 if k % 2 else -.08) * (k > 0)
            pts.append((cx + math.sin(w) * r, 54 + long * t, math.cos(w) * r + 4, 6 * (1 - t * .6)))
        m.tube(pts, lava, 5)
        m.ball((pts[0][0], 53, pts[0][2]), 8, hot, 6, 4)
    for x, y, r in ((0, 40, 16), (14, 20, 14), (-12, 22, 13), (6, 2, 11)):
        m.ball((cx + x, y, -6), r, '#dfe2ea', 8, 5)
    m.flame((cx, 52, 12), 34, 16, (lava, hot))
    m.part('body')
    for pts in ([(-30, 196), (-20, 226), (-26, 252), (-8, 280)], [(34, 200), (20, 232), (28, 262)], [(4, 190), (0, 214), (10, 240)], [(-14, 348), (2, 372), (-8, 398)], [(16, 352), (10, 380), (18, 404)]):
        m.tube([(cx + x, y, math.sqrt(max(100, (56 - max(0, y - 240) * .3 if y < 330 else 32) ** 2 - x * x)) + 1, 4.5 - i * .7) for i, (x, y) in enumerate(pts)], lava, 5)
    m.cradle(306, 38)
    m.ammo()
    m.ball((0, 6, 0), (84, 80, 82), rock, 8, 6)
    for k in range(5):
        a = TAU * k / 5 + .5
        m.tube([(math.sin(a) * 36, -62, math.cos(a) * 36, 15), (math.sin(a + .2) * 72, -34, math.cos(a + .2) * 72, 13), (math.sin(a - .1) * 82, 2 + k % 2 * 26, math.cos(a - .1) * 80, 9)], lava, 5)
    m.ball((0, -66, 0), (42, 22, 42), hot, 7, 4)
    m.cone((0, -70, 0), (10, -124, 0), 24, lava, 6)
    m.eye((-24, -8, 80), 18)
    m.eye((26, -8, 80), 18)


@launcher
def meteor_blaster(m):
    """A cratered meteor with a clawed arm and a fire under it."""
    cx = m.muzzle[0]
    rock, rock_dk, rock_lt, lava = '#7b7a92', '#55546c', '#9998b0', '#f56a22~wet'
    m.ball((cx, 236, -6), (70, 74, 62), lambda i, j: (rock, rock_dk, rock, rock_lt)[(i * 2 + j) % 4], 14, 9)
    for x, y, r in ((-48, 206, 14), (-40, 262, 17), (46, 268, 15), (44, 192, 11), (-18, 294, 11), (12, 182, 9)):
        z = math.sqrt(max(0, 1 - (x / 70) ** 2 - ((y - 236) / 74) ** 2)) * 62 - 6
        m.hoop((cx + x, y, z), r, r, 4, rock_lt, 10, 4, 0)
        m.ball((cx + x, y, z - 2), (r - 2, r - 2, 3), rock_dk, 8, 3)
    for pts in ([(-20, 172), (-30, 196), (-22, 214)], [(-58, 236), (-44, 240), (-34, 232)], [(30, 214), (54, 230), (58, 246)], [(26, 292), (18, 270), (30, 256)], [(-10, 304), (0, 284), (-8, 272)]):
        m.tube([(cx + x, y, math.sqrt(max(.02, 1 - (x / 70) ** 2 - ((y - 236) / 74) ** 2)) * 62 - 5, 4) for x, y in pts], lava, 5)
    m.lathe(cx, [(300, 0), (296, 38), (306, 42), (318, 36), (322, 0)], rock_dk, 13)
    m.moving('crank', cx, 232, 58)
    m.disc_wheel((cx, 232, 58), 30, 12, GOLD, GOLD_DK, 10)
    m.lathe(cx, [(212, 0), (212, 11), (252, 11), (252, 0)], '#a5703a', 9, 66)
    m.moving('cock_seat', cx, 196, 30)
    m.tube(spline([(cx, 214, 40, 15), (cx - 2, 160, 34, 13), (cx + 3, 110, 16, 13), (cx, 74, 4, 17)], 7), lambda i, j: (rock, rock_dk, rock_lt)[(i + j) % 3], 8)
    m.tube([(cx - 6, 190, 54, 4), (cx + 4, 150, 46, 4), (cx - 3, 116, 32, 3), (cx + 2, 86, 20, 2)], lava, 5)
    for s in (-1, 1):
        m.tube(spline([(cx, 80, 2, 16), (cx + s * 32, 66, 2, 15), (cx + s * 38, 42, 2, 11), (cx + s * 26, 24, 2, 3)], 6), rock_dk, 7)
    m.ball((cx, 52, -4), (30, 24, 14), '#8a5a3a', 10, 5)
    m.part('body')
    for s in (-1, 1):
        m.flame((cx + s * 50, 206, -20), 104, 26, ('#f0562a', '#f8a23a', '#ffe07a'), s * 10)
        m.flame((cx + s * 70, 220, -24), 64, 18, ('#f0562a', '#f8a23a'), s * 12)
    m.moving('swell_fire', cx, 312)
    m.flame((cx, 312, 0), 140, 46, ('#ef4f24', '#f8932f', '#ffd95e'), 0, True)
    for s in (-1, 1):
        m.flame((cx + s * 20, 314, -4), 86, 22, ('#ef4f24', '#f8a23a'), s * 10, True)
    m.part('body')
    for x, y, r in ((-52, 78, 7), (50, 66, 8), (-36, 108, 5), (30, 122, 7)):
        m.ball((cx + x, y, 10), r, rock_dk, 5, 3)
    m.cradle(276, 66)
    m.ammo()
    m.ball((0, 26, 0), 76, lambda i, j: (rock, rock_dk, rock_lt)[(i * 2 + j) % 3], 9, 6)
    for k in range(6):
        a = TAU * k / 6
        m.leaf([(math.sin(a) * 60, 10, math.cos(a) * 60), (math.sin(a) * 58, -48, math.cos(a) * 58), (math.sin(a) * 18, -112 - k % 2 * 20, math.cos(a) * 18)], 30, ('#ef4f24', '#f8a23a')[k % 2])
    m.cone((0, -30, 0), (0, -120, 0), 42, '#ffd95e', 6)
    m.ball((-44, 58, 50), (16, 14, 9), rock_dk, 5, 3)
    m.ball((40, 66, 44), (12, 11, 9), rock_dk, 5, 3)
    m.eye((-26, 20, 72), 18)
    m.eye((26, 20, 72), 18)


@launcher
def rocket_ship_soaker(m):
    """A pink and cream rocket with drooping wings."""
    cx = m.muzzle[0]
    pink, pink_dk, cream, navy = '#ee5f9c', '#c9407c', '#f7eedc', '#3a4068'
    m.lathe(cx, [(0, 0), (4, 5), (22, 22), (44, 36), (48, 40), (90, 50), (130, 56), (188, 58), (200, 58), (212, 58), (260, 56), (300, 46), (328, 34), (334, 0)],
            lambda i, j: pink if i < 3 else GOLD if i in (3,) else cream if i < 6 else ((navy, cream)[(i + j) % 2] if i in (6, 7) else pink), 22, 0, .9)
    m.ball((cx, 2, 0), 6, GOLD, 8, 5)
    m.moving('swell_tank', cx, 150, 48)
    m.puff([(-10, 70), (10, 70), (22, 130), (24, 210), (10, 246), (-10, 246), (-24, 210), (-22, 130)], (cx, 0, 46), 20, pink, '#f79cc4')
    m.tube(spline([(cx - 14, 64, 48, 3), (cx - 27, 140, 58, 3), (cx - 27, 210, 58, 3), (cx, 252, 56, 3), (cx + 27, 210, 58, 3), (cx + 27, 140, 58, 3), (cx + 14, 64, 48, 3)], 12), GOLD, 5)
    m.box((cx, 62, 46), (28, 16, 14), GOLD, 3)
    m.part('body')
    for s in (-1, 1):
        m.star((cx + s * 30, 72, 32), 8, 5, GOLD)
        for y in (124, 152):
            m.eyelet((cx + s * 47, y, 30), 9, GOLD_DK, '#8fd6f2~wet')
    m.star((cx + 36, 268, 42), 13, 6, GOLD)
    def wing(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 48), 84)
        m.tube(spline([(X(cx - 42), 86, -4, 27), (X(cx - 86), 76, -4, 22), (X(cx - 134), 106, 0, 14), (X(cx - 180), 128, 0, 10), (X(cx - 192), 128, 0, 3)], 9), pink, 9, .55)
        for k in range(4):
            x, y = cx - 62 - k * 17, 79 + k * k * 2.6
            m.box((X(x), y, 9 - k * 1.5), (9, 17 - k * 2, 6), '#bfe6f8~wet', 1.5, (0, 0, s * -10 * k))
    m.both(wing)
    m.part('body')
    for s in (-1, 1):
        m.plate([(cx + s * 46, 262, 0), (cx + s * 74, 304, 0), (cx + s * 92, 368, 0), (cx + s * 80, 370, 0), (cx + s * 56, 338, 0), (cx + s * 34, 326, 0)], 17, pink, 4)
    m.plate([(cx - 7, 268, 50), (cx, 250, 52), (cx + 7, 268, 50), (cx + 6, 392, 46), (cx, 406, 46), (cx - 6, 392, 46)], 26, pink_dk, 3)
    m.collar(cx, 318, 334, 36, cream, 14)
    m.lathe(cx, [(330, 0), (330, 27), (344, 30), (364, 32), (368, 28), (356, 0)], navy, 13)
    m.moving('swell_flame', cx, 362)
    m.flame((cx, 362, 0), 62, 27, ('#ef4f24', '#f8a23a', '#ffe07a'), 0, True)
    m.part('body')
    m.tied(cx - 180, 132)
    m.cradle(284, 52)
    m.ammo()
    m.lathe(0, [(-128, 0), (-104, 22), (-60, 48), (0, 56), (56, 46), (76, 28), (80, 0)], lambda i, j: pink if i < 2 or i > 4 else cream, 12)
    for k in range(3):
        a = TAU * k / 3
        x, z = math.sin(a), math.cos(a)
        m.leaf([(x * 40, 20, z * 40), (x * 72, 56, z * 72), (x * 78, 98, z * 78)], 18, pink_dk)
    m.cone((0, 78, 0), (0, 128, 0), 24, '#f8a23a', 6)
    m.eye((-22, -26, 50), 17)
    m.eye((22, -26, 50), 17)


run()
