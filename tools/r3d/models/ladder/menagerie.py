"""Rungs 25 to 32: the menagerie."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def triceratops_tank(m):
    """A triceratops seen from behind, a water tank on his back, his long horns the bow."""
    cx = m.muzzle[0]
    skin, skin_dk, spot, horn, orange, orange_dk = '#7cc3a0', '#56a081', '#5aa384', '#f3cf94', '#e8763a', '#c4582a'
    m.lathe(cx, [(150, 0), (156, 44), (200, 74), (260, 86), (310, 82), (345, 66), (356, 0)], skin, 14, -14, 0.72)
    for s in (-1, 1):
        m.ball((cx + s * 62, 300, 8), (30, 58, 40), skin, 8, 5)
        m.ball((cx + s * 64, 352, 16), (24, 12, 26), skin_dk, 8, 4)
        for x, y, z, r in ((60, 210, 34, 9), (72, 240, 34, 7), (50, 180, 32, 6), (78, 290, 40, 8)):
            m.ball((cx + s * x, y, z), (r, r * 1.2, 4), spot, 5, 3)
    m.moving('nod', cx, 170, -20)
    out = [(-70, 150), (-72, 118), (-60, 88), (-36, 70), (0, 64), (36, 70), (60, 88), (72, 118), (70, 150), (40, 168), (0, 172), (-40, 168)]
    m.puff(out, (cx, 0, -28), 17, skin, '#9ad8b6')
    for k in range(7):
        a = (k - 3) * .42
        m.tube([(cx + math.sin(a) * 26, 138 - math.cos(a) * 26, -8, 3), (cx + math.sin(a) * 58, 138 - math.cos(a) * 58, -12, 5)], skin_dk, 5)
        m.cone((cx + math.sin(a) * 68, 136 - math.cos(a) * 68, -28), (cx + math.sin(a) * 85, 136 - math.cos(a) * 85, -26), 9, horn, 6)
    for s in (-1, 1):
        m.cone((cx + s * 34, 80, -44), (cx + s * 40, 28, -40), 11, horn, 8)
    m.part('body')
    m.bow([(cx - 58, 134, -8, 15), (cx - 100, 116, -8, 14), (cx - 135, 142, -4, 10), (cx - 165, 152, 0, 7)], skin, move=True)
    def cap(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 58), 134, -8)
        m.collar(X(cx - 163), 145, 160, 10, orange, 9)
    m.both(cap)
    m.part('body')
    m.lathe(cx, [(128, 0), (128, 18), (140, 34), (158, 41), (170, 42), (172, 42), (226, 42), (250, 33), (262, 12), (262, 0)],
            lambda i, j: GLASS if i < 5 else '#8fd6f2~wet' if i == 5 else WATER if i < 7 else WATER_DK, 12, cz=44)
    for y in (150, 198):
        m.collar(cx, y - 5, y + 5, 44, orange, 12, 44)
    for x, y, r in ((-14, 220, 6), (12, 236, 4), (18, 214, 5)):
        m.ball((cx + x, y, 82), r, '#dff5fd', 6, 3)
    m.gauge(cx - 58, 206, 46, 13, 30, 10, 8)
    def frame(X, s):  # noqa: E306
        m.wheel((X(cx - 86), 226, -34), 30, 20, orange_dk, GOLD)
        m.wheel((X(cx - 122), 372, 14), 42, 26, orange_dk, GOLD)
        m.tube([(X(cx - 96), 366, 20, 9), (X(cx - 114), 270, 30, 9), (X(cx - 140), 278, 34, 9)], orange, 8)
    m.both(frame)
    m.rod((cx - 120, 370, 20), (cx + 120, 370, 20), 10, orange)
    m.moving('wag', cx, 310, 40)
    m.tube(spline([(cx, 306, 34, 38), (cx + 2, 350, 58, 28), (cx + 12, 395, 72, 17), (cx + 30, 424, 76, 5)], 6), skin, 9)
    m.moving('spinx', cx + 34, 312, 66)
    m.side_lathe(312, [(cx + 6, 0), (cx + 6, 22), (cx + 12, 22), (cx + 12, 15), (cx + 56, 15), (cx + 56, 22), (cx + 62, 22), (cx + 62, 0)], lambda i, j: WOOD if i in (0, 1, 5, 6) else ROPE, 9, 66)
    m.rod((cx + 62, 312, 66), (cx + 80, 312, 66), 4, STEEL, 5)
    m.rod((cx + 80, 312, 66), (cx + 80, 290, 66), 5, orange, 6)
    m.part('body')
    m.bars(370, 66, 10, 20)
    m.tied(cx - 161, 166, z=62)
    m.ammo()
    m.ball((0, 6, 0), (88, 84, 84), skin, 10, 6)
    m.puff([(x * 1.35, (y - 120) * 1.15) for x, y in out[::1]], (0, -36, -30), 18, '#9ad8b6')
    m.cone((0, 18, 78), (0, -4, 122), 14, horn, 5)
    for s in (-1, 1):
        m.cone((s * 34, -48, 50), (s * 44, -104, 88), 13, horn, 5)
        m.eye((s * 36, -8, 72), 16)
    m.ball((0, 40, 66), (34, 22, 26), '#9ad8b6', 6, 3)


@launcher
def banana_blaster(m):
    """Two bananas over a jar of juice, a monkey's tail round it."""
    cx = m.muzzle[0]
    yel, brown, mint = '#f8d23c', '#8b4f2c~leather', '#7fc9a0'
    def arm(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 90), 30, 0, 24), (X(cx - 93), 78, 0, 30), (X(cx - 78), 128, 0, 34), (X(cx - 44), 168, 0, 33), (X(cx - 14), 184, 0, 25)], 9), yel, 7)
        m.tube(spline([(X(cx - 90), 60, 27, 1.8), (X(cx - 86), 106, 33, 1.8), (X(cx - 60), 150, 35, 1.8), (X(cx - 26), 178, 30, 1.8)], 7), '#d9a51f', 4)
        m.collar(X(cx - 90), 38, 70, 33, brown, 14)
        m.lathe(X(cx - 89), [(8, 0), (9, 16), (18, 24), (40, 25), (40, 0)], '#fbe05c', 12)
    m.both(arm)
    m.lathe(cx, [(186, 0), (186, 30), (206, 27), (226, 32), (226, 0)], mint, 14)
    m.collar(cx, 220, 256, 43, mint, 18, ribs=.06)
    pot = m.jar(cx, [(252, 0), (252, 40), (266, 48), (290, 53), (400, 53), (426, 46), (438, 30), (438, 0)], 298, '#f8d95a~wet', '#e9ba34~wet')
    m.bubbles(pot, [(cx + 14, 330, 7), (cx + 28, 312, 4), (cx - 18, 390, 6), (cx + 10, 410, 5), (cx - 26, 324, 4)], '#fdf0ad')
    m.shine(pot, cx - 32, 322, 22, 4, 3)
    for y in (338, 382):
        m.hoop((cx, y, 0), 54, 54, 7, brown, 16, 6, 86)
    m.moving('wag', cx + 44, 380)
    m.tube(spline([(cx + 40, 382, 20, 8), (cx + 76, 372, 14, 8), (cx + 84, 330, 6, 8), (cx + 78, 292, 0, 8), (cx + 98, 270, 0, 8), (cx + 120, 286, 0, 7), (cx + 112, 306, 0, 6), (cx + 98, 298, 0, 5)], 16), '#96603a~fur', 6)
    m.part('body')
    m.cradle(366, 56)
    m.tied(cx - 101, 32)
    m.ammo()
    m.tube(spline([(-58, -96, 0, 10), (-46, -80, 0, 17), (2, -40, 0, 38), (14, 10, 0, 43), (-14, 62, 0, 34), (-56, 92, 0, 13)], 11), lambda i, j: '#7a4a22' if i in (0, 1) else yel if j % 3 else '#fbe05c', 8)
    m.eye((8, -12, 40), 15)
    m.eye((40, -8, 26), 13)
    m.tube([(8, 22, 42, 3), (24, 30, 38, 3), (40, 22, 26, 3)], INK, 4)


