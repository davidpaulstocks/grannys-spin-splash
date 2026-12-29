"""Rungs 9 to 16: the back yard."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def snowball_slinger(m):
    """An ice-blue sling over a jar of snow, in a bobble hat."""
    cx = m.muzzle[0]
    ice, ice_lt, wool, wool_dk = '#9ed5ef', '#d3effb', '#ee7fa6~fur', '#d85f8d~fur'
    m.fork([(97, 52, 0, 27), (97, 98, 0, 29), (112, 145, 0, 31), (148, 184, 0, 33), (cx, 206, 0, 36)], ice, bands=[(97, 70, 34, 34)],
           tip=(97, 40, (25, 18, 25), ice_lt))
    neck = m.lathe(cx, [(186, 0), (186, 40), (214, 35), (234, 38), (244, 45), (244, 0)], ice, 16)
    m.shine(neck, cx - 16, 215, 14, 3)
    pot = m.jar(cx, [(238, 0), (238, 42), (250, 45), (272, 45), (320, 45), (372, 44), (372, 0)], 268, '#f6f9fd', '#dfeaf6', '#cfe9f8~wet')
    for x, y, r in ((cx - 26, 276, 13), (cx - 6, 268, 15), (cx + 17, 275, 13), (cx + 32, 284, 9), (cx - 14, 312, 9), (cx + 14, 330, 7)):
        m.ball(pot.front(x, y, 5), (r, r * .8, 7), WHITE, 7, 4)
    m.shine(pot, cx - 30, 315, 22, 3, 2)
    m.lathe(cx, [(368, 0), (368, 45), (378, 51), (412, 51), (420, 42), (420, 0)], lambda i, j: wool if j % 2 else wool_dk, 16)
    m.tube(spline([(cx - 8, 412, 20, 9), (cx - 22, 448, 14, 9), (cx - 14, 470, 10, 9), (cx + 14, 470, 10, 9), (cx + 22, 448, 14, 9), (cx + 8, 412, 20, 9)], 10), wool, 7)
    m.moving('nod', cx, 160, 34)
    m.lathe(cx, [(84, 0), (88, 20), (102, 34), (120, 41), (134, 43), (134, 0)], lambda i, j: wool if j % 2 else wool_dk, 16, cz=34)
    m.lathe(cx, [(128, 0), (128, 44), (134, 49), (154, 49), (160, 43), (160, 0)], lambda i, j: '#f59cbb~fur' if j % 2 else wool, 16, cz=34)
    m.ball((cx, 77, 34), 19, '#fbfaf5~fur', 9, 6)
    m.tied(81.6, 52)
    m.cradle(338, 45)
    m.ammo()
    m.ball((0, 0, 0), 96, lambda i, j: '#dfeaf6~fur' if i < 2 else '#fbfaf5~fur', 13, 8)
    m.cone((0, 2, 88), (8, 14, 150), 15, ORANGE, 6)
    for s in (-1, 1):
        m.ball((s * 32, -26, 84), 12, INK, 6, 4)
    for k in range(-2, 3):
        m.ball((k * 17, 44 - abs(k) * 7, 82 - abs(k) * 6), 6.5, INK, 5, 3)


@launcher
def popcorn_popper(m):
    """A striped bucket of popcorn on a gold spring."""
    cx = m.muzzle[0]
    corn, corn_dk, red, cream = '#fff4cf', '#f7d98b', '#d9434a', '#f4e2b8'
    m.moving('ride_seat', cx, 292)
    m.lathe(cx, [(226, 0), (226, 54), (222, 57), (130, 72), (120, 75), (118, 75), (118, 66), (136, 62), (136, 0)][::-1],
            lambda i, j: (corn_dk if i < 1 else WHITE) if i < 3 else WHITE if i in (3, 4) else red if j % 4 < 2 else WHITE, 20)
    k = 0
    for ring, y, n, r in ((56, 118, 9, 17), (34, 104, 7, 18), (0, 94, 1, 20)):
        for j in range(n):
            a = TAU * (j + ring / 60) / n
            p = (cx + math.sin(a) * ring, y + (k * 5 % 7) - 3, math.cos(a) * ring)
            m.ball(p, r, corn if k % 3 else corn_dk, 7, 5)
            if math.cos(a) > -.2:
                m.ball((p[0] + 7, p[1] - 9, p[2] + 9), r * .5, '#fffbea', 5, 3)
            k += 1
    m.moving('squash', cx, 292)
    m.spring(cx, 230, 288, 25, 3.6, 4, GOLD)
    m.part('body')
    m.rod((cx, 262, 0), (cx, 300, 0), 9, STEEL)
    m.collar(cx, 288, 350, 33, red, 18)
    m.disc_wheel((cx + 2, 322, 34), 21, 9, GOLD, '#9adbe8~wet')
    for x, y in ((-7, 4), (6, 6), (0, -6), (9, -5)):
        m.ball((cx + 2 + x, 322 + y, 33), 6, corn, 6, 3)
    handle = m.lathe(cx, [(346, 0), (346, 26), (360, 24), (425, 23), (436, 25), (436, 0)], cream, 14)
    m.shine(handle, cx - 9, 392, 26, 3, 0)
    m.lathe(cx, [(430, 0), (430, 27), (436, 29), (452, 28), (461, 18), (463, 0)], red, 16)
    m.cradle(390, 25)
    m.ammo()
    for x, y, z, r, c in ((0, 10, 0, 62, corn), (-44, -30, 18, 50, '#fffbea'), (42, -38, 6, 54, corn), (-4, -62, -20, 46, '#fffbea'), (-50, 32, -8, 44, corn),
                          (50, 26, 14, 46, '#fffbea'), (4, -14, 54, 44, corn), (0, 66, 8, 34, corn_dk)):
        m.ball((x, y, z), r, c, 8, 5)
    m.ball((10, 30, 58), (16, 9, 9), '#d58b34', 6, 4, 30)


@launcher
def bowling_ball_blaster(m):
    """A bowling lane with a pin for a throwing arm."""
    cx = m.muzzle[0]
    lane, red, red_dk = '#edc98d~wood', '#d8434e', '#a92f3c'
    m.plate([(107, 168, -8), (248, 168, -8), (278, 428, 20), (78, 428, 20)], 26, lane, 4)
    for x0, x1 in ((133, 116), (222, 240)):
        m.strip((x0, 176, -7), (x1, 420, 19.6), 2.4, '#b98545~wood')
    for y in (262, 278, 334):
        k = 1 + (y - 262) / 180
        z = -8 + (y - 168) * .108
        for s in (-1, 1):
            m.strip((cx, y - 13 * k, z - 1), (cx + s * 24 * k, y, z), 9 * k, '#4b506b')
    def rail(X, s):  # noqa: E306
        m.tube([(X(108), 206, 6, 9), (X(90), 412, 28, 11)], red, 9)
        m.box((X(134), 165, 14), (15, 78, 40), red, 4)
        m.studs([(X(134), 140, 34), (X(134), 190, 34)], 4, SILVER)
        m.side_lathe(148, [(X(142), 0)] + [(X(142 + k * 3), 15 if k % 2 else 10) for k in range(8)] + [(X(166), 0)], red_dk, 9, 14)
    m.both(rail)
    m.handles(376, 12, 84, 14, red, red_dk, 18)
    m.moving('cock_seat', cx, 160, 22)
    m.lathe(cx, [(80, 0), (82, 8), (92, 14), (106, 13), (118, 10), (124, 11), (136, 11), (142, 14), (165, 23), (186, 27), (212, 23), (232, 14), (236, 0)],
            lambda i, j: red if i in (4, 6) else WHITE, 16, cz=26)
    m.cup((cx, 48, 20), 36, 34, BLUE_DK, '#2f5f9c', 48, '#7cc0e4')
    m.part('body')
    m.bars(376, 128, 14, 18)
    m.ammo()
    m.ball((0, 0, 0), 97, lambda i, j: ['#4a58b8', '#4a58b8', '#6b7fe0', '#3a4497'][(j + i * 2) // 3 % 4], 16, 10)
    for x, y in ((-15, -34), (17, -38), (3, -8)):
        m.ball((x, y, math.sqrt(97 * 97 - x * x - y * y) - 2), (9.5, 9.5, 4), INK, 8, 3)
    m.ball((-50, -52, 58), (18, 9, 6), WHITE, 6, 4, -40)


@launcher
def whistle_blaster(m):
    """A giant referee's whistle with a gold pea."""
    cx = m.muzzle[0]
    steel, steel_dk, pink = '#dfe4ee~gold', '#a9b1c6~gold', '#ee6f9d'
    m.box((cx, 20, 0), (78, 34, 46), GOLD, 6)
    m.box((cx, 13, 8), (54, 14, 38), '#454b66', 3)
    m.lathe(cx, [(34, 0), (34, 37), (90, 41), (140, 50), (170, 58), (170, 0)], steel, 14, depth=0.62)
    m.lathe(cx, [(138, 0), (140, 38), (156, 60), (182, 76), (225, 83), (268, 76), (300, 56), (322, 30), (326, 0)],
            lambda i, j: steel if i < 6 else steel_dk, 20, depth=0.72)
    m.disc_wheel((cx, 222, 64), 54, 16, GOLD, '#8fb7d6~wet')
    m.ball((cx - 18, 198, 62), (16, 8, 3), WHITE, 6, 4, -36)
    m.hoop((cx - 2, 126, 44), 17, 17, 4, GOLD, 12)
    m.tube(spline([(cx + 6, 114, 46, 3.5), (cx + 34, 102, 48, 3.5), (cx + 74, 108, 44, 3.5), (cx + 106, 130, 38, 3.5), (cx + 92, 146, 40, 3.5), (cx + 60, 128, 44, 3.5),
                   (cx + 20, 108, 47, 3.5)], 14), pink, 6)
    m.handles(224, 6, 112, 20, pink, '#d9517f')
    m.moving('wag', cx, 214, 62)
    m.ball((cx, 244, 62), 20, GOLD, 10, 7)
    m.moving('plunge', cx, 380)
    m.rod((cx, 290, 6), (cx, 350, 6), 11, STEEL)
    m.lathe(cx, [(340, 0), (342, 16), (358, 21), (374, 36), (392, 38), (406, 28), (412, 0)], GOLD, 16, cz=6)
    m.part('body')
    m.bars(224, 126, 20)
    m.ammo()
    m.ball((0, 0, 0), 92, lambda i, j: GOLD if i != 4 else pink, 16, 9)
    m.tube([(math.sin(TAU * k / 14) * 95, 0, math.cos(TAU * k / 14) * 95, 9) for k in range(14)], pink, 5, loop=True)
    m.box((0, 34, 88), (44, 12, 14), INK, 3)
    m.studs([(-24, 34, 88), (24, 34, 88)], 11, INK)


