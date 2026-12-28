"""Rungs 78 to 90: the top of the ladder, and the macaron."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403

SNOW, ICE_ = '#f7fcff', '#d9f1fc~wet'
NIGHT, NIGHT_DK, LILAC = '#4b3f9e', '#2c2a6a', '#b79bee'


def planet(m, at, r, colour, ring, segs=9):
    m.ball(at, r, colour, segs, 5)
    m.orbit(at, r * 1.65, r * .17, ring, 20, -18, 12, 4)


@launcher
def saucer_spinner(m):
    """A flying saucer with a galaxy under glass, on a stalk."""
    cx = m.muzzle[0]
    shell, shell_dk, teal, glass = '#5fc0d6', '#3b93b0', '#86dccb', '#bfe8f6~wet'
    m.moving('spiny_saucer', cx, 214, 0)
    m.lathe(cx, [(178, 0), (178, 78), (196, 118), (214, 134), (224, 134), (244, 112), (268, 70), (278, 40), (280, 0)], lambda i, j: (shell, shell, teal, shell_dk)[min(i // 2, 3)], 24)
    for k in range(12):
        a = TAU * k / 12
        m.ball((cx + math.sin(a) * 118, 241, math.cos(a) * 118), 11, GOLD, 7, 4)
    m.part('body')
    m.hoop((cx, 178, 0), 78, 78, 7, GOLD, 22, 6, 90)
    m.moving('swell_dome', cx, 180)
    m.lathe(cx, [(98, 0), (102, 30), (118, 54), (142, 70), (176, 74), (180, 0)], glass, 18)
    m.swirl((cx, 142, 71), 34, '#5fa8dc~wet', 6, 2, 16)
    for x, y, z, r in ((-40, 128, 56, 5), (36, 118, 52, 4), (44, 150, 60, 5), (-20, 112, 50, 3)):
        m.ball((cx + x, y, z), r, WHITE, 6, 3)
    m.part('body')
    def horn_(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 74), 160, 0)
        pts = spline([(X(cx - 72), 166, 0, 22), (X(cx - 116), 140, 0, 18), (X(cx - 150), 102, 0, 13), (X(cx - 142), 78, 0, 10), (X(cx - 118), 78, 0, 3)], 9)
        m.tube(pts, lambda i, j: '#f7e6a8' if j in (1, 2) else teal, 9)
    m.both(horn_)
    m.part('body')
    m.tube([(cx, 270, 0, 28), (cx + 6, 310, 0, 21), (cx + 6, 350, 0, 19), (cx + 8, 390, 0, 24)], teal, 11)
    m.collar(cx + 8, 382, 394, 27, GOLD, 13)
    m.ball((cx + 8, 408, 0), (31, 22, 29), shell, 12, 6)
    m.tied(cx - 151, 98)
    m.cradle(334, 22)
    m.ammo()
    m.lathe(0, [(-14, 0), (-14, 50), (6, 112), (18, 114), (44, 60), (54, 0)], lambda i, j: shell if i < 2 else shell_dk, 14)
    m.lathe(0, [(-72, 0), (-64, 34), (-38, 54), (-10, 58), (-10, 0)], glass, 10)
    for k in range(6):
        a = TAU * k / 6 + .5
        m.ball((math.sin(a) * 96, 4, math.cos(a) * 96), 12, GOLD, 5, 3)
    m.eye((-20, -34, 50), 17)
    m.eye((20, -34, 50), 17)


@launcher
def hover_suck_blaster(m):
    """Pipes for a fork, four jet bells and a hose tail."""
    cx = m.muzzle[0]
    blue, blue_dk, copper, steel = '#4a8fc0', '#336a96', '#c47a45~gold', '#8b93ab~gold'
    def pipe(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 26), 150, 0, 16), (X(cx - 60), 126, 0, 16), (X(cx - 92), 84, 0, 16), (X(cx - 99), 6, 0, 16)], 7), blue, 10)
        m.collar(X(cx - 98), 36, 50, 21, copper, 11)
        m.ball((X(cx - 74), 108, 0), (22, 14, 21), copper, 10, 5, s * -46)
        m.lathe(X(cx - 99), [(3, 0), (3, 12), (5, 0)], INK, 9)
        m.lathe(X(cx - 99), [(4, 0), (0, 15), (3, 19), (10, 18), (10, 0)], blue_dk, 10)
    m.both(pipe)
    m.lathe(cx, [(132, 0), (136, 26), (160, 36), (190, 42), (196, 40), (200, 46), (290, 46), (296, 40)], lambda i, j: copper if i < 4 else blue, 16)
    m.lathe(cx, [(288, 0), (290, 50), (304, 50), (312, 42), (338, 30), (352, 18), (354, 0)], copper, 16)
    m.studs([(cx + math.sin(a) * 50, 297, math.cos(a) * 50) for a in (-1.1, -.55, 0, .55, 1.1)], 4, GOLD)
    m.eyelet((cx, 166, 38), 13, GOLD, '#7cc9ec~wet')
    m.puff([(0, 206), (13, 216), (13, 270), (0, 280), (-13, 270), (-13, 216)], (cx, 0, 44), 9, copper)
    for k in range(5):
        m.strip((cx - 9, 222 + k * 11, 54), (cx + 9, 222 + k * 11, 54), 5, '#7a4526')
    def jet(X, s):  # noqa: E306
        m.moving('flapr' if s > 0 else 'flapl', X(cx - 40), 220, 0)
        for x0, y0, x1, y1, ang in ((-36, 178, -76, 186, 62), (-42, 224, -74, 256, 14)):
            a = math.radians(ang)
            dx, dy = -math.sin(a), math.cos(a)
            m.tube(spline([(X(cx + x0), y0, 0, 14), (X(cx + (x0 + x1) / 2 - 6), (y0 + y1) / 2 - 8, 2, 14), (X(cx + x1), y1, 4, 14)], 4), steel, 8)
            m.tube([(X(cx + x1 - dx * 4), y1 - dy * 4, 4, 17), (X(cx + x1 + dx * 14), y1 + dy * 14, 4, 21), (X(cx + x1 + dx * 42), y1 + dy * 42, 4, 32), (X(cx + x1 + dx * 46), y1 + dy * 46, 4, 27)], blue_dk, 10)
            for w, long, c, z in ((24, 64, '#f8932f', 4), (15, 46, '#ffe07a', 16)):
                m.leaf([(X(cx + x1 + dx * 40), y1 + dy * 40, z), (X(cx + x1 + dx * (40 + long * .4)), y1 + dy * (40 + long * .4), z), (X(cx + x1 + dx * (40 + long)), y1 + dy * (40 + long) - 6, z)], w, c)
    m.both(jet)
    m.moving('squash_hose', cx, 350)
    m.tube([(cx + (0 if k < 7 else (k - 6) * 4), 350 + k * 8.4, 0, 19 if k % 2 else 14) for k in range(11)], steel, 9)
    m.tied(cx - 100, 24)
    m.cradle(322, 40)
    m.ammo()
    m.lathe(0, [(-66, 0), (-60, 44), (-20, 74), (38, 74), (66, 44), (70, 0)], lambda i, j: copper if i in (0, 4) else blue, 12)
    m.lathe(0, [(-64, 0), (-64, 20), (-104, 34), (-112, 30), (-100, 0)], steel, 8)
    for s in (-1, 1):
        m.tube([(s * 60, 10, 0, 18), (s * 96, 28, 0, 20), (s * 102, 60, 0, 28)], steel, 6)
        m.leaf([(s * 102, 58, 0), (s * 103, 84, 0), (s * 100, 122, 0)], 20, '#f8932f')
        m.eye((s * 25, -4, 72), 18)


@launcher
def galaxy_blaster(m):
    """Deep space in the shape of a fork, ringed by nebulae."""
    cx = m.muzzle[0]
    m.tube(spline([(cx - 32, 426, 0, 28), (cx - 32, 380, 0, 32), (cx - 32, 300, 0, 25), (cx - 32, 226, 0, 31)], 7), NIGHT, 12)
    m.tube(spline([(cx - 136, 34, 0, 19), (cx - 137, 90, 0, 23), (cx - 112, 146, 0, 26), (cx - 32, 190, 0, 33), (cx + 40, 146, 0, 26), (cx + 68, 90, 0, 23), (cx + 68, 34, 0, 19)], 15), NIGHT, 12)
    for x in (-136, 68):
        m.ball((cx + x, 30, 0), 21, '#7a4fc0', 11, 7)
        for k in range(3):
            m.hoop((cx + x, 42 + k * 9, 0), 22, 22, 5, GOLD, 12, 5, 84)
    for x, y, z, r, c in ((-120, 108, 22, 14, GOLD), (-58, 174, 30, 13, GOLD), (36, 162, 27, 13, GOLD), (70, 96, 23, 9, GOLD), (-30, 252, 25, 11, GOLD), (-12, 382, 28, 9, GOLD), (-46, 408, 26, 8, '#fff4d0'), (-20, 316, 22, 6, '#fff4d0'), (-132, 72, 22, 6, '#fff4d0'), (62, 128, 24, 5, '#fff4d0'), (-90, 140, 24, 5, '#fff4d0')):
        m.star((cx + x, y, z), r, 6, c, 5 if r > 10 else 4, .45 if r > 10 else .3)
    m.moving('spinz_planet', cx - 24, 202, 40)
    planet(m, (cx - 24, 202, 40), 21, '#7fb4ec', GOLD, 12)
    m.part('body')
    for k, (x, y, tilt, lean) in enumerate(((-136, 96, 20, 14), (68, 92, 22, -20))):
        m.moving(f'spiny_{k}', cx + x, y, 0)
        for r, w, c in ((62, 7, LILAC), (48, 4, '#f3a9dd')):
            m.orbit((cx + x, y, 0), r, w, c, tilt, lean, 16, 4, .5)
    m.moving('swell_moons', cx, 180)
    planet(m, (cx + 116, 146, 10), 13, '#a06cd0', '#f6d27a')
    m.ball((cx + 74, 196, 14), 11, '#e8834a', 8, 5)
    m.ball((cx - 170, 200, 6), 7, LILAC, 7, 4)
    m.part('body')
    m.tied(cx - 138, 58)
    m.cradle(330, 28)
    m.ammo()
    m.ball((0, 0, 0), 78, lambda i, j: ('#6fa8ec', '#8f7be6', '#b48cf0')[(i + j // 3) % 3], 12, 7)
    m.orbit((0, 6, 0), 122, 13, GOLD, 20, -14, 16, 4, .5)
    m.eye((-24, -14, 70), 18)
    m.eye((26, -14, 70), 18)


@launcher
def ferris_flinger(m):
    """A fairground wheel of little gondolas that turns as you pull."""
    cx = m.muzzle[0]
    red, cream, teal = '#e2504a', '#fbeecb', '#46b8ae'
    cy = 132
    m.moving('spinz_wheel_tie', cx, cy, 0)
    for z in (-16, 16):
        m.hoop((cx, cy, z), 112, 112, 6, red if z > 0 else '#b83a38', 24, 6)
    m.hoop((cx, cy, 16), 62, 62, 4, GOLD, 18, 5)
    for k in range(8):
        a = TAU * k / 8
        dx, dy = math.sin(a), -math.cos(a)
        m.rod((cx + dx * 14, cy + dy * 14, 14), (cx + dx * 110, cy + dy * 110, 14), 4, cream, 5)
        x, y = cx + dx * 112, cy + dy * 112
        c = ('#f7c844', '#5a9fe0', '#ee6aa0', '#6cc47e')[k % 4]
        m.rod((x, y, -18), (x, y, 20), 4, GOLD, 5)
        m.lathe(x, [(y + 4, 0), (y + 4, 15), (y + 18, 14), (y + 24, 8), (y + 24, 0)], c, 8, 4)
        m.cone((x, y - 4, 4), (x, y - 20, 4), 18, cream if k % 2 else red, 7)
    m.disc_wheel((cx, cy, 20), 19, 14, GOLD, red)
    m.part('body')
    for s in (-1, 1):
        for z in (-30, 34):
            m.tube([(cx + s * 4, cy, z, 8), (cx + s * 30, 230, z * .8, 9), (cx + s * 40, 296, z * .7, 10)], teal, 7)
    m.rod((cx, cy, -38), (cx, cy, 44), 9, GOLD, 9)
    m.lathe(cx, [(282, 0), (286, 56), (300, 60), (322, 56), (330, 34), (332, 0)], lambda i, j: red if j % 2 else cream, 16, 0, .85)
    for k in range(7):
        a = (k - 3) * .42
        m.ball((cx + math.sin(a) * 60, 300, math.cos(a) * 52), 6, '#ffe07a', 6, 4)
    m.lathe(cx, [(326, 0), (326, 24), (420, 22), (430, 30), (444, 28), (446, 0)], teal, 12)
    m.twine(cx, 336, 416, 25, 4, 3, cream, 8)
    m.moving('crank', cx + 60, 306, 0)
    m.rod((cx + 50, 306, 0), (cx + 74, 306, 0), 7, SILVER, 7)
    m.rod((cx + 74, 306, 0), (cx + 74, 336, 0), 6, SILVER, 6)
    m.rod((cx + 74, 336, 0), (cx + 104, 336, 0), 9, red, 8)
    m.part('body')
    m.tied(cx - 116, 112)
    m.cradle(376, 28)
    m.ammo()
    m.lathe(0, [(0, 0), (0, 80), (44, 78), (76, 48), (80, 0)], lambda i, j: '#f7c844' if i < 2 else '#d99d2c', 12)
    m.lathe(0, [(-128, 0), (-78, 78), (-66, 74), (-64, 0)], red, 12)
    for x in (-62, 62):
        m.rod((x, -68, 0), (x, 6, 0), 8, cream, 5)
    m.ball((0, 0, 0), (54, 58, 50), '#8fd0ee~wet', 9, 5)
    m.eye((-20, -22, 50), 18)
    m.eye((20, -22, 50), 18)


@launcher
def alphorn_avalanche(m):
    """A snow-topped alphorn strapped to an antler fork."""
    cx = m.muzzle[0]
    wood, brass, red, bark = '#b5763e~wood', '#dba93e~gold', '#d2473c', '#8a5a34~wood'
    m.fork([(cx, 330, -26, 16), (cx, 240, -26, 17), (cx, 176, -24, 18), (cx - 66, 150, -14, 17), (cx - 96, 118, -6, 16), (cx - 103, 78, 0, 16)], bark, 10, 13)
    for s in (-1, 1):
        m.ball((cx + s * 103, 72, 0), (24, 15, 22), SNOW, 10, 5)
        for x, y in ((92, 78), (114, 84)):
            m.spike((cx + s * x, 78, 6), (cx + s * x, y + 40, 6), 6, ICE_, 5)
    m.moving('swell_horn', cx, 250, 6)
    m.lathe(cx, [(18, 0), (14, 60), (12, 70), (22, 70), (44, 56), (74, 42), (98, 36), (104, 40), (112, 40), (116, 35), (156, 32), (160, 36), (168, 36), (172, 31), (260, 26)],
            lambda i, j: brass if i < 5 or i in (6, 7, 8, 10, 11, 12) else red if i == 9 else wood, 16, 6)
    m.lathe(cx, [(15, 0), (15, 58), (17, 0)], '#7a4a1c', 14, 6)
    m.tube([(cx + math.sin(a) * 38, 134 + (12 if k % 2 else -10), 6 + math.cos(a) * 38, 3.5) for k, a in enumerate([(-1.6 + .32 * i) for i in range(11)])], '#fbf3dc', 5)
    for a, r in ((-2.2, 19), (-1.4, 21), (-.7, 18), (.1, 17), (.8, 21), (1.5, 19), (2.4, 18)):
        m.ball((cx + math.sin(a) * 58, 12, 6 + math.cos(a) * 54), (r * 1.3, r * .8, r), SNOW, 9, 5)
    for a, n in ((-.9, 34), (.55, 28), (1.2, 38)):
        m.spike((cx + math.sin(a) * 64, 18, 8 + math.cos(a) * 62), (cx + math.sin(a) * 62, 18 + n, 8 + math.cos(a) * 62), 8, SNOW, 5)
    m.part('body')
    m.lathe(cx, [(254, 0), (254, 27), (336, 21), (342, 25), (348, 25), (352, 20), (384, 19), (390, 24), (396, 22), (416, 27), (436, 36), (442, 32), (428, 0)],
            lambda i, j: red if i == 5 else brass if i > 5 or i in (3, 4) else wood, 14, 6)
    m.tube([(cx + math.sin(a) * 23, 368 + (7 if k % 2 else -7), 6 + math.cos(a) * 23, 2.6) for k, a in enumerate([(-1.5 + .375 * i) for i in range(9)])], '#fbf3dc', 5)
    for k, (x, y) in enumerate(((-10, 196), (8, 222), (-4, 292))):
        flake(m, (cx + x, y, 40 - k * 3), 9)
    m.tied(cx - 104, 84)
    m.cradle(312, 24)
    m.ammo()
    m.ball((0, 8, 0), 88, SNOW, 11, 7)
    m.tube([(math.sin(TAU * k / 11) * 84, 48, math.cos(TAU * k / 11) * 84, 13) for k in range(11)], red, 5, 1, True)
    m.leaf([(40, 50, 78), (56, 84, 84), (50, 116, 78)], 16, red)
    m.cone((0, 10, 82), (6, 16, 128), 11, '#f08a34', 5)
    m.eye((-26, -14, 78), 18)
    m.eye((26, -14, 78), 18)



def flake(m, at, r, colour='#f7fcff'):
    x, y, z = at
    for k in range(3):
        a = math.pi * k / 3
        dx, dy = math.sin(a) * r, math.cos(a) * r
        m.strip((x - dx, y - dy, z), (x + dx, y + dy, z), r * .28, colour)


@launcher
def honey_hive_hurler(m):
    """A straw hive in a forked branch, dripping, with bees on patrol."""
    cx = m.muzzle[0]
    straw, straw_dk, honey, bark = '#efb743', '#d2922a', '#f59a1c~wet', '#8f5f38~wood'
    m.fork([(cx, 442, 0, 24), (cx, 340, 0, 22), (cx, 262, 0, 26), (cx - 66, 218, 0, 20), (cx - 98, 120, 0, 17), (cx - 103, 28, 0, 16)], bark, 10, 14)
    for s in (-1, 1):
        m.tube([(cx + s * 100, 96, 0, 8), (cx + s * 124, 74, 4, 6)], bark, 6)
        m.leaf([(cx + s * 124, 76, 4), (cx + s * 146, 60, 10), (cx + s * 160, 70, 8)], 11, '#6fae45')
    m.moving('swell_hive', cx, 236)
    rows = []
    for k, r in enumerate((26, 44, 56, 62, 62, 54, 40)):
        y = 76 + k * 23
        rows += [(y, r - 8), (y + 11, r + 4)]
    m.lathe(cx, [(68, 0), *rows, (238, 20), (240, 0)], lambda i, j: straw if i % 4 < 2 else straw_dk, 18)
    m.ball((cx, 176, 56), (22, 22, 14), '#5f3a1a', 12, 5)
    m.hoop((cx, 176, 62), 23, 23, 5, straw_dk, 14, 5, 0)
    for x, y0, n, w in ((-34, 98, 44, 9), (-12, 86, 60, 10), (14, 90, 38, 8), (34, 102, 58, 9)):
        z = 46 - abs(x) * .4
        m.tube([(cx + x, y0, z, w), (cx + x, y0 + n * .6, z + 14, w * .7), (cx + x, y0 + n, z + 17, w)], honey, 7)
    m.ball((cx, 80, 4), (44, 16, 42), honey, 13, 5)
    m.moving('spiny_bees', cx, 150, 0)
    for k in range(3):
        a = TAU * k / 3 + .6
        x, y, z = cx + math.sin(a) * 92, 118 + k * 34, math.cos(a) * 92
        m.ball((x, y, z), (15, 10, 10), '#f7cf3e', 7, 5)
        m.ball((x, y, z), (5, 11, 11), INK, 7, 4)
        m.ball((x + 12, y, z), (6, 7, 7), INK, 6, 4)
        for s in (-1, 1):
            m.ball((x - 2, y - 13, z + s * 7), (7, 9, 3), WHITE, 6, 3, 18)
    m.part('body')
    m.twine(cx, 312, 346, 25, 5, 4, ROPE, 9)
    m.moving('squash_drip', cx, 232, 0)
    m.tube([(cx, 230, 14, 10), (cx, 252, 24, 7), (cx, 270, 26, 10), (cx, 278, 26, 3)], honey, 7)
    m.tied(cx - 103, 34)
    m.cradle(390, 25)
    m.ammo()
    m.ball((0, 4, 0), (94, 78, 78), lambda i, j: '#f7cf3e', 10, 6)
    for x in (-34, 18):
        m.side_lathe(4, [(x - 12, 0), (x - 12, 76), (x + 12, 79), (x + 12, 0)], '#4a3020', 9)
    for s in (-1, 1):
        m.ball((-8, -86, s * 30), (28, 40, 10), WHITE, 6, 4, 16)
        m.eye((38 + s * 20, -10, 70 - s * 8), 16)
    m.spike((-86, 8, 0), (-124, 12, 0), 15, INK, 5)


@launcher
def jumbo_squirt(m):
    """An elephant in a circus blanket, ears for a fork, trunk aloft."""
    cx = m.muzzle[0]
    skin, skin_dk, pink, red = '#8fa6c8', '#6c85ac', '#f3b3c6', '#d9475a'
    m.lathe(cx, [(216, 0), (222, 56), (260, 76), (310, 76), (350, 58), (372, 34), (376, 0)], skin, 18, -6, .9)
    m.lathe(cx, [(232, 0), (232, 64), (262, 80), (308, 80), (320, 78), (320, 0)], lambda i, j: red if i < 3 else GOLD, 18, -4, .92)
    for k in range(5):
        a = (k - 2) * .5
        m.ball((cx + math.sin(a) * 78, 326, math.cos(a) * 68), 8, GOLD, 7, 4)
    m.star((cx, 274, 71), 22, 7, GOLD)
    def ear(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 48), 160, 0)
        out = [(-44, 124), (-72, 84), (-108, 78), (-134, 108), (-136, 158), (-112, 206), (-78, 212), (-46, 190)]
        m.puff([(X(cx + x) - cx, y) for x, y in out], (cx, 0, -4), 13, skin_dk, pink)
    m.both(ear)
    m.moving('nod', cx, 200, 0)
    m.ball((cx, 160, 16), (60, 60, 52), skin, 15, 8)
    m.ball((cx, 112, 14), (36, 14, 32), red, 11, 5)
    m.ball((cx, 98, 14), 9, GOLD, 8, 5)
    for s in (-1, 1):
        m.eye((cx + s * 32, 148, 56), 11)
        m.ball((cx + s * 40, 178, 52), (11, 8, 6), pink, 7, 3)
        m.tube(spline([(cx + s * 30, 192, 48, 9), (cx + s * 42, 212, 74, 8), (cx + s * 36, 206, 98, 3)], 5), '#fbf3dc', 7)
    m.moving('squash_trunk', cx, 190, 60)
    pts = spline([(cx, 184, 54, 24), (cx, 206, 92, 20), (cx, 172, 122, 17), (cx, 112, 116, 15), (cx, 66, 82, 14), (cx, 42, 58, 17)], 14)
    m.tube([(x, y, z, r * (1 if i % 2 else .9)) for i, (x, y, z, r) in enumerate(pts)], skin, 10)
    m.ball((cx, 40, 56), (12, 6, 12), pink, 8, 4)
    for x, y, r in ((-14, 22, 9), (14, 20, 10), (0, 8, 11), (-26, 10, 6), (26, 6, 6)):
        m.ball((cx + x, y, 52), r, WATER, 7, 5)
    m.part('body')
    for s in (-1, 1):
        m.lathe(cx + s * 38, [(346, 0), (346, 28), (400, 26), (418, 30), (424, 0)], skin_dk, 11, 6)
        for k in range(3):
            m.ball((cx + s * 38 + (k - 1) * 14, 414, 34 - abs(k - 1) * 4), (7, 8, 6), '#fbf3dc', 6, 3)
    m.tied(cx - 112, 94)
    m.cradle(366, 60)
    m.ammo()
    m.ball((0, 4, 0), (72, 74, 72), skin, 10, 6)
    for s in (-1, 1):
        m.ball((s * 86, -6, -10), (40, 52, 12), skin_dk, 8, 4, s * 12)
        m.eye((s * 28, -10, 64), 17)
    m.tube([(0, 22, 66, 20), (0, 48, 96, 17), (0, 34, 122, 14), (0, 6, 124, 12)], skin, 7)
    m.ball((0, -70, 0), (44, 14, 42), red, 8, 4)


@launcher
def summit_storm(m):
    """A frozen mountain between two crags, storm clouds at its shoulders."""
    cx = m.muzzle[0]
    rock = lambda i, j: ('#a9cfe8~wet', '#7fb0d6~wet', '#d3ecf9~wet', '#5f92c0~wet')[(i * 3 + j) % 4]  # noqa: E731
    snow, cloud, cloud_dk, bolt = '#f7fcff', '#aab4d0', '#8390b6', '#ffd63e'
    m.lathe(cx, [(208, 0), (214, 64), (240, 50), (270, 34), (330, 30), (400, 34), (424, 26), (448, 0)], rock, 8)
    for s in (-1, 1):
        m.tube([(cx + s * 40, 226, 0, 24), (cx + s * 96, 198, 0, 24), (cx + s * 118, 150, 0, 24), (cx + s * 128, 62, 0, 21), (cx + s * 128, 48, 0, 12)], rock, 7)
        m.ball((cx + s * 128, 52, 0), (27, 15, 25), snow, 10, 5)
        for x, n in ((108, 46), (126, 62), (144, 40)):
            m.spike((cx + s * x, 56, 14), (cx + s * x, 56 + n, 17), 9, snow, 5)
        for x, y in ((60, 226), (84, 216), (104, 200)):
            m.spike((cx + s * x, y, 8), (cx + s * x, y + 34, 9), 7, '#d3ecf9~wet', 5)
        m.ball((cx + s * 72, 200, 4), (38, 10, 22), snow, 10, 4, s * -20)
    m.moving('swell_peak', cx, 216)
    for x, y1, z, r in ((0, 54, -4, 58), (-40, 116, 8, 36), (42, 108, 6, 36), (4, 132, 34, 32)):
        m.spike((cx + x, 220, z), (cx + x * .8, y1, z * .8), r, rock, 7)
        m.spike((cx + x * .9, y1 + (220 - y1) * .36, z * .88), (cx + x * .8, y1 - 3, z * .8), r * .42, snow, 7)
    m.rod((cx, 62, -4), (cx, 0, -4), 3.5, GOLD, 6)
    m.ball((cx, 0, -4), 5, GOLD, 6, 4)
    m.moving('flapr_flag', cx, 20, -4)
    m.tube([(cx + 2, 20, -4, 16), (cx + 22, 16, 2, 15), (cx + 42, 24, -4, 14), (cx + 54, 22, -2, 13)], '#dd4a44', 6, .2)
    for s in (-1, 1):
        m.moving('ride_a' if s < 0 else 'ride_b', cx + s * 120, 180, 20)
        for x, y, r in ((0, 0, 26), (-28, 6, 19), (28, 5, 20), (6, -14, 20)):
            m.ball((cx + s * 122 + x, 178 + y, 24), (r * 1.1, r * .8, r * .8), cloud if y < 1 else cloud_dk, 9, 5)
        m.plate([(cx + s * 122 + x, 200 + y, 26) for x, y in ((4, -8), (-12, 22), (-2, 22), (-12, 52), (14, 12), (3, 12), (12, -8))], 8, bolt, 1)
    m.part('body')
    m.tied(cx - 129, 70)
    m.cradle(344, 32)
    m.ammo()
    for x, y, r in ((0, -20, 58), (-50, 6, 42), (50, 8, 44), (0, 22, 50)):
        m.ball((x, y, 0), (r, r * .9, r), cloud if y < 10 else cloud_dk, 8, 5)
    m.spike((0, -40, -6), (0, -124, -6), 34, snow, 6)
    for x in (-40, 0, 40):
        m.spike((x, 46, 0), (x - 8, 112 + (x == 0) * 14, 0), 13, bolt, 4)
    m.eye((-24, -14, 52), 17)
    m.eye((24, -14, 52), 17)


@launcher
def tower_of_showers(m):
    """A bathroom tower: taps, a tank and a great brass shower rose."""
    cx = m.muzzle[0]
    tile = lambda i, j: '#eaf4fa' if (i + j) % 2 else '#7cc4dc'  # noqa: E731
    brass, brass_dk, white = '#dba93e~gold', '#b07f26~gold', '#f6f7fb'
    m.lathe(cx, [(210, 0), (210, 52), (236, 54), (262, 54), (288, 54), (314, 52), (340, 46), (344, 0)], tile, 16)
    m.collar(cx, 200, 216, 62, white, 18)
    m.lathe(cx, [(338, 0), (338, 50), (350, 50), (356, 26), (420, 24), (430, 34), (444, 32), (446, 0)], lambda i, j: brass if i < 3 or i > 4 else white, 14)
    m.moving('swell_tank', cx, 200)
    m.lathe(cx, [(148, 0), (150, 30), (160, 42), (200, 44), (204, 0)], '#8fd6f2~wet', 16)
    for x, y in ((-18, 176), (10, 188), (20, 168)):
        m.ball((cx + x, y, 40), 5, WHITE, 6, 3)
    m.moving('cock_seat', cx, 196, 0)
    m.tube(spline([(cx, 200, -46, 11), (cx, 130, -56, 11), (cx, 70, -40, 11), (cx, 44, -10, 11)], 8), brass, 9)
    m.lathe(cx, [(40, 0), (40, 16), (56, 24), (78, 60), (92, 66), (100, 62), (100, 0)], lambda i, j: brass if i != 3 else brass_dk, 20)
    m.lathe(cx, [(20, 0), (22, 26), (40, 34), (44, 0)], brass_dk, 12)
    for k in range(11):
        a = TAU * k / 11
        m.tube([(cx + math.sin(a) * 48, 102, math.cos(a) * 48, 3.5), (cx + math.sin(a) * 52, 122 + k % 3 * 8, math.cos(a) * 52, 5.5), (cx + math.sin(a) * 52, 128 + k % 3 * 8, math.cos(a) * 52, 2)], WATER, 5)
    m.part('body')
    for s in (-1, 1):
        m.moving('spinx_a' if s < 0 else 'spinx_b', cx + s * 66, 262, 0)
        m.rod((cx + s * 50, 262, 0), (cx + s * 78, 262, 0), 9, brass, 8)
        for k in range(4):
            a = TAU * k / 4 + .4
            m.rod((cx + s * 76, 262, 0), (cx + s * 76, 262 + math.cos(a) * 26, math.sin(a) * 26), 6, white, 6)
            m.ball((cx + s * 76, 262 + math.cos(a) * 28, math.sin(a) * 28), 8, white, 7, 4)
        m.ball((cx + s * 84, 262, 0), 10, '#5aa0e0' if s > 0 else '#e2504a', 8, 5)
    m.part('body')
    m.gauge(cx, 244, 54, 19, 30, segs=12)
    m.moving('nod_duck', cx, 306, 52)
    m.ball((cx, 308, 62), (22, 15, 16), '#ffd94a', 10, 6)
    m.ball((cx + 10, 290, 68), 12, '#ffd94a', 9, 5)
    m.cone((cx + 18, 291, 74), (cx + 32, 294, 78), 6, '#f08a34', 6)
    m.ball((cx + 13, 287, 79), 2.6, INK, 5, 3)
    m.part('body')
    m.cradle(386, 28)
    m.ammo()
    m.ball((-8, 28, 0), (88, 56, 66), '#ffd94a', 10, 6)
    m.ball((14, -44, 14), 50, '#ffd94a', 9, 6)
    m.ball((22, -34, 66), (24, 10, 22), '#f08a34', 7, 4)
    m.leaf([(-70, 14, 0), (-98, -14, 0), (-108, -44, 0)], 26, '#f2c12e')
    for s in (-1, 1):
        m.ball((-10, 26, s * 62), (40, 26, 12), '#f2c12e', 7, 4)
        m.eye((16 + s * 22, -56, 58), 14)


@launcher
def black_hole_blaster(m):
    """A fork of night round a hole that drinks the light."""
    cx = m.muzzle[0]
    hx = cx - 1
    m.tube(spline([(cx - 1, 420, 0, 27), (cx - 1, 370, 0, 29), (cx, 300, 0, 26), (cx, 256, 0, 44)], 7), NIGHT_DK, 12)
    m.ball((hx, 208, -14), (74, 78, 36), NIGHT_DK, 16, 8)
    m.tube(spline([(hx, 408, 28, 3), (hx + 12, 392, 30, 6), (hx - 4, 366, 31, 7), (hx + 6, 336, 28, 5), (hx, 320, 27, 2)], 7), LILAC, 5, .6)
    def horn_(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 50), 164)
        m.tube(spline([(X(cx - 40), 172, -4, 30), (X(cx - 96), 146, 0, 24), (X(cx - 140), 112, 0, 20), (X(cx - 138), 76, 0, 14), (X(cx - 100), 54, 0, 3)], 9), NIGHT, 10)
        m.tube(spline([(X(cx - 44), 158, 24, 3), (X(cx - 94), 132, 22, 6), (X(cx - 128), 104, 18, 6), (X(cx - 126), 78, 13, 3)], 7), LILAC, 5, .6)
        m.star((X(cx - 72), 158, 26), 9, 5, GOLD, 4, .3)
        m.star((X(cx - 134), 92, 18), 8, 5, GOLD, 4, .3)
    m.both(horn_)
    m.moving('spinz_disc', hx, 206, 30)
    for k in range(6):
        a = TAU * k / 6
        pts = []
        for i in range(6):
            t = i / 5
            r = 26 + t * 58
            w = a + t * 1.7
            pts.append((hx + math.sin(w) * r, 206 - math.cos(w) * r, 32 - t * 18, 9.5 * (1 - t) + 2))
        m.tube(pts, ('#f3c2f2', LILAC, '#ffe9b8')[k % 3], 6, .5)
    m.hoop((hx, 206, 34), 27, 27, 6, '#fff2cc', 16, 5, 0)
    m.ball((hx, 206, 32), (25, 25, 10), '#0d0b1e', 14, 5)
    m.moving('swell_planets', cx, 160)
    planet(m, (cx - 82, 22, 0), 14, '#5fb0dc', LILAC)
    planet(m, (cx + 84, 22, 0), 15, '#a06cd0', '#f3c2f2')
    planet(m, (cx + 118, 184, 10), 12, '#e8834a', '#ffe0a0')
    m.ball((cx + 46, 104, 0), 9, '#5fb0dc', 8, 5)
    m.part('body')
    for x, y, r in ((-3, 350, 9), (14, 300, 6), (-14, 390, 6), (12, 404, 5)):
        m.star((cx + x, y, 32), r, 5, GOLD, 4, .3)
    m.tied(cx - 141, 102)
    m.cradle(338, 29)
    m.ammo()
    m.ball((0, 0, 0), 70, '#1c1838', 11, 7)
    for r, w, c, l in ((116, 13, '#f3c2f2', -16), (92, 9, '#ffe9b8', -16)):
        m.orbit((0, 4, 0), r, w, c, 22, l, 16, 4, .5)
    m.eye((-24, -16, 60), 19)
    m.eye((24, -16, 60), 19)


@launcher
def supernova(m):
    """A bursting golden star on a jewelled fork."""
    cx = m.muzzle[0]
    gold, gold_dk, lite = '#f0bb3c~gold', '#c98c22~gold', '#fff3bf'
    m.fork([(cx, 440, 0, 12), (cx, 414, 0, 30), (cx, 340, 0, 19), (cx, 244, 0, 24), (cx - 62, 188, 0, 18), (cx - 98, 134, 0, 17), (cx - 109, 62, 0, 16)], gold, 11, 14)
    for s in (-1, 1):
        m.collar(cx + s * 110, 54, 64, 19, gold_dk, 11)
        for x, y, c in ((99, 132, '#4fc0d8~wet'), (85, 156, '#ee4f96~wet')):
            m.ball((cx + s * x, y, 16), 7, c, 7, 4)
        for y, c in ((352, '#9a6fe0~wet'), (384, '#ee4f96~wet')):
            m.ball((cx + s * 15, y, 14), 6, c, 6, 4)
    m.eyelet((cx, 366, 20), 12, gold_dk, '#4a8fe0~wet')
    m.moving('spinz_far', cx, 226, 0)
    m.star((cx, 226, -2), 96, 14, gold_dk, 12, .52)
    m.moving('swell_burst', cx, 226, 10)
    m.star((cx, 226, 16), 116, 18, gold, 8, .4)
    m.moving('spinz_near', cx, 226, 24)
    m.star((cx, 226, 32), 66, 14, lite, 8, .48)
    m.ball((cx, 226, 38), (24, 24, 14), WHITE, 12, 6)
    m.moving('spiny_sparks', cx, 160, 0)
    for k in range(5):
        a = TAU * k / 5 + .4
        m.star((cx + math.sin(a) * 128, 120 + k % 3 * 48, math.cos(a) * 128), 20 - k % 2 * 6, 7, gold if k % 2 else lite, 4, .3)
    m.part('body')
    m.tied(cx - 109, 78)
    m.cradle(330, 21)
    m.ammo()
    m.ball((0, 0, 0), 64, lite, 10, 6)
    for k in range(14):
        b = 1 - 2 * (k + .5) / 14
        a = k * 2.4
        q = math.sqrt(1 - b * b)
        d = (q * math.sin(a), b, q * math.cos(a))
        if d[2] > .75:
            continue
        m.spike(tuple(v * 52 for v in d), tuple(v * (132 if k % 2 else 108) for v in d), 24, gold if k % 2 else '#f59a2e', 5)
    m.eye((-23, -6, 58), 18)
    m.eye((23, -6, 58), 18)


@launcher
def omega_soaker(m):
    """A winged golden omega, crowned three times."""
    cx = m.muzzle[0]
    gold, gold_dk, lite, ruby = '#efb93a~gold', '#c28a20~gold', '#fbdc82~gold', '#ee4f7c~wet'
    m.lathe(cx, [(250, 0), (250, 34), (270, 26), (300, 22), (390, 20), (404, 28), (430, 27), (454, 8), (456, 0)], gold, 12, 0, .8)
    n = 13
    m.tube([(cx + math.sin((k / (n - 1) - .5) * 4.5 + math.pi) * -92, 146 - math.cos((k / (n - 1) - .5) * 4.5 + math.pi) * 92, 0, 22) for k in range(n)], gold, 10, .75)
    for s in (-1, 1):
        m.box((cx + s * 82, 60, 0), (50, 34, 40), gold, 5)
        m.box((cx + s * 82, 44, 0), (64, 10, 48), lite, 3)
        m.lathe(cx + s * 82, [(14, 0), (16, 23), (38, 19), (40, 0)], lite, 10)
        for k in range(5):
            a = TAU * k / 5 + .6
            m.spike((cx + s * 82 + math.sin(a) * 20, 20, math.cos(a) * 20), (cx + s * 82 + math.sin(a) * 25, 0, math.cos(a) * 25), 7, lite, 4)
        m.ball((cx + s * 82, 28, 20), 6, ruby, 6, 4)
        for y, r in ((112, 10), (150, 12), (190, 11)):
            m.swirl((cx + s * (88 if y == 112 else 92 if y == 150 else 80), y, 19), r, gold_dk, 3.5, 1.5, 9)
        m.star((cx + s * 92, 248, 14), 21, 12, ruby)
    def wing(X, s):  # noqa: E306
        for tag, x0, y0, long, count, a0 in (('', 96, 216, 104, 6, .28), ('_b', 104, 92, 62, 4, .5)):
            m.moving(('flapr' if s > 0 else 'flapl') + tag, X(cx - x0 + 10), y0, -8)
            for k in range(count):
                a = a0 + k * .24
                n_ = long * (1 - k * .1)
                dx, dy = -math.cos(a), -math.sin(a)
                m.leaf([(X(cx - x0), y0 + 14 - k * 9, -8 + k), (X(cx - x0 + dx * n_ * .55), y0 + 14 - k * 9 + dy * n_ * .4, -4 + k), (X(cx - x0 + dx * n_), y0 + 14 - k * 9 + dy * n_, -8 + k)], long * .13, (lite, gold)[k % 2])
            m.ball((X(cx - x0), y0 - 6, -4), (long * .16, long * .3, 13), gold, 8, 5, s * 16)
    m.both(wing)
    m.moving('swell_crown', cx, 226, 16)
    m.lathe(cx, [(196, 0), (196, 38), (222, 34), (224, 0)], gold, 14, 8, .8)
    for k in range(7):
        a = TAU * k / 7
        x, z = math.sin(a), math.cos(a)
        m.spike((cx + x * 34, 200, 8 + z * 27), (cx + x * 42, 172, 8 + z * 33), 11, gold, 4)
        m.ball((cx + x * 42, 170, 8 + z * 33), 5, lite, 6, 4)
    m.spike((cx, 260, 32), (cx, 202, 38), 15, ruby, 4, .5)
    m.part('body')
    for y, r in ((292, 8), (404, 8), (432, 11)):
        m.spike((cx, y + r * 1.5, 19), (cx, y - r * 1.5, 21), r, ruby, 4, .5)
    m.swirl((cx, 324, 18), 9, gold_dk, 3, 1.5, 9)
    m.swirl((cx, 356, 17), 9, gold_dk, 3, 1.5, 9)
    m.tied(cx - 84, 66)
    m.cradle(352, 22)
    m.ammo()
    m.ball((0, 14, 0), 72, gold, 10, 6)
    m.lathe(0, [(-86, 0), (-86, 50), (-52, 44), (-50, 0)], lite, 8)
    for k in range(5):
        a = TAU * k / 5
        m.spike((math.sin(a) * 44, -82, math.cos(a) * 44), (math.sin(a) * 54, -122, math.cos(a) * 54), 15, lite, 4)
    for s in (-1, 1):
        for k in range(3):
            m.leaf([(s * 62, 24 - k * 14, -6), (s * 98, 6 - k * 24, -4), (s * 134, -14 - k * 32, -6)], 15, lite if k % 2 else gold)
        m.eye((s * 25, 4, 64), 18)
    m.ball((0, 50, 64), (10, 12, 6), ruby, 5, 3)


MAC = {'mint': '#6fcfb4', 'pink': '#f47f9f', 'lemon': '#f7d46a', 'lilac': '#b98be0', 'choc': '#6f4230'}
SPRINKLES = ('#ee5f9a', '#ffd45c', '#5aa0e0', '#ffffff', '#a86fd8')


def macaron(m, at, r, name, turn=0.0, sprinkled=False, segs=11):
    """Two shells, their frilly feet and the cream, turned on the picture. `at` is the middle of the cream."""
    x, y, z = at
    shell, cream = MAC[name], '#fff1cf'
    t = math.radians(turn)
    def ring(dy, rr, wave=0.0):  # noqa: E306
        out = []
        for j in range(segs):
            a = TAU * j / segs
            q = rr * (1 + (wave if j % 2 else -wave))
            px = math.sin(a) * q
            out.append((x + px * math.cos(t) - dy * math.sin(t), y + px * math.sin(t) + dy * math.cos(t), z + math.cos(a) * q))
        return out
    def tip(dy):  # noqa: E306
        return [(x - dy * math.sin(t), y + dy * math.cos(t), z)]
    h = r * .82
    m.rings([tip(-h), ring(-h * .94, r * .5), ring(-h * .62, r * .88), ring(-h * .4, r * .95), ring(-h * .3, r * 1.04, .045), ring(-h * .2, r * .86), tip(-h * .2)], shell)
    m.rings([tip(-h * .24), ring(-h * .24, r * .88), ring(h * .24, r * .88), tip(h * .24)], cream)
    m.rings([tip(h * .2), ring(h * .2, r * .86), ring(h * .3, r * 1.04, .045), ring(h * .4, r * .95), ring(h * .62, r * .88), ring(h * .94, r * .5), tip(h)], shell)
    if sprinkled:
        for k in range(7):
            a, q = k * 2.4, r * (.2 + .62 * math.sqrt((k + .5) / 7))
            px, pz = math.sin(a) * q, math.cos(a) * q
            dy = -h * (1 - (q / r) ** 2 * .52) + 1
            m.ball((x + px * math.cos(t) - dy * math.sin(t), y + px * math.sin(t) + dy * math.cos(t), z + pz), r * .085, SPRINKLES[k % 5], 4, 3)


@launcher
def macaron_blaster(m):
    """The best of them all: a fork stacked out of macarons."""
    cx = m.muzzle[0]
    for k, (y, name) in enumerate(((420, 'mint'), (372, 'lilac'), (318, 'mint'), (264, 'pink'))):
        macaron(m, (cx, y, 0), 38, name)
    m.moving('swell_heart', cx, 240)
    macaron(m, (cx, 208, 0), 41, 'mint', 0, True, 12)
    def arm(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 50), 200)
        for x, y, name, turn in ((-60, 184, 'lilac' if s < 0 else 'lemon', 32), (-88, 142, 'lemon' if s < 0 else 'choc', 22), (-103, 94, 'pink' if s < 0 else 'lilac', 9)):
            macaron(m, (X(cx + x), y, 0), 38, name, -s * turn)
        macaron(m, (X(cx - 110), 42, 0), 43, 'mint', -s * 4, True, 12)
    m.both(arm)
    m.part('body')
    m.tied(cx - 137, 40)
    m.cradle(346, 39)
    m.ammo()
    macaron(m, (0, 0, 0), 96, 'pink', 0, False, 12)
    for k in range(7):
        a, q = k * 2.4, 22 + k * 8
        m.ball((math.sin(a) * q, -74 + q * .16, math.cos(a) * q), 7, SPRINKLES[k % 5], 4, 3)
    m.eye((-26, -40, 86), 19)
    m.eye((26, -40, 86), 19)


run()
