"""Rungs 50 to 57: springs, stone and salt water."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def stretch_blue_blaster(m):
    """A copper engine round one long blue spring."""
    cx = m.muzzle[0]
    cop, cop_dk, blue = '#c47a45~gold', '#99562c~gold', '#4f8cc8'
    for s in (-1, 1):
        m.tube([(cx + s * 34, 24, 0, 10), (cx + s * 36, 120, 0, 9), (cx + s * 42, 262, 6, 12)], cop, 8)
        for y in (24, 92, 200):
            m.ball((cx + s * 36, y, 0), 15, cop_dk, 8, 5)
        m.rod((cx + s * 22, 330, 8), (cx + s * 22, 446, 14), 10, cop_dk, 7)
    m.box((cx, 30, 0), (72, 28, 26), cop, 5)
    m.lathe(cx, [(258, 0), (258, 50), (270, 56), (330, 54), (352, 40), (356, 0)], cop, 14, 2, .72)
    m.moving('squash', cx, 262)
    m.spring(cx, 56, 258, 19, 7, 9, blue, 0, 7, 6)
    m.moving('ride', cx, 262)
    m.collar(cx, 42, 60, 30, cop, 14)
    m.bow([(cx - 34, 34, 0, 13), (cx - 80, 36, 0, 12), (cx - 130, 58, 0, 11), (cx - 164, 80, 0, 11)], cop, None, 7, True)
    def limb(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 34), 34)
        m.tube([(X(cx - 46), 62, 0, 7), (X(cx - 104), 66, 0, 7), (X(cx - 158), 96, 0, 6)], cop_dk, 6)
        m.lathe(X(cx - 169), [(66, 0), (66, 14), (76, 15), (78, 11), (84, 13), (90, 11), (96, 13), (100, 11), (104, 14), (108, 0)], lambda i, j: cop if i < 2 or i > 7 else blue, 9)
    m.both(limb)
    m.moving('spinz_b', cx + 44, 344, 44)
    m.disc_wheel((cx + 44, 344, 44), 23, 9, cop, cop_dk, 8)
    m.moving('crank', cx, 304, 44)
    m.disc_wheel((cx, 304, 46), 42, 11, cop, cop_dk, 11)
    m.rod((cx, 304, 54), (cx - 42, 346, 56), 6, cop_dk, 6)
    m.ball((cx - 44, 349, 60), 12, blue, 9, 6)
    m.moving('plunge', cx, 392, 24)
    m.rod((cx, 340, 24), (cx, 404, 24), 8, STEEL)
    m.ball((cx, 408, 24), 13, blue, 9, 6)
    m.part('body')
    m.side_lathe(430, [(cx - 34, 0), (cx - 34, 15)] + [(cx - 26 + k * 7.5, 15 if k % 2 else 10) for k in range(8)] + [(cx + 34, 15), (cx + 34, 0)], lambda i, j: cop if i in (0, 1, 9, 10) else blue, 9, 14)
    m.tied(cx - 169, 87)
    m.cradle(378, 36)
    m.ammo()
    m.tube([(math.sin(TAU * i / 7) * 52, -58 + 116 * i / 28, math.cos(TAU * i / 7) * 52, 13) for i in range(29)], blue, 5)
    for y in (-76, 76):
        m.lathe(0, [(y - 13, 0), (y - 13, 56), (y + 13, 56), (y + 13, 0)], cop, 10)
    m.eye((-20, -78, 52), 13)
    m.eye((20, -78, 52), 13)


@launcher
def castle_cannon(m):
    """A stone turret with a wooden arm and pink pennants."""
    cx = m.muzzle[0]
    stone, stone_dk, stone_lt = '#c3c8d2', '#8e95a8', '#dfe2e8'
    brick = lambda i, j: (stone, stone_lt, stone, stone_dk)[(i * 3 + j) % 4]  # noqa: E731
    m.lathe(cx, [(252, 0), (252, 58), (266, 60), (280, 56), (298, 54), (316, 50), (332, 46), (332, 0)], brick, 18)
    m.lathe(cx, [(212, 0), (222, 50), (212, 52), (212, 66), (246, 66), (258, 56), (258, 0)], lambda i, j: stone_dk if i < 1 else brick(i, j), 18)
    for k in range(9):
        a = TAU * k / 9
        m.box((cx + math.sin(a) * 59, 204, math.cos(a) * 59), (24, 22, 15), stone if k % 2 else stone_lt, 2.5, (0, -math.degrees(a) if False else math.degrees(a), 0))
    m.lathe(cx, [(326, 0), (326, 36), (350, 32), (372, 30), (394, 30), (406, 38), (440, 40), (440, 0)], brick, 14)
    m.plate([(cx - 13, 322, 52), (cx - 13, 298, 55), (cx, 286, 57), (cx + 13, 298, 55), (cx + 13, 322, 52)], 9, WOOD, 2)
    m.studs([(cx + 6, 308, 56)], 3)
    for s in (-1, 1):
        m.plate([(cx + s * 34 - 6, 292, 44), (cx + s * 34 - 6, 278, 45), (cx + s * 34, 270, 46), (cx + s * 34 + 6, 278, 45), (cx + s * 34 + 6, 292, 44)], 6, '#2f3450', 1)
        m.rod((cx + s * 56, 214, 12), (cx + s * 56, 172, 12), 3, GOLD, 6)
        m.ball((cx + s * 56, 170, 12), 5, GOLD, 6, 4)
        m.box((cx + s * 22, 214, 10), (12, 44, 34), SILVER_DK, 3)
    m.moving('wag', cx, 212, 12)
    for s in (-1, 1):
        m.plate([(cx + s * 56, 174, 14), (cx + s * 90, 182, 18), (cx + s * 80, 188, 16), (cx + s * 92, 200, 18), (cx + s * 56, 196, 14)], 4, PINK, 1)
    m.moving('cock_seat', cx, 218, 10)
    m.tube([(cx, 226, 10, 15), (cx, 150, 4, 14), (cx, 90, 0, 12)], WOOD, 8)
    for y in (98, 158, 214):
        m.box((cx, y, 4), (32, 13, 32), SILVER_DK, 3)
    m.hoop((cx, 42, 0), 34, 34, 10, WOOD, 16, 7)
    m.cup((cx, 42, 2), 28, 26, LEATHER, '#6d3a20~leather', 60, None, 12)
    m.part('body')
    m.cradle(368, 34)
    m.ammo()
    for k in range(3):
        m.lathe(0, [(-60 + k * 44, 0), (-60 + k * 44, 78 - (k == 0) * 6), (-18 + k * 44, 78), (-18 + k * 44, 0)], lambda i, j, k=k: (stone, stone_lt, stone_dk)[(j + k) % 3], 10)
    for k in range(5):
        a = TAU * k / 5
        m.box((math.sin(a) * 58, -72, math.cos(a) * 58), (34, 30, 26), stone_lt, 0, (0, math.degrees(a), 0))
    m.eye((-26, -10, 74), 17)
    m.eye((26, -10, 74), 17)
    m.tube([(-16, 26, 78, 5), (0, 33, 80, 5), (16, 26, 78, 5)], INK, 4)


@launcher
def kraken_cannon(m):
    """A purple kraken with every arm in the air."""
    cx = m.muzzle[0]
    skin, skin_dk, pale = '#8a63c4', '#5a4aa0', '#d79be0'
    def suckers(pts, every=2):  # noqa: E306
        for i, (x, y, z, r) in enumerate(pts):
            if i % every == 1:
                m.ball((x, y, z + r * .8), (r * .5, r * .5, r * .3), pale, 6, 3)
    def arm(X, s):  # noqa: E306
        rows = (([(26, 170, -6, 18), (44, 120, -4, 16), (48, 70, 0, 13), (60, 24, 0, 10), (82, 12, 0, 8), (90, 34, 0, 6), (76, 40, 0, 4)], True),
                ([(40, 186, 0, 18), (92, 150, 4, 15), (106, 104, 4, 12), (138, 82, 4, 11), (162, 96, 4, 9), (152, 122, 4, 7), (136, 110, 4, 5)], False),
                ([(42, 208, 10, 19), (84, 190, 18, 15), (124, 188, 16, 11), (144, 206, 14, 8), (130, 224, 14, 5)], False))
        for pts, up in rows:
            line = spline([(X(cx - x), y, z, r) for x, y, z, r in pts], 11)
            m.tube(line, skin if up else '#7a58b8', 7)
            suckers(line, 3)
    m.both(arm)
    m.moving('swell', cx, 224)
    m.lathe(cx, [(108, 0), (116, 14), (136, 30), (168, 41), (200, 43), (226, 38), (240, 0)], skin, 16, 6, .95)
    for x, y in ((-22, 146), (-28, 160), (20, 150), (26, 168), (-14, 134)):
        m.ball((cx + x, y, 40 - abs(x) * .5 - (160 - y) * .3), 4, '#f7d469', 5, 3)
    for s in (-1, 1):
        m.ball((cx + s * 20, 192, 42), (13, 10, 8), '#f3e9fb', 8, 4, s * 18)
        m.ball((cx + s * 19, 193, 49), (6, 7, 4), INK, 6, 3)
        m.tube([(cx + s * 6, 186, 48, 6), (cx + s * 34, 172, 40, 6)], skin_dk, 6)
    m.part('body')
    m.tube(spline([(cx + 6, 230, 14, 24), (cx + 40, 262, 30, 18), (cx + 74, 270, 28, 14), (cx + 78, 294, 26, 10), (cx + 56, 302, 26, 7), (cx + 52, 288, 26, 5)], 11), skin, 8)
    m.tube(spline([(cx - 6, 230, 14, 24), (cx - 50, 252, 26, 18), (cx - 74, 282, 26, 15), (cx - 56, 318, 30, 12), (cx - 32, 330, 34, 9), (cx - 38, 352, 32, 6), (cx - 54, 344, 32, 5)], 12), skin, 8)
    m.tube(spline([(cx, 232, 0, 34), (cx + 2, 300, 0, 30), (cx - 8, 366, 0, 32), (cx - 8, 414, 0, 26), (cx - 6, 432, 0, 14)], 9), skin_dk, 12)
    m.swirl((cx - 8, 384, 34), 24, '#a77fdc', 6, 1.8, 15)
    m.star((cx + 10, 414, 24), 9, 5, '#f7d469')
    m.star((cx + 14, 330, 30), 7, 4, '#f7d469')
    m.tied(cx - 146, 50)
    m.cradle(360, 32)
    m.ammo()
    m.lathe(0, [(-98, 0), (-84, 34), (-48, 62), (-4, 70), (30, 60), (44, 0)], skin, 12)
    for k in range(6):
        a = TAU * k / 6 + .3
        m.tube([(math.sin(a) * 36, 26, math.cos(a) * 36, 20), (math.sin(a) * 72, 62, math.cos(a) * 72, 14), (math.sin(a) * 98, 44, math.cos(a) * 98, 6)], '#7a58b8', 5)
    m.eye((-24, -16, 58), 18)
    m.eye((24, -16, 58), 18)


@launcher
def submarine_soaker(m):
    """A yellow submarine with a brass bow, portholes, a crank and a propeller."""
    cx = m.muzzle[0]
    hull, hull_dk, brass, glass = '#f4bc34', '#cf8f1e', '#c98a35~gold', '#8fcdea~wet'
    m.lathe(cx, [(4, 0), (8, 16), (32, 40), (40, 47), (46, 50), (100, 62), (170, 64), (230, 58), (240, 58), (290, 40), (322, 24), (326, 0)],
            lambda i, j: hull_dk if i in (3, 8) else hull, 20, 0, .9)
    m.studs([(cx + math.sin(a) * 50, 43, math.cos(a) * 46) for a in (-1.2, -.6, 0, .6, 1.2)] + [(cx + math.sin(a) * 60, 235, math.cos(a) * 54) for a in (-1.2, -.6, 0, .6, 1.2)], 4, brass)
    for s in (-1, 1):
        for y in (92, 154, 216):
            x, z = (52, 30) if y > 100 else (46, 32)
            m.disc_wheel((cx + s * x, y, z + 4), 21, 12, brass, glass)
            m.ball((cx + s * x - 5, y - 8, z + 8), (4, 7, 2), WHITE, 5, 3, 30)
        m.tube([(cx + s * 30, 266, 24, 3), (cx + s * 36, 286, 26, 4), (cx + s * 24, 290, 28, 3)], '#46b39a', 5)
    m.lathe(cx, [(122, 0), (126, 16), (150, 24), (176, 24), (184, 0)], hull_dk, 12, 52, .8)
    m.hoop((cx, 150, 72), 15, 20, 4, brass, 12, 4)
    m.moving('swell_periscope', cx, 130, 62)
    m.tube([(cx, 130, 62, 8), (cx, 84, 58, 8), (cx, 74, 62, 10)], SILVER, 8)
    m.eyelet((cx, 74, 74), 9, SILVER_DK, glass)
    m.part('body')
    m.bow([(cx - 50, 80, 0, 15), (cx - 102, 82, 0, 12), (cx - 146, 116, 0, 10), (cx - 184, 142, 0, 8), (cx - 190, 134, 0, 6)], brass, None, 9, True)
    m.part('body')
    for s in (-1, 1):
        m.plate([(cx + s * 34, 286, 8), (cx + s * 78, 306, 8), (cx + s * 72, 326, 8), (cx + s * 24, 322, 8)], 13, brass, 3)
    m.plate([(cx - 6, 254, 60), (cx + 6, 254, 60), (cx + 6, 322, 52), (cx - 6, 322, 52)], 34, brass, 3)
    m.collar(cx, 316, 344, 24, brass, 14)
    m.moving('spinx', cx + 80, 180, 4)
    m.rod((cx + 58, 180, 4), (cx + 82, 180, 4), 8, brass, 7)
    m.rod((cx + 82, 180, 4), (cx + 82, 208, 4), 6, brass, 6)
    m.rod((cx + 82, 200, 4), (cx + 126, 200, 4), 8, WOOD, 7)
    m.moving('spinz', cx, 366, 26)
    m.ball((cx, 366, 28), (13, 13, 14), SILVER, 9, 5)
    for k in range(3):
        a = TAU * k / 3
        m.leaf([(cx + math.sin(a) * 6, 366 - math.cos(a) * 6, 24), (cx + math.sin(a) * 28, 366 - math.cos(a) * 28, 28), (cx + math.sin(a + .1) * 48, 366 - math.cos(a + .1) * 48, 24)], 18, SILVER)
    m.part('body')
    m.rod((cx, 336, 6), (cx, 366, 20), 9, SILVER_DK, 7)
    m.tied(cx - 180, 146)
    m.cradle(268, 50)
    m.ammo()
    m.lathe(0, [(-112, 0), (-100, 34), (-56, 58), (20, 60), (72, 36), (92, 0)], hull, 12)
    m.disc_wheel((0, -24, 58), 34, 14, brass, glass)
    for s in (-1, 1):
        m.ball((s * 11, -24, 60), (6, 9, 5), INK, 6, 3)
        m.plate([(s * 30, 56, 6), (s * 70, 78, 6), (s * 62, 100, 6), (s * 16, 86, 6)], 12, brass, 0)
    m.box((0, 24, 62), (18, 34, 26), brass, 3)
    m.leaf([(-34, 100, 0), (0, 98, 4), (34, 100, 0)], 13, SILVER)


@launcher
def surf_soaker(m):
    """A bright surfboard riding a curl of sea."""
    cx = m.muzzle[0]
    sea, sea_dk, foam = '#6fc3e8~wet', '#3f8fcb~wet', '#f3fbff'
    board = [(-24, 398), (-44, 330), (-52, 250), (-48, 160), (-28, 96), (0, 70), (28, 96), (48, 160), (52, 250), (44, 330), (24, 398), (0, 384)]
    m.plate([(cx + x, y, 10 - (y - 230) ** 2 * .0005) for x, y in board], 16, '#f39a4a', 4)
    def band(y0, y1, slope, c, z):  # noqa: E306
        w = lambda y: 49 * math.sin(math.pi * min(1, max(0.02, (y - 62) / 380))) ** .62  # noqa: E731
        pts = [(cx - w(y0 + slope), y0 + slope, z), (cx + w(y0 - slope), y0 - slope, z), (cx + w(y1 - slope), y1 - slope, z), (cx - w(y1 + slope), y1 + slope, z)]
        m.plate(pts, 5, c, 1)
    band(140, 196, 18, '#48c1b8', 12)
    band(206, 218, 18, '#ffd45c', 13)
    band(228, 292, 18, '#48c1b8', 12)
    band(302, 314, 16, '#ffd45c', 11)
    band(324, 372, 6, '#ee5f9a', 9)
    for x, y, r in ((-20, 172, 17), (22, 250, 17), (-18, 276, 13), (6, 126, 12)):
        m.flower((cx + x, y, 14), r, '#f77fb4' if y != 126 else '#fff0c8', '#ffd45c')
    for x, y, r in ((22, 146, 10), (22, 180, 7), (-18, 222, 9)):
        m.star((cx + x, y, 16), r, 4, WHITE, 4, .3)
    m.rod((cx, 80, 18), (cx, 380, 14), 2, '#d9662f', 4)
    m.moving('wag_wave', cx + 10, 250, -30)
    n = 13
    curve = spline([(cx + 34, 270, -28, 12), (cx + 74, 200, -26, 42), (cx + 74, 120, -24, 50), (cx + 36, 56, -20, 42), (cx - 12, 24, -14, 30), (cx - 50, 40, -8, 20), (cx - 66, 72, -4, 8)], n)
    m.tube(curve, lambda i, j: sea if j % 3 else sea_dk, 9, .55)
    m.tube(spline([(cx + 24, 210, -8, 6), (cx + 54, 160, -2, 10), (cx + 50, 100, 2, 11), (cx + 16, 62, 6, 9), (cx - 18, 54, 8, 6)], 8), '#bfe8f8~wet', 6, .5)
    for i, (x, y, z, r) in enumerate(curve[3:]):
        out = (x - cx - 6, y - 140)
        k = math.hypot(*out)
        m.ball((x + out[0] / k * r * .75, y + out[1] / k * r * .75, z + 8), 11 + i % 3 * 4, foam, 7, 4)
    for x, y, r in ((-66, 82, 11), (-58, 96, 8), (-74, 64, 9), (-84, 40, 5), (104, 60, 5), (112, 88, 4)):
        m.ball((cx + x, y, 0), r, foam if r > 6 else sea, 7, 4)
    m.tube(spline([(cx - 36, 152, -14, 5), (cx - 66, 146, -10, 11), (cx - 92, 126, -8, 9), (cx - 104, 98, -6, 4)], 6), sea, 7, .6)
    m.ball((cx - 104, 98, -4), 9, foam, 7, 4)
    m.part('body')
    m.tied(cx - 54, 46)
    m.cradle(330, 46)
    m.ammo()
    m.tube(spline([(-70, 66, 0, 40), (0, 74, 0, 48), (62, 48, 0, 46), (74, -14, 0, 38), (34, -66, 0, 28), (-18, -70, 0, 18), (-40, -40, 0, 8)], 9), lambda i, j: sea if j % 3 else sea_dk, 8)
    for x, y, r in ((92, 22, 20), (92, -36, 19), (54, -86, 18), (6, -96, 17), (-34, -78, 15), (-46, -44, 12)):
        m.ball((x, y, 6), r, foam, 6, 4)
    m.eye((-10, 58, 44), 17)
    m.eye((30, 50, 44), 17)


@launcher
def jetski_jetter(m):
    """A pink jet ski, handlebars toward you, throwing a wave behind."""
    cx = m.muzzle[0]
    pink, pink_dk, teal, dark, sea = '#ee5f9f', '#c93f7f', '#53b7c9', '#3d4360', '#7cc9ec~wet'
    out = [(0, 4, 0), (30, 50, 0), (54, 110, 0), (66, 200, 4), (68, 300, 10), (54, 340, 12)]
    full = [(cx + x, y, z) for x, y, z in out] + [(cx - x, y, z) for x, y, z in out[:0:-1]]
    m.plate(full, 44, teal, 8)
    inner = [(0, 10, 12), (22, 54, 14), (42, 114, 16), (52, 200, 18), (52, 300, 22)]
    m.plate([(cx + x, y, z) for x, y, z in inner] + [(cx - x, y, z) for x, y, z in inner[:0:-1]], 30, pink, 7)
    m.plate([(cx - 36, 134, 20), (cx + 36, 134, 20), (cx + 42, 316, 26), (cx - 42, 316, 26)], 8, dark, 3)
    m.plate([(cx, 20, 18), (cx + 22, 64, 26), (cx + 26, 84, 28), (cx, 74, 34), (cx - 26, 84, 28), (cx - 22, 64, 26)], 12, '#a9dcf0~wet', 2)
    m.box((cx, 104, 30), (46, 42, 26), dark, 7)
    m.moving('swell_seat', cx, 240, 30)
    m.ball((cx, 184, 28), (38, 44, 26), sea, 12, 7)
    m.lathe(cx, [(184, 0), (184, 42), (196, 45), (226, 44), (232, 41), (240, 41), (246, 44), (290, 42), (312, 30), (318, 0)], lambda i, j: teal if i in (4, 5) else pink, 14, 32, .72)
    m.ball((cx - 20, 212, 60), (5, 14, 3), WHITE, 6, 3, 8)
    m.moving('nod_bars', cx, 108, 42)
    def bar(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 10), 106, 44, 9), (X(cx - 56), 108, 46, 8), (X(cx - 92), 126, 48, 8)], 4), SILVER, 7)
        m.tube([(X(cx - 92), 128, 48, 11), (X(cx - 150), 154, 50, 11)], pink if s < 0 else teal, 8)
        for k in range(4):
            x, y = cx - 98 - k * 13, 131 + k * 5.8
            m.ball((X(x), y, 48), (4, 13, 13), pink_dk if s < 0 else '#2f8fa0', 7, 4, s * -24)
        m.ball((X(cx - 160), 159, 50), (12, 18, 18), pink_dk, 9, 5, s * -24)
        m.tube([(X(cx - 70), 104, 56, 4), (X(cx - 112), 104, 62, 4)], dark, 5)
    m.both(bar)
    m.moving('wag_wake', cx, 330, 30)
    for a, r, w in ((0, 60, 24), (.9, 44, 18), (1.9, 26, 12)):
        m.tube(spline([(cx + 62 - a * 6, 318, 24 + a * 6, 5), (cx + r, 372, 32 + a * 6, w * .8), (cx, 396 - a * 14, 36 + a * 6, w), (cx - r, 370 - a * 6, 34 + a * 6, w), (cx - r * .8, 330 - a * 4, 32 + a * 6, w * .7), (cx - r * .3, 324, 32 + a * 6, 4)], 9),
               sea if a else '#5aa9dc~wet', 8, .7)
    for k in range(9):
        t = k / 8 * 2.9 - .2
        m.ball((cx + math.cos(t) * 66, 344 + math.sin(t) * 58, 36), 10 + k % 3 * 3, '#f3fbff', 7, 4)
    m.part('body')
    m.tied(cx - 160, 160)
    m.cradle(286, 62)
    m.ammo()
    m.plate([(0, -112, 20), (40, -50, 26), (50, 40, 30), (38, 88, 30), (-38, 88, 30), (-50, 40, 30), (-40, -50, 26)], 48, pink, 9)
    m.ball((0, -36, 30), (26, 32, 18), '#a9dcf0~wet', 8, 5)
    m.ball((0, 40, 34), (28, 38, 22), teal, 8, 5)
    m.eye((-13, -34, 44), 13)
    m.eye((13, -34, 44), 13)
    m.tube([(-56, 6, 44, 9), (0, 0, 46, 8), (56, 6, 44, 9)], dark, 5)
    for x in (-34, 0, 34):
        m.ball((x, 98, 6), 21, '#f3fbff', 6, 4)


@launcher
def speedboat_spray(m):
    """A mint speedboat under a five-bladed rotor, propeller at its heel."""
    cx = m.muzzle[0]
    mint, mint_dk, pink, blue = '#a5e3c4', '#6fbf9c', '#ee5f86', '#4f8fc8'
    out = [(0, 2, 0), (24, 44, 0), (44, 100, 2), (54, 180, 6), (52, 262, 10), (30, 296, 12)]
    m.plate([(cx + x, y, z) for x, y, z in out] + [(cx - x, y, z) for x, y, z in out[:0:-1]], 48, mint, 8)
    m.plate([(cx + 4, 12, 3), (cx + 22, 50, 5), (cx + 40, 104, 7), (cx + 28, 96, 9), (cx + 10, 52, 9)], 8, pink, 2)
    m.plate([(cx - 4, 12, 3), (cx - 22, 50, 5), (cx - 40, 104, 7), (cx - 28, 96, 9), (cx - 10, 52, 9)], 8, pink, 2)
    m.plate([(cx - 26, 90, 12), (cx, 70, 16), (cx + 26, 90, 12), (cx + 26, 104, 14), (cx - 26, 104, 14)], 12, '#a9dcf0~wet', 3)
    m.plate([(cx - 34, 150, 14), (cx + 34, 150, 14), (cx + 34, 206, 18), (cx - 34, 206, 18)], 9, blue, 3)
    for k in range(4):
        m.strip((cx - 24 + k * 16, 156, 14.6), (cx - 24 + k * 16, 200, 18), 3, '#7cc9ec~wet')
    m.tube([(cx - 46, 204, 14, 6), (cx, 194, 26, 7), (cx + 46, 204, 14, 6)], pink, 6)
    for x, z in ((-52, 8), (0, 24), (52, 8)):
        m.plate([(cx + x - 7, 214, z), (cx + x + 7, 214, z), (cx + x * 1.3 + 9, 276, z + 2), (cx + x * 1.3 - 9, 276, z + 2)], 22, pink, 4)
    m.box((cx, 282, 6), (72, 24, 44), blue, 7)
    m.rod((cx, 104, 10), (cx, 128, 44), 9, SILVER_DK)
    m.moving('spinz_tie', cx, 128, 50)
    m.disc_wheel((cx, 128, 54), 27, 16, pink, SILVER)
    for k in range(5):
        a = math.pi + TAU * k / 5
        dx, dy = math.sin(a), -math.cos(a)
        m.tube([(cx + dx * 20, 128 + dy * 20, 46, 11), (cx + dx * 66, 128 + dy * 66, 46, 15), (cx + dx * 108, 128 + dy * 108, 46, 15)], mint if k % 2 else '#8fd8b4', 7, .4)
        m.ball((cx + dx * 102, 128 + dy * 102, 54), 9, SILVER, 7, 4)
    m.part('body')
    m.lathe(cx, [(288, 0), (288, 20), (384, 17), (388, 0)], lambda i, j: mint if j % 2 else mint_dk, 12)
    m.moving('spinz_b', cx, 402, 14)
    m.ball((cx, 402, 14), 10, SILVER_DK, 8, 5)
    for k in range(3):
        a = TAU * k / 3 + .5
        m.leaf([(cx + math.sin(a) * 5, 402 - math.cos(a) * 5, 14), (cx + math.sin(a) * 18, 402 - math.cos(a) * 18, 17), (cx + math.sin(a) * 29, 402 - math.cos(a) * 29, 14)], 13, SILVER)
    m.part('body')
    m.tied(cx - 88, 78)
    m.cradle(338, 20)
    m.ammo()
    m.lathe(0, [(-116, 0), (-80, 30), (-20, 54), (50, 56), (84, 40), (88, 0)], lambda i, j: pink if i < 1 else mint if j % 3 else '#fbfaf5', 12, 0, .85)
    m.leaf([(-92, 6, 50), (0, 6, 62), (92, 6, 50)], 20, pink)
    m.leaf([(0, -76, 50), (0, 6, 62), (0, 88, 50)], 20, pink)
    m.ball((0, 6, 66), 19, SILVER, 7, 4)
    m.eye((-20, -42, 38), 14)
    m.eye((20, -42, 38), 14)


@launcher
def neptunes_trident(m):
    """A golden trident on a sea-god's bow, a pearl of ocean in its heart."""
    cx = m.muzzle[0]
    teal, teal_dk, sea = '#5fb9c6', '#2f8496', '#7cc9ec~wet'
    m.moving('swell_trident', cx, 118)
    m.tube([(cx, 112, 0, 8), (cx, 60, 0, 7), (cx, 34, 0, 6)], GOLD, 8)
    m.plate([(cx, 0, 4), (cx + 15, 36, 4), (cx + 5, 30, 4), (cx - 5, 30, 4), (cx - 15, 36, 4)], 9, GOLD, 2)
    for s in (-1, 1):
        m.tube(spline([(cx, 100, 0, 8), (cx + s * 28, 96, 0, 8), (cx + s * 40, 70, 0, 7), (cx + s * 40, 40, 0, 6)], 6), GOLD, 7)
        m.plate([(cx + s * 40, 20, 4), (cx + s * 52, 54, 4), (cx + s * 40, 46, 4), (cx + s * 28, 52, 4)], 8, GOLD, 2)
    m.eyelet((cx, 92, 10), 9, GOLD_DK, sea)
    m.collar(cx, 106, 122, 14, GOLD, 12)
    m.part('body')
    m.bow([(cx - 12, 150, 0, 17), (cx - 56, 136, 0, 15), (cx - 108, 164, 0, 12), (cx - 150, 204, 0, 9), (cx - 184, 206, 0, 8), (cx - 188, 190, 0, 6)], teal, None, 10, True)
    def gilt(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 12), 150)
        for k, (x, y) in enumerate(((24, 128), (50, 122), (80, 134), (106, 150))):
            m.leaf([(X(cx - x + 14), y + 10, 6), (X(cx - x), y, 9), (X(cx - x - 22), y + 8 + k * 3, 6)], 12 - k, GOLD)
    m.both(gilt)
    m.part('body')
    m.lathe(cx, [(118, 0), (118, 12), (160, 15), (200, 17), (214, 26), (214, 0)], lambda i, j: GOLD if j % 2 else GOLD_DK, 12)
    for s in (-1, 1):
        m.tube(spline([(cx + s * 16, 246, 6, 10), (cx + s * 38, 220, 8, 12), (cx + s * 36, 192, 8, 10), (cx + s * 22, 186, 8, 7), (cx + s * 22, 200, 10, 5)], 7), teal, 7)
        m.swirl((cx + s * 32, 254, 26), 12, sea, 4, 1.5, 9)
    m.lathe(cx, [(216, 0), (222, 34), (250, 48), (300, 50), (336, 34), (344, 28), (420, 24), (440, 30), (456, 22), (462, 0)], teal_dk, 14, 0, .8)
    for k in range(5):
        a = (k - 2) * .5
        m.leaf([(cx, 240, 42), (cx + math.sin(a) * 14, 240 - math.cos(a) * 14, 45), (cx + math.sin(a) * 26, 240 - math.cos(a) * 26, 42)], 6, '#f7e0a0')
    m.hoop((cx, 288, 34), 46, 46, 6, GOLD, 18, 6)
    m.moving('spinz_pearl', cx, 288, 40)
    m.ball((cx, 288, 34), (41, 41, 22), sea, 14, 7)
    m.swirl((cx, 288, 57), 26, WHITE, 5, 1.7, 14)
    m.ball((cx - 14, 270, 56), (8, 5, 3), WHITE, 6, 3, -34)
    m.part('body')
    m.twine(cx, 346, 432, 29, 5, 2, GOLD, 8, 5, 0, 26)
    for k in range(5):
        a = (k - 2) * .5
        m.leaf([(cx, 452, 22), (cx + math.sin(a) * 14, 452 - math.cos(a) * 14, 26), (cx + math.sin(a) * 25, 452 - math.cos(a) * 25, 23)], 6, GOLD)
    m.tied(cx - 178, 212)
    m.cradle(384, 27)
    m.ammo()
    m.ball((0, 6, 0), 84, lambda i, j: sea if (i + j) % 4 else '#a9dcf0~wet', 12, 7)
    m.tube([(math.sin(TAU * k / 12) * 86, 20, math.cos(TAU * k / 12) * 86, 8) for k in range(12)], GOLD, 5, loop=True)
    for x in (-34, 0, 34):
        m.cone((x, -58 if x else -70, 0), (x * 1.2, -112 if x else -128, 0), 14, GOLD, 5)
    m.eye((-26, -14, 74), 17)
    m.eye((26, -14, 74), 17)


run()