@launcher
def coffee_cannon(m):
    """A cocoa pot full of marshmallows on a pink cart."""
    cx = m.muzzle[0]
    pot, pot_dk, cocoa, cream, pink, pink_dk = '#8f5238', '#6d3a28', '#5d2f20~wet', '#f3dfae', '#ef7ea6', '#d85f8d'
    m.lathe(cx, [(60, 0), (60, 40), (40, 40), (22, 50), (6, 50), (2, 45), (6, 38), (24, 30), (24, 0)][::-1], lambda i, j: cream if 1 < i < 5 else pot, 16, cz=-46)
    t = 38
    c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
    rows = [(-150, 0), (-146, 34), (-128, 62), (-96, 84), (-60, 89), (-54, 91), (-40, 90), (-34, 86), (-10, 74), (4, 80), (12, 78), (12, 67), (0, 64), (0, 0)]
    m.horn(cx, [(98 - h * c, 36 + h * s, t, r) for h, r in rows], lambda i, j: cream if i in (5, 6) else pot_dk if i < 3 else pot if i < 11 else cocoa, 20)
    def top(x, d):  # noqa: E306
        return (cx + x, 98 + d * s - 3, 36 + d * c + 3)
    for k, (x, d) in enumerate(((-36, -14), (6, -34), (36, -6), (-4, 4), (-28, 30), (20, 32))):
        m.box(top(x, d), (22, 17, 19), WHITE if k % 2 else '#f7a9c0', 5, (t, 0, k * 34))
    def cart(X, s):  # noqa: E306
        m.tube([(X(46), 146, -10, 10), (X(40), 265, 10, 10), (X(26), 398, 34, 10)], pink, 7)
        m.wheel((X(27), 222, -20), 27, 17, cream, GOLD)
        m.wheel((X(13), 330, 10), 34, 20, cream, GOLD)
    m.both(cart)
    for y, x, z in ((268, 42, 14), (336, 34, 22)):
        m.rod((x, y, z), (2 * cx - x, y, z), 9, pink_dk, 7)
    m.rod((28, 393, 34), (2 * cx - 28, 393, 34), 11, pink)
    m.moving('squash', cx, 306, 66)
    m.spring(cx, 214, 306, 23, 4.4, 5, GOLD, 66)
    m.moving('plunge', cx, 326, 66)
    m.rod((cx, 222, 66), (cx, 300, 66), 11, STEEL)
    m.ball((cx, 326, 66), 35, cream, 14, 8)
    m.part('body')
    m.bars(393, 74, 11, 34)
    m.ammo()
    m.lathe(0, [(-84, 0), (-84, 60), (-66, 78), (-20, 82), (26, 82), (64, 78), (82, 60), (82, 0)], lambda i, j: WHITE if i < 3 else '#f7a9c0' if i < 5 else cocoa, 12)
    for k in range(5):
        a = TAU * k / 5
        m.ball((math.sin(a) * 74, 30, math.cos(a) * 74), (19, 24, 12), cocoa, 6, 4)
    m.eye((-26, -26, 78), 14)
    m.eye((26, -26, 78), 14)