@launcher
def snake_blaster(m):
    """A cobra rising out of a globe of swirling green."""
    cx = m.muzzle[0]
    skin, skin_dk, orange, blue = '#6dbb45', '#43902f', '#ee7f34', '#6fb4dc'
    m.moving('nod', cx, 200)
    m.tube(spline([(cx, 206, 0, 28), (cx + 3, 170, 4, 29), (cx - 3, 140, 2, 25), (cx, 110, 0, 24), (cx, 40, 0, 26), (cx, 22, 4, 20)], 10), lambda i, j: skin if (i + j) % 2 else '#5cab39', 10)
    hood = [(-14, 24), (-34, 36), (-58, 58), (-64, 86), (-50, 114), (-28, 134), (28, 134), (50, 114), (64, 86), (58, 58), (34, 36), (14, 24)]
    m.puff(hood, (cx, 0, 2), 20, skin, '#82cc58')
    m.ball((cx, 38, 14), (28, 22, 24), skin, 10, 6)
    for s in (-1, 1):
        m.hoop((cx + s * 14, 76, 22), 11, 12, 3, GOLD, 9, 4)
        m.tube(spline([(cx + s * 26, 76, 21, 3), (cx + s * 22, 100, 20, 3), (cx + s * 6, 120, 21, 3)], 5), GOLD, 4)
        m.ball((cx + s * 21, 27, 28), (6, 6, 6), '#f7dc55', 6, 4)
        m.ball((cx + s * 21, 26, 33), 3, INK, 5, 3)
    for y in (158, 186):
        m.hoop((cx, y, 3), 30, 30, 5, GOLD_DK, 12, 5, 72)
    m.part('body')
    m.collar(cx, 198, 214, 34, orange, 14)
    m.ball((cx, 284, 0), (76, 78, 70), lambda i, j: GLASS if i < 3 else '#9be27a~wet' if i < 4 else '#4fb55c~wet', 18, 11)
    m.hoop((cx, 284, 8), 79, 80, 9, blue, 22, 6)
    m.moving('spinz', cx, 290, 66)
    m.swirl((cx, 290, 68), 46, '#d9f7a8~wet', 5, 2.2, 20)
    m.swirl((cx, 290, 66), -40, '#2f8f4a~wet', 5, 2.2, 16)
    m.part('body')
    def frame(X, s):  # noqa: E306
        m.box((X(cx - 80), 282, 4), (16, 44, 30), blue, 4)
        m.side_lathe(306, [(X(cx - 84), 0), (X(cx - 84), 7), (X(cx - 114), 8), (X(cx - 116), 0)], orange, 8, 4)
        m.tube([(X(cx - 70), 320, 10, 9), (X(cx - 82), 412, 22, 11)], orange, 7)
        m.box((X(cx - 82), 416, 22), (28, 16, 40), orange, 4)
    m.both(frame)
    m.rod((cx - 80, 376, 16), (cx + 80, 376, 16), 10, orange)
    m.handles(376, 14, 90, 13, orange, blue, 16)
    m.moving('squash', cx, 394, 70)
    m.spring(cx, 340, 392, 13, 4, 4, STEEL_DK, 70, 7)
    m.moving('plunge', cx, 412, 72)
    m.collar(cx, 330, 346, 18, orange, 12, 66)
    m.ball((cx, 412, 72), 29, orange, 12, 8)
    m.part('body')
    m.bars(376, 118, 13, 16)
    m.ammo()
    m.tube(spline([(0, 86, 0, 26), (60, 70, 0, 28), (62, 36, 0, 28), (0, 30, 20, 28), (-56, 24, 0, 28), (-50, -8, 0, 28), (0, -14, 14, 28), (30, -40, 14, 30), (6, -76, 14, 38)], 13), lambda i, j: skin if i % 3 else '#a7dd6c', 8)
    for s in (-1, 1):
        m.eye((6 + s * 18, -86, 44), 14)
    m.tube([(6, -56, 48, 4), (6, -46, 70, 4)], '#e0435a', 4)


