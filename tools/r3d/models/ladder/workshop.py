"""Rungs 17 to 24: the workshop."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def tea_kettle_torrent(m):
    """A round mint tea kettle whose lid pops."""
    cx = m.muzzle[0]
    mint, mint_dk, cream = '#8ad3b5', '#58ac8d', '#f6ecd2'
    m.lathe(cx, [(112 + (1 - math.cos(math.pi * i / 13)) * 112, math.sin(math.pi * i / 13) * 108 if 0 < i < 13 else 0) for i in range(14)],
            lambda i, j: cream if i == 8 else mint if i < 8 else mint_dk, 22, depth=0.86)
    m.hoop((cx, 172, 58), 72, 46, 5, GOLD, 18, tilt=42)
    m.lathe(cx, [(56, 0), (56, 28), (66, 30), (74, 26), (128, 31), (128, 0)], GOLD, 16, cz=-6)
    m.lathe(cx, [(54.5, 0), (54.6, 20), (58, 0)], '#7a5320', 12, cz=-6)
    m.ball((cx - 52, 190, 66), (15, 32, 8), '#d6f3e6', 8, 5, 34)
    m.moving('swell_knob', cx, 150, 50)
    m.lathe(cx, [(110, 0), (112, 18), (122, 23), (132, 18), (138, 9), (150, 16), (160, 20), (160, 0)], GOLD, 14, cz=50)
    m.moving('flapl_lid', cx - 26, 82, -6)
    m.lathe(cx - 70, [(34, 0), (36, 8), (44, 12), (52, 30), (62, 32), (66, 26), (66, 0)], GOLD, 14, cz=-6)
    m.rod((cx - 40, 66, -6), (cx - 24, 82, -6), 5, GOLD_DK, 6)
    m.part('body')
    m.handles(232, 3, 74, 14, cream, '#e3d3a8')
    m.moving('plunge', cx, 360, 80)
    m.collar(cx, 278, 312, 28, GOLD, 14, 82)
    m.rod((cx, 300, 84), (cx, 346, 84), 16, GOLD_DK)
    m.collar(cx, 338, 362, 22, GOLD, 14, 84)
    m.hoop((cx, 394, 84), 41, 30, 10, cream, 16, 7)
    m.part('body')
    m.bars(232, 128, 14)
    m.ammo()
    m.lathe(0, [(-86, 0), (-86, 86), (-70, 90), (-30, 88), (20, 72), (58, 48), (70, 48), (76, 54), (84, 50), (84, 0)][::1], lambda i, j: '#b4713a~wet' if i == 0 else cream if i > 1 else GOLD, 13)
    m.tube(spline([(80, -48, 0, 10), (126, -46, 0, 10), (126, 6, 0, 10), (74, 22, 0, 10)], 8), cream, 6)
    m.heart((0, -20, 86), 24, 8, PINK)


@launcher
def soaker3000(m):
    """Twin pink barrels with a tank of cola on each."""
    cx = m.muzzle[0]
    pink, steel, steel_dk = '#ee6d98', '#b7c4d8~gold', '#7f8ea9~gold'
    def barrel(X, s):  # noqa: E306
        m.tube([(X(152), 60, -14, 35), (X(147), 150, 0, 38), (X(138), 262, 16, 43)], pink, 12)
        m.tube([(X(153), 24, -20, 29), (X(152), 72, -12, 38)], steel, 12)
        m.tube([(X(153.5), 8, -22, 33), (X(153), 28, -20, 33)], steel_dk, 12)
        m.ball((X(153.5), -1, -14), (23, 6, 20), '#3a4058', 9, 4)
        m.ball((X(138), 266, 18), (45, 38, 42), '#f389ac', 12, 7)
        cola = lambda i, j: GLASS if i < 4 else '#c98a5c~wet' if i < 5 else '#8c3f22~wet'  # noqa: E731
        m.tube([(X(116 - k * 1.2), 104 + k * 15, 20 + k * 1.6, 30) for k in range(8)], cola, 11)
        for k in range(5):
            m.ball((X(108 + k * 5 % 22), 160 + k * 13, 52 - k), 3.4, '#d9a074', 5, 3)
        m.ball((X(104), 118, 44), (4, 14, 3), WHITE, 6, 4)
        m.box((X(146), 196, 34), (13, 46, 22), steel, 3)
        m.rod((X(134), 262, 58), (X(134), 326, 62), 12, steel_dk)
    m.both(barrel)
    m.cone((cx, 170, 6), (cx, 46, -6), 13, '#8ec6e2~gold', 6)
    m.gauge(cx, 160, 48, 32, 44, segs=16)
    m.box((cx, 300, 14), (66, 190, 34), steel_dk, 6)
    m.box((cx, 424, 22), (134, 34, 54), steel, 7)
    m.both(lambda X, s: m.box((X(142), 392, 34), (24, 66, 40), steel, 6))
    m.rod((110, 383, 36), (2 * cx - 110, 383, 36), 9, steel_dk)
    m.handles(383, 18, 118, 15, pink, '#d9517f', 36, 2, '#d9517f')
    m.moving('plunge', cx, 333, 62)
    m.side_lathe(333, [(94, 0), (94, 12), (100, 16), (cx, 16), (2 * cx - 100, 16), (2 * cx - 94, 12), (2 * cx - 94, 0)], steel, 11, 66)
    m.part('body')
    m.bars(383, 122, 15, 36)
    m.ammo()
    m.lathe(0, [(-96, 0), (-96, 40), (-88, 56), (-70, 62), (62, 62), (80, 54), (88, 40), (88, 0)], lambda i, j: SILVER if i < 2 or i > 4 else WHITE if i == 3 and j % 6 == 0 else '#d8434e', 12)
    m.tube([(math.sin(TAU * k / 12) * 63, math.sin(TAU * k / 6) * 16, math.cos(TAU * k / 12) * 63, 9) for k in range(12)], WHITE, 5, loop=True)
    m.hoop((0, -98, 12), 18, 10, 5, SILVER_DK, 8, 4, 80)
    for x, y in ((-20, 104), (14, 114), (2, 92)):
        m.ball((x, y, 0), 15, '#c98a5c', 6, 4)


@launcher
def windup_zapper(m):
    """A clockwork box with its gears showing and a cup on its spring."""
    cx = m.muzzle[0]
    mint, mint_dk, orange = '#7cc7ab', '#4e9c80', '#ee7440'
    m.box((cx, 246, 0), (160, 112, 92), mint, 10)
    m.box((cx, 338, 0), (148, 84, 84), mint_dk, 10)
    m.studs([(cx + a * 66, y, 46) for a in (-1, 1) for y in (206, 286)] + [(cx + a * 60, y, 42) for a in (-1, 1) for y in (316, 366)], 5.5)
    m.hoop((cx, 240, 48), 55, 47, 8, GOLD, 18, 6)
    m.ball((cx, 240, 42), (50, 43, 6), '#33415a', 14, 4)
    m.studs([(cx + math.sin(TAU * k / 8) * 55, 240 - math.cos(TAU * k / 8) * 47, 55) for k in range(8)], 4, GOLD_DK)
    for s in (-1, 1):
        m.rod((cx + s * 54, 196, 0), (cx + s * 54, 160, 0), 5, GOLD_DK, 6)
        m.ball((cx + s * 54, 152, 0), 15, GOLD, 9, 6)
    m.handles(306, 12, 98, 16, orange, '#d95f2c')
    m.moving('spinz_a', cx - 14, 230, 50)
    m.disc_wheel((cx - 14, 230, 52), 26, 6, GOLD, GOLD_DK, 8)
    m.moving('spinz_b', cx + 24, 252, 48)
    m.disc_wheel((cx + 24, 252, 50), 17, 6, GOLD_DK, GOLD, 6)
    m.moving('squash', cx, 190)
    m.spring(cx, 122, 188, 16, 4, 5, GOLD_DK, per=7)
    m.moving('ride_seat', cx, 190)
    m.cup((cx, 78, 12), 54, 54, orange, '#f79a6c', 46, '#f28a57', 18)
    m.collar(cx, 120, 134, 18, GOLD, 12)
    m.moving('crank', cx, 366, 60)
    m.collar(cx, 332, 356, 20, GOLD, 12, 52)
    m.rod((cx, 344, 58), (cx, 396, 58), 11, GOLD_DK)
    for s in (-1, 1):
        m.hoop((cx + s * 31, 388, 58), 22, 18, 8, GOLD, 12, 6)
    m.part('body')
    m.bars(306, 126, 16)
    m.ammo()
    m.ball((0, 0, 0), (84, 84, 84), lambda i, j: orange if i % 3 else GOLD, 12, 7)
    m.disc_wheel((0, 0, 94), 48, 14, GOLD, GOLD_DK, 6)
    m.rod((0, -82, 0), (0, -112, 0), 6, STEEL, 5)
    m.ball((0, -120, 0), 15, '#f7dc55', 7, 4)


@launcher
def cricket_bat_blaster(m):
    """A cricket pitch: the bat swings, the wicket holds the cup."""
    cx = m.muzzle[0]
    turf, chalk, stump, red = '#86c254', '#f7f7ee', '#f0d6a0~wood', '#d8434e'
    m.plate([(124, 152, -14), (242, 152, -14), (278, 408, 16), (278, 434, 20), (88, 434, 20), (88, 408, 16)], 26, turf, 6)
    def z(y):  # noqa: E306
        return -14 + (y - 152) * 30 / 256
    for y, w, t in ((178, 60, 4), (212, 64, 4), (342, 84, 5)):
        m.strip((cx - w, y, z(y)), (cx + w, y, z(y)), t, chalk, 1.4)
    for s in (-1, 1):
        m.strip((cx + s * 40, 178, z(178)), (cx + s * 44, 212, z(212)), 4, chalk, 1.4)
        m.rod((cx + s * 40, 50, -20), (cx + s * 40, 166, -14), 8, stump)
        m.side_lathe(46, [(cx + s * 2, 0), (cx + s * 2, 4), (cx + s * 10, 7), (cx + s * 18, 4), (cx + s * 26, 7), (cx + s * 38, 4), (cx + s * 38, 0)], stump, 7, -20)
        m.collar(cx + s * 66, 428, 452, 18, stump, 10)
        m.box((cx + s * 62, 376, 40), (26, 66, 46), red, 5)
        m.studs([(cx + s * 62, 352, 64), (cx + s * 62, 396, 64)], 5, SILVER)
    m.rod((cx, 40, -20), (cx, 166, -14), 8, stump)
    m.cup((cx, 14, -14), 25, 26, stump, '#d8b578~wood', 40, None, 14)
    m.side_lathe(364, [(cx - 52, 0)] + [(cx - 50 + k * 5, 17 if k % 2 else 11) for k in range(21)] + [(cx + 52, 0)], '#b9333f', 9, 46)
    m.handles(402, 12, 92, 12, stump, '#c99a5a~wood', 14)
    m.moving('cock', cx, 364, 46)
    m.plate([(cx - 24, 204, 52), (cx + 24, 204, 52), (cx + 30, 212, 52), (cx + 27, 306, 52), (cx + 10, 322, 52), (cx - 10, 322, 52), (cx - 27, 306, 52), (cx - 30, 212, 52)],
            16, '#e6b671~wood', 4)
    m.cone((cx, 306, 52), (cx, 226, 53), 12, '#cf9850~wood', 5)
    m.tube([(cx, 308, 46, 10), (cx, 356, 46, 10)], red, 9)
    m.studs([(cx, 330, 56), (cx, 346, 56)], 6, '#a92f3c')
    m.part('body')
    m.bars(402, 134, 12, 14)
    m.ammo()
    m.ball((0, 0, 0), 97, lambda i, j: '#c22f3d' if (i + j) % 7 else '#d8434e', 14, 9)
    for s in (-1, 1):
        m.tube([(s * 13, math.cos(TAU * k / 10) * 97, math.sin(TAU * k / 10) * 97, 5) for k in range(10)], WHITE, 4, loop=True)
    for k in range(4):
        a = TAU * (k - 2) / 14
        m.box((0, math.sin(a) * 98, math.cos(a) * 98), (18, 6, 5), WHITE, 1)


@launcher
def goal_getter(m):
    """A football goal with its own scoreboard."""
    cx = m.muzzle[0]
    post, turf, turf_dk, chalk, net = '#dbe4f2~gold', '#74b84a', '#5a9c38', '#f7f7ee', '#e8618f'
    m.box((cx, 27, -20), (102, 54, 22), '#3a425c', 6)
    for d in (-1, 1):
        for x, y in ((-10, -14), (0, -14), (10, -14), (-10, 0), (10, 0), (-10, 14), (0, 14), (10, 14)):
            m.ball((cx + d * 28 + x, 26 + y, -8), 2.6, '#fff3c0', 4, 2)
    m.studs([(cx, 20, -8), (cx, 34, -8)], 2.6, '#fff3c0')
    for s in (-1, 1):
        m.rod((cx + s * 28, 54, -20), (cx + s * 28, 70, -10), 5, STEEL_DK, 6)
        m.tube([(cx + s * 109, 262, 24, 11), (cx + s * 109, 86, 0, 11)], post, 9)
        m.ball((cx + s * 109, 77, -1), 14, post, 9, 6)
        m.tube([(cx + s * 106, 80, -4, 6), (cx + s * 78, 200, -60, 6)], post, 6)
        m.collar(cx + s * 113, 336, 362, 24, post, 12, 10)
        m.hoop((cx + s * 82, 76, 0), 5, 15, 4, PINK, 8, 4)
    m.rod((cx - 106, 77, -1), (cx + 106, 77, -1), 11, post, 9)
    m.rod((cx - 78, 202, -60), (cx + 78, 202, -60), 5, post, 6)
    m.plate([(cx - 88, 206, -64), (cx + 88, 206, -64), (cx + 142, 322, 40), (cx - 142, 322, 40)], 24, turf, 5)
    m.box((cx, 332, 26), (290, 22, 34), turf_dk, 6)
    def on(x, y):  # noqa: E306
        k = (y - 206) / 116
        return (cx + x * (88 + 54 * k), y, -64 + 104 * k)
    for a, b in (((-.92, 214), (.92, 214)), ((-.94, 314), (.94, 314)), ((-.92, 214), (-.94, 314)), ((.92, 214), (.94, 314)), ((-1, 258), (1, 258)), ((-.3, 314), (-.28, 288)),
                 ((.3, 314), (.28, 288)), ((-.28, 288), (.28, 288))):
        m.strip(on(*a), on(*b), 3.4, chalk, 1.6)
    m.handles(285, 6, 66, 10, post, SILVER_DK, 10)
    m.moving('swell_net', cx, 80, -20)
    for k in range(8):
        x = -100 + k * 200 / 7
        m.tube([(cx + x, 80, -6, 1.9), (cx + x * .86, 140, -46, 1.9), (cx + x * .76, 200, -62, 1.9)], net, 4)
    for k in range(1, 5):
        y = 80 + k * 24
        w, d = 100 - k * 5, -6 - k * 12
        m.tube([(cx - w, y - 3, d, 1.9), (cx, y + 7, d - 6, 1.9), (cx + w, y - 3, d, 1.9)], net, 4)
    m.part('body')
    m.bars(285, 172, 10, 10)
    m.ammo()
    m.ball((0, 0, 0), 97, WHITE, 14, 9)
    for x, y, z in ((0, 0, 1), (.0, -.86, .5), (.82, -.27, .5), (.5, .7, .5), (-.5, .7, .5), (-.82, -.27, .5), (0, .3, -1), (.6, -.5, -.6), (-.6, -.5, -.6)):
        n = math.sqrt(x * x + y * y + z * z)
        k = 80 / n
        m.ball((x * k, y * k, z * k), 27, INK, 5, 4)


@launcher
def strike_popper(m):
    """A bowling alley in a red box: ten pins shiver as the ball knob is drawn."""
    cx = m.muzzle[0]
    red, red_dk, lane = '#dd4650', '#ad303d', '#64aee0'
    m.plate([(cx - 46, 104, -30), (cx + 46, 104, -30), (cx + 78, 326, 30), (cx - 78, 326, 30)], 24, lane, 5)
    for s in (-1, 1):
        m.tube([(cx + s * 66, 190, -12, 11), (cx + s * 92, 330, 24, 12)], red, 8)
    m.box((cx, 362, 16), (190, 62, 66), red, 10)
    m.box((cx, 342, 44), (166, 10, 14), '#f2777c', 4)
    for s in (-1, 1):
        m.collar(cx + s * 68, 390, 408, 19, red_dk, 12, 14)
    m.handles(352, 10, 96, 13, red, red_dk, 16, 1)
    m.cup((cx, 78, -18), 46, 46, red, red_dk, 40, '#f2777c', 18)
    m.moving('nod_pins', cx, 300, 20)
    for row, (y, n) in enumerate(((168, 1), (190, 2), (212, 3), (246, 4))):
        for k in range(n):
            x, z, h = cx + (k - (n - 1) / 2) * (26 + row * 3), -20 + (y - 160) * .34, .62 + row * .11
            m.lathe(x, [(y - 26 * h, 0), (y - 22 * h, 7 * h), (y - 10 * h, 6 * h), (y - 2 * h, 6 * h), (y + 22 * h, 14 * h), (y + 40 * h, 9 * h), (y + 41 * h, 0)],
                    lambda i, j: '#d8434e' if i == 2 else WHITE, 8, cz=z + 14 * h)
    m.moving('plunge', cx, 396, 52)
    m.collar(cx, 352, 368, 18, STEEL_DK, 12, 46)
    m.rod((cx, 356, 50), (cx, 384, 52), 11, STEEL)
    m.ball((cx, 401, 52), 28, red, 13, 8)
    m.ball((cx - 9, 390, 76), (8, 5, 4), '#f6b1b2', 6, 4, -30)
    m.part('body')
    m.bars(352, 134, 13, 16)
    m.ammo()
    m.lathe(0, [(-130, 0), (-124, 22), (-100, 32), (-78, 30), (-62, 24), (-50, 25), (-36, 30), (0, 50), (36, 62), (70, 54), (100, 30), (104, 0)],
            lambda i, j: red if i in (3, 5) else WHITE, 13)
    m.eye((-16, -98, 26), 11)
    m.eye((16, -98, 26), 11)


@launcher
def mega_cannon(m):
    """The pink royal cannon, on wheels, with two tubes of bubbling water."""
    cx = m.muzzle[0]
    pink, pink_dk, blue, blue_dk = '#ee6d98', '#d9517f', '#5b9fd6', '#3c72b0'
    m.lathe(cx, [(3, 0), (3, 44), (8, 53), (24, 56), (34, 52), (40, 45), (74, 47), (76, 51), (88, 52), (90, 49), (164, 57), (166, 63), (188, 65), (190, 60), (224, 60), (254, 46), (268, 24), (270, 0)],
            lambda i, j: GOLD if i in (1, 2, 3, 4, 10, 11, 12) else blue if i in (6, 7, 8) else '#3a2030' if i == 0 else pink if i < 14 else pink_dk, 15, cz=8)
    m.studs([(cx + math.sin(a) * 65, 177, 8 + math.cos(a) * 64) for a in (-1, -.5, 0, .5, 1)], 4.5, GOLD_DK)
    m.plate([(cx - 26, 134, 64), (cx - 30, 98, 64), (cx - 15, 114, 64), (cx, 92, 64), (cx + 15, 114, 64), (cx + 30, 98, 64), (cx + 26, 134, 64)], 10, GOLD, 2)
    for x, y in ((-30, 97), (0, 90), (30, 97)):
        m.ball((cx + x, y, 60), 5, GOLD, 6, 4)
    m.studs([(cx, 124, 66)], 5, '#d8434e~wet')
    m.box((cx, 212, 68), (9, 44, 10), blue, 3)
    m.gauge(cx - 44, 152, 42, 13, 30, 10, 8)
    def side(X, s):  # noqa: E306
        water = lambda i, j: GLASS if i < 3 else WATER if i < 6 else WATER_DK  # noqa: E731
        m.tube([(X(100 - k * 2.4), 92 + k * 17, 0, 23) for k in range(6)], water, 9)
        for y in (98, 160):
            m.collar(X(100 - (y - 92) * .14), y - 6, y + 6, 25.5, GOLD, 9)
        for k in range(3):
            m.ball((X(90 + k * 6 % 17), 118 + k * 16, 21), 3.4, '#d8f2fc', 5, 3)
        m.wheel((X(74), 252, -20), 38, 26, blue_dk, GOLD, segs=10)
        m.wheel((X(46), 366, 14), 44, 30, blue_dk, GOLD, segs=11)
        m.tube([(X(100), 212, 0, 14), (X(92), 300, 14, 15), (X(78), 396, 30, 15)], blue, 8)
        m.tube([(X(104), 256, 48, 9), (X(126), 268, 56, 6)], blue, 6)
        # The two pistol grips she holds.
        m.tube([(X(80), 308, 40, 11), (X(88), 356, 46, 11), (X(84), 422, 50, 12)], pink, 8)
        m.ball((X(78), 306, 42), 14, '#f6a3bd', 8, 5)
    m.both(side)
    m.box((cx, 392, 26), (180, 26, 40), blue, 7)
    m.box((cx, 330, 6), (150, 90, 20), blue_dk, 6)
    m.moving('squash', cx, 306, 44)
    m.spring(cx, 266, 306, 14, 4, 4, STEEL_DK, 44, 6)
    m.moving('plunge', cx, 340, 60)
    m.collar(cx, 252, 268, 26, GOLD, 14, 44)
    m.ball((cx, 346, 58), 40, GOLD, 13, 8)
    m.part('body')
    m.grip('posts', (86, 372, 46), (2 * cx - 86, 372, 46), 11)
    m.ammo()
    m.ball((0, 0, 0), 96, lambda i, j: PINK if i not in (3, 4) else GOLD, 13, 8)
    m.studs([(math.sin(TAU * k / 8) * 94, 0, math.cos(TAU * k / 8) * 94) for k in range(8)], 12, GOLD_DK)
    m.plate([(-44, -86, 14), (-52, -140, 14), (-26, -112, 14), (0, -150, 14), (26, -112, 14), (52, -140, 14), (44, -86, 14)], 26, GOLD, 4)


@launcher
def castle_crasher(m):
    """A pink trebuchet with a golden spoon and a present for a counterweight."""
    cx = m.muzzle[0]
    pink, pink_dk = '#ef8bab~wood', '#d4648b~wood'
    def side(X, s):  # noqa: E306
        x = cx - 66
        m.tube([(X(x), 176, 0, 9), (X(x - 16), 428, -46, 11)], pink, 7)
        m.tube([(X(x), 176, 0, 9), (X(x - 16), 432, 50, 11)], pink, 7)
        m.rod((X(x - 8), 306, -24), (X(x - 8), 306, 26), 7, pink_dk, 6)
        m.box((X(x - 16), 438, 2), (24, 22, 128), pink, 5)
        m.wheel((X(x - 38), 446, 54), 27, 18, BLUE, GOLD)
        m.wheel((X(x - 38), 434, -48), 27, 18, BLUE, GOLD)
        m.ball((X(x - 8), 196, 0), (9, 19, 19), GOLD, 10, 6)
        m.rod((X(x), 178, 0), (X(x), 142, 0), 4, WOOD, 6)
        m.ball((X(x), 139, 0), 6, GOLD, 7, 4)
        m.studs([(X(x - 12), y, z) for y, z in ((250, 30), (360, 50), (410, 58))], 4.5)
    m.both(side)
    m.box((cx, 440, 54), (150, 18, 20), pink_dk, 4)
    m.rod((cx - 66, 196, 0), (cx + 66, 196, 0), 9, GOLD)
    flags = (BLUE, PINK, GOLD, '#8ecfe8', PINK, BLUE)
    for k, col in enumerate(flags):
        x = -55 + k * 22
        y = 150 + 10 * (1 - (x / 60) ** 2)
        m.plate([(cx + x - 10, y - 1, 4), (cx + x + 10, y - 1, 4), (cx + x, y + 18, 4)], 3, col, 0.6)
    m.tube([(cx + x, 148 + 11 * (1 - (x / 64) ** 2), 2, 1.8) for x in (-64, -32, 0, 32, 64)], WHITE, 4)
    m.moving('cock_seat', cx, 196)
    m.tube([(cx, 292, 4, 12), (cx, 196, 0, 13), (cx, 98, 0, 9)], pink, 7)
    for y in (196, 140):
        m.collar(cx, y - 9, y + 9, 17, GOLD, 10)
    m.cup((cx, 48, 8), 36, 26, GOLD, '#c98f2e~gold', 52, GOLD, 16)
    m.box((cx, 336, 6), (82, 76, 74), '#5b9fd6', 5)
    m.box((cx, 302, 6), (90, 18, 82), '#7bb8e6', 4)
    m.box((cx, 332, 6), (16, 88, 84), GOLD, 2)
    for s in (-1, 1):
        m.ball((cx + s * 20, 284, 8), (20, 11, 10), GOLD, 8, 5, s * -22)
    m.ball((cx, 288, 10), 9, GOLD_DK, 7, 4)
    m.moving('spinx', cx, 408, 60)
    m.side_lathe(408, [(cx - 44, 0)] + [(cx - 42 + k * 10.5, 17 if k % 2 else 14) for k in range(9)] + [(cx + 44, 0)], '#c9a06a~wood', 9, 60)
    m.rod((cx + 44, 408, 60), (cx + 58, 408, 60), 5, STEEL, 6)
    m.rod((cx + 58, 408, 60), (cx + 58, 384, 60), 5, STEEL, 6)
    m.part('body')
    m.handles(400, cx - 142, cx - 74, 11, pink_dk, GOLD, 42)
    m.bars(400, 112, 11, 42)
    m.ammo()
    m.box((0, 8, 0), (150, 150, 150), '#5b9fd6', 12)
    m.box((0, -62, 0), (164, 34, 164), '#7bb8e6', 8)
    m.box((0, 0, 0), (30, 172, 170), GOLD, 3)
    m.box((0, 0, 0), (170, 172, 30), GOLD, 3)
    for s in (-1, 1):
        m.ball((s * 36, -100, 0), (40, 22, 18), GOLD, 8, 5, s * -24)
    m.ball((0, -92, 0), 18, GOLD_DK, 7, 4)


run()