@launcher
def spin_cycle_soaker(m):
    """A washing machine on wheels, suds turning in its window."""
    cx = m.muzzle[0]
    shell, shell_dk, blue = '#f5f7fb', '#cfd8e8', '#7db7e8'
    pts = [(cx - 78, 4, -46), (cx + 78, 4, -46), (cx + 96, 206, 24), (cx + 86, 288, 38), (cx - 86, 288, 38), (cx - 96, 206, 24)]
    m.plate(pts, 92, shell, 8)
    m.strip((cx - 93, 206, 25), (cx + 93, 206, 25), 4, shell_dk, 1.5)
    m.strip((cx - 88, 146, 4), (cx + 88, 146, 4), 3.4, shell_dk, 1.5)
    m.box((cx - 56, 170, 14), (48, 26, 8), '#a9dcf4~wet', 3, (19, 0, 0))
    m.box((cx + 62, 163, 12), (44, 12, 8), '#8790a3', 3, (19, 0, 0))
    m.disc_wheel((cx, 82, -4), 63, 18, blue, '#3f86c4~wet')
    for s in (-1, 1):
        m.box((cx + s * 62, 82, -4), (14, 34, 14), blue, 3)
    def frame(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 100), 84, -40, 9), (X(cx - 104), 200, -8, 9), (X(cx - 100), 292, 16, 11), (X(cx - 70), 310, 30, 11), (cx, 311, 32, 11)], 8), '#7ecdb0', 7)
        m.wheel((X(cx - 104), 116, -50), 30, 20, '#5b87cf', SILVER)
        m.wheel((X(cx - 110), 236, -14), 32, 22, '#5b87cf', SILVER)
    m.both(frame)
    m.handles(270, 20, 112, 10, SILVER, SILVER_DK, 24)
    m.moving('spinz', cx, 82, 6)
    for k in range(7):
        a = TAU * k / 7
        r = 12 + k * 3.4
        m.ball((cx + math.sin(a) * r, 82 - math.cos(a) * r, 0), (13 - k * .6, 13 - k * .6, 7), WHITE if k % 3 else '#bfe6f8', 7, 4)
    m.moving('crank', cx, 170, 22)
    m.disc_wheel((cx, 170, 24), 17, 14, '#5fc39b', '#7ecdb0')
    m.strip((cx, 170, 25), (cx, 156, 25), 4, INK, 1)
    m.moving('plunge', cx, 340, 40)
    m.collar(cx, 252, 276, 22, '#5fa3dc', 12, 40)
    m.rod((cx, 262, 40), (cx, 344, 40), 11, STEEL)
    m.tube(spline([(cx - 60, 366, 40, 15), (cx - 40, 354, 40, 18), (cx, 348, 40, 20), (cx + 40, 354, 40, 18), (cx + 60, 366, 40, 15)], 6), '#7ecdb0', 9)
    m.part('body')
    m.bars(270, 150, 10, 24)
    m.ammo()
    m.ball((0, 0, 0), 84, lambda i, j: '#bfe6f8~wet' if (i + j) % 4 else WHITE, 12, 7)
    for k in range(8):
        a, b = TAU * k / 8, (k % 3 - 1) * 46
        r = math.sqrt(max(0, 84 * 84 - b * b))
        m.ball((math.sin(a) * r, b, math.cos(a) * r), 30 - k % 3 * 6, WHITE, 6, 4)
    m.box((14, -8, 90), (44, 30, 14), '#f0709f', 5, (0, 10, -16))