@launcher
def chicken_egg_blaster(m):
    """A hen on a nest over a glass of golden eggs, and a cup to lay in."""
    cx = m.muzzle[0]
    orange, orange_dk, blue, feather = '#ea7b3c', '#c75f2a', '#5f9bd0', '#f7f5ee'
    def frame(X, s):  # noqa: E306
        m.tube([(X(cx - 64), 112, -8, 11), (X(cx - 82), 290, 8, 11), (X(cx - 78), 430, 26, 13)], orange, 7)
        m.box((X(cx - 78), 432, 26), (40, 16, 46), orange_dk, 4)
        m.ball((X(cx - 92), 282, 8), (7, 14, 14), blue, 8, 5)
        m.ball((X(cx - 92), 408, 24), (8, 15, 15), blue, 8, 5)
        m.spring(X(cx - 46), 158, 204, 8, 3, 4, GOLD_DK, 10, 6, 4)
    m.both(frame)
    m.side_lathe(132, [(cx - 62, 0)] + [(cx - 60 + k * 6, 18 if k % 2 else 13) for k in range(21)] + [(cx + 62, 0)], orange_dk, 8, -10)
    m.box((cx, 384, 10), (150, 50, 44), blue, 6)
    m.lathe(cx, [(238, 0), (238, 62), (252, 68), (316, 68), (338, 62), (346, 0)], '#d9f0f6~wet', 18, 8, .82)
    for k, (x, y) in enumerate(((-38, 268), (-8, 262), (26, 268), (48, 284), (-50, 296), (-20, 294), (12, 296), (38, 312), (-36, 322), (-4, 324))):
        m.ball((cx + x, y, 63 - abs(x) * .4), (19, 16, 11), GOLD if k % 3 else '#f7d469~gold', 8, 5, k * 37 % 60 - 30)
    m.hoop((cx, 238, 10), 58, 52, 12, '#b9854a~wood', 18, 6, 72)
    m.hoop((cx, 226, 10), 60, 54, 8, '#d9ad69~wood', 14, 5, 66)
    for k in range(9):
        a = TAU * k / 9
        m.rod((cx + math.sin(a) * 50, 238, 10 + math.cos(a) * 48), (cx + math.sin(a + .5) * 72, 216 + k % 3 * 10, 10 + math.cos(a + .5) * 62), 3, '#c99550~wood', 4)
    m.moving('nod_hen', cx, 236, 14)
    m.lathe(cx, [(122, 0), (124, 13), (142, 19), (164, 26), (188, 44), (212, 50), (232, 42), (240, 0)], feather, 14, 18, .9)
    for s in (-1, 1):
        m.ball((cx + s * 40, 200, 22), (17, 30, 28), '#e2e0da', 8, 5, s * -14)
    for x, y in ((-14, 196), (14, 196), (0, 212), (-20, 216), (20, 216)):
        m.ball((cx + x, y, 58), (10, 12, 6), '#e2e0da', 6, 4)
    for y, z in ((118, 10), (112, 20), (120, 30)):
        m.ball((cx, y, z), (6, 11, 9), '#e0434f', 7, 4)
    m.moving('cock_seat', cx, 134, -10)
    m.tube([(cx, 134, -10, 15), (cx, 62, -10, 13)], orange, 8)
    m.cup((cx, 36, -8), 37, 40, CREAM, '#dcc9a0', 46, '#fffaf0', 18)
    m.part('body')
    m.handles(396, 8, 96, 11, blue, '#3f74ad', 20)
    m.bars(396, 128, 11, 20)
    m.ammo()
    m.lathe(0, [(-112, 0), (-104, 30), (-76, 60), (-30, 82), (20, 88), (58, 72), (82, 42), (90, 0)], lambda i, j: '#f7d469~gold' if i < 2 else GOLD, 13)
    m.eye((-22, -22, 80), 17)
    m.eye((22, -22, 80), 17)
    m.cone((0, 2, 80), (0, 8, 112), 13, ORANGE, 5)
    for y in (-116, -122, -112):
        m.ball(((y + 116) * 2, y, 0), 13, '#e0434f', 6, 4)


@launcher
def rocking_chair_flinger(m):
    """A rocking chair with a cushion for a sling and a ball of wool."""
    cx = m.muzzle[0]
    m.moving('cock_seat', cx, 262, -10)
    m.tube([(cx, 262, -10, 17), (cx, 150, -14, 14), (cx, 100, -12, 14)], WOOD, 8)
    m.disc_wheel((cx, 70, -10), 55, 16, WOOD, WOOD_LT)
    pad = [(-44, -34), (-20, -28), (0, -30), (20, -28), (44, -34), (39, 0), (45, 33), (20, 28), (0, 30), (-20, 28), (-45, 33), (-39, 0)]
    m.puff(pad, (cx, 70, 8), 17, PINK, '#f9a8c4')
    m.ball((cx, 70, 24), 6, PINK_DK, 7, 4)
    m.part('body')
    m.plate([(cx - 88, 150, -20), (cx - 40, 139, -20), (cx + 40, 139, -20), (cx + 88, 150, -20), (cx + 84, 188, -16), (cx - 84, 188, -16)], 18, WOOD, 5)
    for x in (-62, -40, 40, 62):
        m.tube([(cx + x, 180, -22, 6), (cx + x * .94, 252, -10, 8), (cx + x * .9, 338, 4, 6)], WOOD_LT if abs(x) > 50 else WOOD, 6)
    def side(X, s):  # noqa: E306
        m.ball((X(cx - 104), 135, -20), 12, WOOD_LT, 8, 5)
        m.tube([(X(cx - 102), 146, -20, 11), (X(cx - 97), 196, -16, 9), (X(cx - 96), 208, -14, 13), (X(cx - 92), 226, -12, 9), (X(cx - 80), 336, 6, 10)], WOOD, 8)
        m.box((X(cx - 84), 262, 30), (22, 12, 70), WOOD_LT, 4)
        m.tube([(X(cx - 72), 358, 30, 11), (X(cx - 92), 452, 40, 12)], WOOD, 7)
        m.tube(spline([(X(cx - 100), 440, -66, 10), (X(cx - 98), 460, -20, 11), (X(cx - 96), 466, 30, 11), (X(cx - 96), 452, 84, 11), (X(cx - 97), 436, 100, 10)], 7), WOOD_DK, 7)
    m.both(side)
    m.rod((cx - 84, 408, 34), (cx + 84, 408, 34), 7, WOOD_LT, 7)
    m.box((cx, 350, 24), (184, 20, 92), WOOD, 7)
    for y, r in ((332, 56), (320, 54), (308, 50)):
        m.hoop((cx, y, 26), r, r * .7, 7, ROPE, 16, 5, 78)
    m.moving('spinx', cx, 266, 24)
    m.side_lathe(266, [(cx - 42, 0), (cx - 42, 26), (cx - 34, 26), (cx - 34, 20), (cx + 26, 20), (cx + 26, 28), (cx + 36, 28), (cx + 36, 0)], lambda i, j: WOOD_LT if i in (0, 1, 5, 6) else ROPE, 10, 24)
    m.rod((cx + 34, 266, 24), (cx + 108, 266, 24), 5, STEEL)
    m.rod((cx + 108, 266, 24), (cx + 120, 304, 24), 5, STEEL)
    m.part('body')
    m.moving('wag', cx - 122, 268, 30)
    m.lathe(cx - 124, [(296, 0), (296, 34), (330, 36), (362, 30), (368, 0)], '#4fb295~fur', 12, 30, 1, .08)
    m.ball((cx - 124, 300, 30), 27, '#76d0b4~fur', 10, 7)
    for k in range(3):
        m.hoop((cx - 124, 300, 30), 27.5, 27.5, 2.4, '#3f9a80~fur', 12, 4, -30 + k * 36)
    for s in (-1, 1):
        m.rod((cx - 124 + s * 4, 300, 34), (cx - 136 + s * 14, 256, 40), 3, WOOD_LT, 5)
        m.ball((cx - 136 + s * 14, 254, 40), 5.5, GOLD, 6, 4)
    m.part('body')
    m.handles(384, cx - 150, cx - 84, 12, WOOD_LT, GOLD, 40)
    m.bars(384, 118, 12, 40)
    m.ammo()
    m.ball((0, 0, 0), 90, '#e8618f~fur', 11, 6)
    for k in range(4):
        m.hoop((0, 0, 0), 91, 91, 6, ('#f59cbb~fur', '#c94a78~fur')[k % 2], 10, 4, k * 45 - 60)
    for s in (-1, 1):
        m.rod((s * 60, 70, 60), (s * -70, -96, 50), 6, WOOD_LT, 5)
        m.ball((s * -72, -100, 50), 13, GOLD, 6, 4)