@launcher
def teddy_blaster(m):
    """A teddy with his arms up for a sling, on a heart full of glitter."""
    cx = m.muzzle[0]
    fur, fur_dk, fur_lt, pink = '#c98242~fur', '#a9652d~fur', '#e3a767~fur', '#f07fb0~wet'
    m.fork([(68, 52, 0, 25), (70, 92, 0, 26), (84, 132, 0, 27), (112, 164, 0, 28), (cx - 18, 186, 0, 30)], fur, 8, bands=[(68, 76, 30, 31)], tip=(68, 44, (25, 19, 25), fur))
    m.ball((cx, 214, 0), (59, 66, 50), fur, 16, 9)
    m.ball((cx, 246, 48), 15, fur_lt, 8, 5)
    m.tube([(cx, 160, 45, 1.6), (cx, 200, 51, 1.6), (cx, 230, 50, 1.6)], fur_dk, 4)
    for s in (-1, 1):
        m.ball((cx + s * 60, 240, 14), (31, 28, 27), fur, 10, 6)
        m.ball((cx + s * 78, 244, 16), (13, 20, 20), fur_lt, 7, 5)
    m.moving('nod', cx, 156)
    m.ball((cx, 112, 2), (58, 53, 50), fur, 16, 9)
    m.tube([(cx, 66, 26, 1.6), (cx, 100, 51, 1.6), (cx, 140, 45, 1.6)], fur_dk, 4)
    for s in (-1, 1):
        m.ball((cx + s * 44, 78, 0), (21, 21, 13), fur, 9, 6)
        m.ball((cx + s * 45, 79, 10), (11, 11, 5), fur_dk, 7, 4)
    m.part('body')
    for s in (-1, 1):
        m.ball((cx + s * 21, 172, 52), (19, 12, 8), GOLD, 8, 5, s * -12)
        m.leaf([(cx + s * 4, 178, 54), (cx + s * 12, 196, 56), (cx + s * 22, 212, 54)], 8, GOLD)
    m.ball((cx, 173, 58), 9, GOLD_DK, 7, 5)
    m.collar(cx, 262, 294, 40, GOLD, 18)
    m.lathe(cx, [(286, 0), (286, 28), (306, 28), (306, 0)], '#f7c3da~wet', 12)
    m.moving('swell', cx, 300)
    m.heart((cx, 356, 0), 88, 46, pink)
    for k in range(16):
        x, y = (k * 37 % 100) - 50, (k * 23 % 74)
        m.ball((cx + x * .9 * (1 - y / 150), 340 + y * .8, 46 - abs(x) * .32), 3, GOLD if k % 2 else WHITE, 5, 3)
    m.ball((cx - 46, 322, 40), (7, 18, 4), WHITE, 6, 4, 38)
    m.part('body')
    m.tied(56.6, 58)
    m.cradle(368, 66)
    m.ammo()
    m.ball((0, 6, 0), (96, 90, 90), fur, 11, 7)
    m.ball((0, 26, 72), (40, 30, 26), fur_lt, 8, 5)
    m.ball((0, 14, 98), (14, 10, 8), INK, 6, 4)
    for s in (-1, 1):
        m.ball((s * 66, -66, 0), (32, 32, 20), fur, 8, 5)
        m.ball((s * 34, -18, 82), 10, INK, 6, 4)
        m.ball((s * 26, 88, 30), (24, 13, 9), GOLD, 6, 4, s * -10)