@launcher
def cactus_cannon(m):
    """A prickly barrel in a flower pot, pink petals at its mouth."""
    cx = m.muzzle[0]
    green, green_dk, pot, pot_dk = '#7cb944', '#4f8f30', '#d3703d', '#aa5228'
    rows = [(58, 0), (62, 34), (86, 54), (130, 64), (180, 64), (206, 56), (206, 0)]
    n = 18
    m.lathe(cx, rows, lambda i, j: green if j % 2 else '#94cb58', n, 0, 1, .1)
    for k in range(9):
        a = TAU * (k + .5) / 9
        for q, (y, r) in enumerate(((84, 53), (112, 61), (140, 65), (168, 65))):
            if math.cos(a) > -.35:
                m.cone((cx + math.sin(a) * r, y + k % 2 * 8, math.cos(a) * r), (cx + math.sin(a) * (r + 13), y + k % 2 * 8 - 3, math.cos(a) * (r + 13)), 3.6, CREAM, 4)
    m.lathe(cx, [(54, 0), (54, 26), (64, 28), (64, 0)], '#d6e89a', 12)
    for k in range(9):
        a = TAU * k / 9
        m.ball((cx + math.sin(a) * 40, 50 - max(0, -math.cos(a)) * 14, math.cos(a) * 34), (19, 27, 13), PINK if k % 2 else '#f59cbb', 8, 5, math.degrees(math.sin(a) * .95))
    m.disc_wheel((cx + 40, 134, 56), 32, 14, GOLD, '#bfe9c0~wet')
    m.ball((cx + 40, 142, 56), (21, 14, 4), '#7ccf4c~wet', 9, 4)
    m.studs([(cx + 40 + math.sin(TAU * k / 6) * 28, 134 - math.cos(TAU * k / 6) * 28, 58) for k in range(6)], 3.5, GOLD_DK)
    m.lathe(cx, [(198, 0), (198, 62), (204, 68), (222, 66), (228, 60), (300, 42), (312, 34), (314, 0)], lambda i, j: pot if i != 3 else pot_dk, 18, 6)
    def cart(X, s):  # noqa: E306
        m.wheel((X(cx - 92), 246, -12), 38, 24, BLUE_DK, STEEL)
        m.wheel((X(cx - 100), 326, 14), 40, 26, BLUE_DK, STEEL)
        m.tube([(X(cx - 66), 190, -2, 11), (X(cx - 72), 330, 16, 13)], pot, 7)
        m.tube(spline([(X(cx - 70), 306, 40, 8), (X(cx - 60), 316, 50, 8), (X(cx - 64), 366, 54, 8), (X(cx - 84), 376, 54, 8)], 7), CREAM, 7)
    m.both(cart)
    m.box((cx, 328, 14), (150, 24, 54), pot_dk, 5)
    m.handles(376, 18, 100, 11, CREAM, '#d9c79c', 54)
    m.moving('squash', cx, 366, 56)
    m.spring(cx, 306, 366, 14, 4, 5, STEEL_DK, 56, 7)
    m.moving('plunge', cx, 388, 58)
    m.ball((cx, 389, 58), 33, pot, 13, 8)
    m.part('body')
    m.bars(376, 118, 11, 54)
    m.ammo()
    m.ball((0, 6, 0), (80, 88, 80), lambda i, j: green if j % 2 else '#94cb58', 12, 7)
    for k in range(10):
        a, y = TAU * k / 10, (k % 3 - 1) * 40 + 6
        r = 80 * math.sqrt(1 - ((y - 6) / 88) ** 2)
        m.cone((math.sin(a) * r, y, math.cos(a) * r), (math.sin(a) * (r + 26), y, math.cos(a) * (r + 26)), 7, CREAM, 4)
    m.flower((10, -92, 0), 36, PINK, GOLD, 3)
    m.eye((-22, 0, 72), 16)
    m.eye((22, 0, 72), 16)