@launcher
def stapler_squirter(m):
    """A red stapler on an ink pot, with a paper clip for a bow."""
    cx = m.muzzle[0]
    red, red_dk = '#e2474b', '#b2323c'
    m.plate([(cx - 26, 84, 4), (cx + 26, 84, 4), (cx + 40, 292, 22), (cx - 40, 292, 22)], 34, red, 5)
    m.collar(cx, 286, 318, 36, red_dk, 18, ribs=0.08)
    pot = m.jar(cx, [(312, 0), (312, 34), (322, 44), (338, 47), (352, 47), (400, 46), (426, 45), (438, 36), (438, 0)], 345, '#4a72cf~wet', '#3355ab~wet', bubbles=[(cx + 18, 352, 6), (cx - 12, 380, 5),
                (cx + 8, 404, 4), (cx + 24, 392, 3)])
    m.shine(pot, cx - 28, 372, 24, 3.4, 3)
    m.moving('cock', cx, 262, 22)
    m.plate([(cx - 18, 96, 22), (cx + 18, 96, 22), (cx + 24, 240, 34), (cx - 24, 240, 34)], 18, '#dfe4ee~gold', 4)
    m.box((cx, 116, 24), (12, 40, 8), INK, 3, (-5, 0, 0))
    m.box((cx, 72, 14), (58, 40, 40), red, 9)
    m.ball((cx - 14, 60, 34), (9, 4, 3), '#f6a19c', 6, 4)
    m.part('body')
    m.box((cx, 252, 34), (30, 26, 14), SILVER, 4)
    m.hoop((cx, 276, 42), 24, 14, 5, SILVER, 14)
    for s in (-1, 1):
        m.ball((cx + s * 40, 240, 12), (6, 11, 11), SILVER_DK, 7, 5)
    def clip(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 26), 78)
        m.tube(spline([(X(150), 66, 0, 4), (X(90), 70, 0, 4), (X(26), 88, 0, 4), (X(5), 104, 0, 4), (X(14), 117, 0, 4), (X(60), 108, 0, 4), (X(118), 96, 0, 4), (X(126), 84, 0, 4),
                       (X(110), 76, 0, 4), (X(60), 86, 0, 4), (X(50), 96, 0, 4), (X(100), 94, 0, 4), (X(150), 84, 0, 4)], 18), SILVER, 6)
    m.both(clip)
    m.part('body')
    m.tied(14.8, 112)
    m.cradle(380, 47)
    m.ammo()
    m.lathe(0, [(-128, 0), (-96, 16), (-56, 46), (-10, 82), (30, 92), (66, 74), (88, 40), (96, 0)], lambda i, j: '#6f95ea~wet' if i < 3 else '#4a72cf~wet' if i < 5 else '#3355ab~wet', 12)
    m.ball((-40, 8, 68), (9, 26, 7), WHITE, 6, 4, 16)
    m.tube([(26, -4, 86, 6), (28, -34, 72, 6), (64, -22, 58, 6), (62, 14, 72, 6)], SILVER, 5)
    m.eye((-14, 38, 86), 15)
    m.eye((24, 38, 84), 15)


run()