@launcher
def peacock_blaster(m):
    """A peacock whose gilded wings are the bow and whose tail opens behind."""
    cx = m.muzzle[0]
    blue, teal, teal_dk = '#2f62c4', '#1f9d94', '#157068'
    m.moving('swell_tail', cx, 322, 0)
    for ring, (n, r0, r1, w) in enumerate(((9, 40, 158, 30), (7, 30, 96, 22))):
        for k in range(n):
            a = (k - (n - 1) / 2) * (2.75 / (n - 1))
            sx, sy, z = math.sin(a), -math.cos(a), ring * 9 - 4
            at = lambda d: (cx + sx * d, 316 + sy * d * .88, z)  # noqa: E731
            m.leaf([at(r0), at((r0 + r1) / 2), at(r1)], w, teal if (k + ring) % 2 else '#2aa6a8')
            e = at(r1 - w * .7)
            m.ball((e[0], e[1], z + w * .22), (w * .5, w * .62, 4), GOLD, 6, 3, math.degrees(a))
            m.ball((e[0], e[1], z + w * .3), (w * .33, w * .42, 4), '#2338a0', 5, 3, math.degrees(a))
            m.ball((e[0], e[1] + 2, z + w * .38), (w * .16, w * .2, 3), '#5fd3dc', 5, 3)
    m.part('body')
    m.lathe(cx, [(108, 0), (110, 28), (150, 38), (190, 40), (236, 30), (240, 0)], teal, 12, 4, .85)
    m.plate([(cx - 30, 112, 38), (cx, 150, 42), (cx + 30, 112, 38), (cx + 24, 104, 36), (cx, 134, 40), (cx - 24, 104, 36)], 6, GOLD, 1.5)
    m.lathe(cx, [(292, 0), (296, 18), (326, 24), (356, 14), (370, 12), (398, 22), (424, 24), (446, 12), (450, 0)], lambda i, j: teal if i < 4 else GOLD, 12, 20)
    m.ball((cx, 428, 44), (10, 12, 6), '#3fc4cf~wet', 8, 4)
    m.ball((cx, 326, 42), (13, 18, 8), '#46c9bf', 8, 4)
    m.bow([(cx - 24, 128, 4, 19), (cx - 70, 118, 4, 17), (cx - 120, 144, 6, 13), (cx - 160, 180, 8, 8), (cx - 186, 190, 8, 5)], teal, .7, 9, True)
    def gilt(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 24), 128, 4)
        m.tube(spline([(X(cx - 30), 111, 10, 4), (X(cx - 72), 101, 10, 4), (X(cx - 126), 130, 11, 4), (X(cx - 178), 180, 12, 4)], 7), GOLD, 5)
        m.studs([(X(cx - 60), 122, 18), (X(cx - 92), 130, 17), (X(cx - 122), 148, 15)], 6, '#5fd3dc~wet')
    m.both(gilt)
    m.moving('nod', cx, 130, 6)
    m.tube(spline([(cx, 140, 8, 26), (cx - 2, 104, 8, 18), (cx, 72, 8, 14), (cx + 2, 48, 10, 17)], 7), blue, 10)
    m.ball((cx + 2, 44, 12), (19, 17, 18), blue, 10, 6)
    m.cone((cx + 16, 46, 16), (cx + 40, 58, 16), 7, GOLD, 6)
    m.eye((cx + 6, 40, 27), 6.5)
    for k in range(4):
        x = cx - 20 + k * 9
        m.rod((cx, 32, 10), (x, 12, 10), 1.8, blue, 4)
        m.ball((x, 9, 10), 5, teal, 6, 4)
    m.part('body')
    m.cradle(392, 28)
    m.tied(cx - 174, 205)
    m.ammo()
    for k in range(4):
        a = (k - 1.5) * .72
        m.leaf([(0, 60, -14), (math.sin(a) * 60, 40 - math.cos(a) * 70, -14), (math.sin(a) * 104, 30 - math.cos(a) * 128, -14)], 30, teal if k % 2 else '#2aa6a8')
        m.ball((math.sin(a) * 88, 32 - math.cos(a) * 108, 0), (15, 18, 6), GOLD, 5, 3)
        m.ball((math.sin(a) * 88, 32 - math.cos(a) * 108, 5), (9, 11, 6), '#2338a0', 4, 3)
    m.ball((0, 24, 10), (72, 76, 70), blue, 9, 5)
    m.eye((-26, 2, 72), 18)
    m.eye((26, 2, 72), 18)
    m.cone((0, 20, 76), (0, 32, 116), 14, GOLD, 5)


@launcher
def coconut_cannon(m):
    """A coconut between two palm trees, with a cocktail umbrella."""
    cx = m.muzzle[0]
    nut, bark, frond, frond_dk = '#8a5430~fur', '#cf9c5a~wood', '#4fae58', '#35863f'
    def palm(X, s):  # noqa: E306
        pts = spline([(X(cx - 111), 42, 0, 14), (X(cx - 110), 78, 0, 15), (X(cx - 96), 126, 0, 16), (X(cx - 66), 172, 0, 19), (X(cx - 24), 204, 0, 22)], 9)
        m.tube(pts, lambda i, j: bark if i % 2 else '#b98243~wood', 9)
        m.collar(X(cx - 111), 60, 80, 19, ROPE, 11)
        for k, (dx, dy, dz) in enumerate(((-62, 0, 0), (-66, 40, 8), (-34, 66, 14), (34, -8, -10), (-30, 34, 40))):
            x, y = X(cx - 111), 62
            m.leaf([(x, y, 6), (x + s * -dx * .5, y + dy * .3 - 12, 8 + dz * .5), (x + s * -dx, y + dy, 6 + dz)], 12, frond if k % 2 else frond_dk)
    m.both(palm)
    m.moving('swell_nut', cx, 200)
    m.ball((cx, 132, 6), (69, 72, 66), nut, 16, 10)
    for x, y in ((-14, 72), (14, 72), (0, 86)):
        m.ball((cx + x, y, 38 + (y - 72) * .6), (7, 6, 7), '#4a2a18', 7, 4)
    m.part('body')
    m.rod((cx - 30, 84, 26), (cx - 50, 24, 20), 3, WOOD_LT, 5)
    for k in range(8):
        a, b = TAU * k / 8, TAU * (k + 1) / 8
        p = lambda t, r: (cx - 50 + math.sin(t) * r - 6, 38 - (46 - r) * .7 + math.sin(t) * 12, 20 + math.cos(t) * r * .8)  # noqa: E731
        top = (cx - 56, 4, 20)
        m.raw([top, p(a, 46), p(b, 46), (cx - 54, 34, 20)], [(0, 1, 2), (3, 2, 1), (0, 3, 1), (0, 2, 3)], PINK if k % 2 else '#f9d65c')
    for k in range(9):
        a = TAU * k / 9 + .2
        m.leaf([(cx, 206, 0), (cx + math.sin(a) * 66, 210, math.cos(a) * 52), (cx + math.sin(a) * 124, 252 + k % 2 * 16, math.cos(a) * 88)], 20, frond if k % 2 else frond_dk, '#a7dd6c' if math.cos(a) > 0 else None)
    m.lathe(cx, [(214, 0)] + [(214 + k * 12, 30 - k * .7 if k % 2 else 22 - k * .5) for k in range(17)] + [(410, 28), (426, 24), (430, 0)], GOLD, 14)
    m.tied(cx - 111, 70)
    m.cradle(352, 27)
    m.ammo()
    m.ball((0, 0, 0), (90, 94, 90), nut, 12, 7)
    for x, y in ((-24, -30), (24, -30), (0, 6)):
        m.ball((x, y, 84), (13, 13, 8), '#3a2012', 7, 4)
    for k in range(5):
        a = TAU * k / 5
        m.leaf([(0, -88, 0), (math.sin(a) * 34, -118, math.cos(a) * 34), (math.sin(a) * 78, -100, math.cos(a) * 78)], 17, frond)


run()
