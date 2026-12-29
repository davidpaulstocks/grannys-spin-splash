"""Rungs 41 to 49: the parade."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def tiki_torrent(m):
    """A laughing tiki mask between two bamboo arms."""
    cx = m.muzzle[0]
    wood, dark, teal, cane = '#b8743c~wood', '#5e3420', '#4fb59a', '#c98f52~wood'
    def arm(X, s):  # noqa: E306
        pts = [(cx - 112, 14, 0, 17), (cx - 104, 60, 0, 18), (cx - 82, 110, 0, 19), (cx - 44, 152, 0, 21)]
        m.tube(spline([(X(p[0]), *p[1:]) for p in pts], 7), cane, 9)
        for x, y, c in ((-111, 24, ROPE), (-107, 54, teal), (-93, 92, dark), (-76, 120, teal)):
            m.hoop((X(cx + x), y, 0), 20, 20, 5, c, 10, 4, 78)
        m.leaf([(X(cx - 44), 236, -8), (X(cx - 84), 208, 0), (X(cx - 110), 164, 2)], 17, GREEN, GREEN_LT)
        m.leaf([(X(cx - 44), 246, -8), (X(cx - 92), 238, 0), (X(cx - 130), 210, 2)], 14, GREEN_DK)
        m.leaf([(X(cx - 40), 260, -8), (X(cx - 66), 282, 6), (X(cx - 76), 306, 6)], 14, GREEN)
        m.flower((X(cx - 62), 246, 26), 30, PINK if s < 0 else '#f59a3c', GOLD)
    m.both(arm)
    m.lathe(cx, [(132, 0), (134, 40), (150, 52), (200, 52), (260, 48), (296, 36), (300, 0)], wood, 16, 0, .74)
    for k in range(7):
        m.plate([(cx - 54 + k * 18 - 8, 142, 22), (cx - 54 + k * 18, 116 + abs(k - 3) * 4, 20), (cx - 54 + k * 18 + 8, 142, 22), (cx - 54 + k * 18 + 7, 172, 24), (cx - 54 + k * 18 - 7, 172, 24)],
                12, wood if k % 2 else cane, 2)
    m.tube([(cx - 48, 176, 28, 6), (cx, 184, 42, 7), (cx + 48, 176, 28, 6)], teal, 6)
    m.ball((cx, 178, 46), (9, 13, 6), '#e2434f', 7, 4)
    for s in (-1, 1):
        m.tube([(cx + s * 8, 204, 40, 6), (cx + s * 28, 192, 38, 8), (cx + s * 48, 204, 26, 5)], cane, 6)
        m.ball((cx + s * 27, 210, 36), (15, 8, 7), '#2b1c1c', 8, 4, s * 12)
        m.ball((cx + s * 27, 211, 41), (5, 5, 4), '#ffd45c', 6, 3)
        m.tube([(cx + s * 36, 226, 32, 6), (cx + s * 44, 246, 26, 6)], cane, 5)
    m.ball((cx, 224, 44), (15, 22, 15), cane, 8, 5)
    m.moving('swell_jaw', cx, 244, 30)
    m.ball((cx, 268, 34), (34, 22, 12), '#3a1c1c', 12, 5)
    m.hoop((cx, 268, 38), 34, 22, 6, cane, 16, 5)
    for k in range(5):
        for y in (256, 281):
            m.box((cx - 20 + k * 10, y, 42), (9, 11, 8), CREAM, 0)
    m.part('body')
    m.lathe(cx, [(292, 0), (292, 27), (400, 25), (404, 31), (412, 26), (418, 31), (428, 27), (434, 31), (442, 26), (446, 0)], wood, 14)
    m.eyelet((cx, 304, 28), 13, teal, '#e2434f')
    for y in (330, 384):
        m.hoop((cx, y, 0), 27, 27, 5, teal, 10, 4, 84)
    m.swirl((cx, 356, 27), 15, cane, 3, 1.6, 10)
    m.tied(cx - 111, 28)
    m.cradle(362, 27)
    m.ammo()
    m.lathe(0, [(-94, 0), (-88, 52), (-60, 78), (10, 82), (62, 68), (92, 44), (94, 0)], lambda i, j: wood if i != 1 else teal, 12)
    for s in (-1, 1):
        m.ball((s * 28, -18, 74), (18, 10, 8), INK, 7, 3, s * 14)
        m.ball((s * 28, -17, 81), 6, '#ffd45c', 5, 3)
        m.tube([(s * 6, -36, 78, 7), (s * 48, -40, 66, 7)], cane, 5)
    m.box((0, 40, 70), (62, 30, 20), CREAM, 4)
    m.strip((-30, 40, 80), (30, 40, 80), 4, INK)
    m.ball((0, 6, 80), (13, 17, 13), cane, 6, 4)


@launcher
def lasso_looper(m):
    """A cowboy's fork with a spring, a lucky horseshoe and a lasso going round above."""
    cx = m.muzzle[0]
    wood = '#a4602f~wood'
    m.fork([(cx - 114, 54, 0, 16), (cx - 114, 100, 0, 17), (cx - 98, 142, 0, 19), (cx - 60, 172, 0, 22), (cx - 24, 192, 0, 24)], wood, tip=(cx - 114, 46, (17, 11, 17), WOOD_LT))
    def ties(X, s):  # noqa: E306
        for k in range(4):
            m.hoop((X(cx - 114), 62 + k * 7, 0), 19, 19, 4.5, ROPE, 10, 4, 80)
    m.both(ties)
    m.plate([(cx - 46, 156, 20), (cx + 46, 156, 20), (cx + 54, 176, 22), (cx + 46, 246, 24), (cx, 268, 24), (cx - 46, 246, 24), (cx - 54, 176, 22)], 40, GOLD, 6)
    m.plate([(cx - 36, 170, 23), (cx + 36, 170, 23), (cx + 42, 184, 24), (cx + 35, 238, 27), (cx - 35, 238, 27), (cx - 42, 184, 24)], 10, wood, 4)
    m.studs([(cx + s * x, y, 26) for s in (-1, 1) for x, y in ((40, 162), (46, 206), (38, 250))], 5, GOLD_DK)
    for k in range(4):
        m.hoop((cx, 268 + k * 9, 0), 37 - k * 2, 32 - k * 2, 6, ROPE, 14, 5, 80)
    m.lathe(cx, [(290, 0), (290, 26), (420, 28), (438, 24), (448, 12), (450, 0)], wood, 14)
    m.lathe(cx, [(424, 0), (424, 30), (436, 30), (450, 18), (454, 0)], GOLD, 14)
    m.tube([(cx + math.sin(a) * 17, 380 - math.cos(a) * 21, 28, 5.5) for a in (-2.6, -2, -1.3, -.6, 0, .6, 1.3, 2, 2.6)][::1], SILVER, 6)
    m.moving('squash', cx, 158)
    m.spring(cx, 88, 158, 17, 4, 5, SILVER_DK, 0, 7)
    m.moving('ride', cx, 158)
    m.collar(cx, 76, 92, 28, GOLD, 14)
    m.lathe(cx, [(58, 0), (58, 5), (80, 7), (80, 0)], GOLD_DK, 8)
    m.moving('spiny_loop', cx, 40)
    m.tube([(cx + math.cos(TAU * k / 18) * 84, 36, math.sin(TAU * k / 18) * 84, 6) for k in range(18)], ROPE, 6, loop=True)
    m.ball((cx + 84, 36, 0), 11, '#cf9f58', 8, 5)
    m.tube(spline([(cx + 84, 36, 0, 5), (cx + 60, 56, 10, 5), (cx + 20, 62, 6, 5), (cx, 58, 0, 5)], 6), ROPE, 5)
    m.moving('wag', cx + 108, 122, 18)
    for k in range(3):
        m.hoop((cx + 108 + k * 4, 164 + k * 4, 18 + k * 6), 28 - k * 3, 46 - k * 4, 5, ROPE, 14, 5)
    m.tube([(cx + 120, 196, 28, 5), (cx + 126, 244, 26, 5), (cx + 127, 262, 24, 8)], ROPE, 5)
    m.part('body')
    m.tied(cx - 114, 74)
    m.cradle(346, 27)
    m.ammo()
    m.lathe(0, [(-34, 0), (-34, 42), (0, 46), (34, 52), (38, 0)], '#c98a4c~leather', 11)
    m.lathe(0, [(-92, 0), (-86, 26), (-70, 40), (-34, 46), (-34, 0)], '#a4602f~leather', 11)
    m.tube([(math.cos(TAU * k / 14) * 88, -26 - math.cos(TAU * k / 7) * 12, math.sin(TAU * k / 14) * 72, 14) for k in range(14)], '#a4602f~leather', 5, loop=True)
    m.ball((0, 26, 0), (58, 52, 54), '#f3c9a0', 10, 6)
    m.eye((-20, 16, 48), 14)
    m.eye((20, 16, 48), 14)
    m.tube([(-34, 42, 50, 8), (0, 34, 60, 11), (34, 42, 50, 8)], '#7a4a2a~fur', 5)


@launcher
def ghost_gusher(m):
    """A friendly ghost rising out of a bucket, arms up."""
    cx = m.muzzle[0]
    sheet, sheet_dk, pail = '#e6edfb~wet', '#bcd0f2~wet', '#8fc0e2~wet'
    m.moving('swell_ghost', cx, 236)
    m.lathe(cx, [(2, 0), (6, 22), (24, 40), (54, 46), (110, 47), (170, 52), (226, 56), (240, 50), (240, 0)], lambda i, j: sheet if j % 3 else '#f6f9ff~wet', 18, 0, .9)
    def arm(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 32), 124, 0, 32), (X(cx - 74), 106, 4, 27), (X(cx - 104), 78, 4, 20), (X(cx - 114), 44, 4, 14), (X(cx - 108), 28, 4, 10)], 8), sheet, 9)
        m.tube(spline([(X(cx - 94), 100, 0, 16), (X(cx - 112), 132, 0, 13), (X(cx - 122), 166, 0, 4)], 5), sheet_dk, 7, .5)
        m.tube(spline([(X(cx - 62), 126, 0, 20), (X(cx - 74), 160, 0, 15), (X(cx - 76), 192, 0, 4)], 5), sheet_dk, 7, .5)
    m.both(arm)
    for s in (-1, 1):
        m.ball((cx + s * 17, 48, 38), (9, 13, 7), INK, 8, 5)
        m.ball((cx + s * 17 - 3, 43, 44), 3, WHITE, 5, 3)
        m.ball((cx + s * 31, 64, 34), (8, 5, 4), '#f7b6cf', 6, 3)
    m.tube([(cx - 14, 70, 41, 3), (cx - 8, 80, 42, 6), (cx + 8, 80, 42, 6), (cx + 14, 70, 41, 3)], INK, 6)
    m.part('body')
    m.lathe(cx, [(224, 0), (224, 64), (232, 70), (242, 68), (300, 58), (330, 50), (338, 0)], lambda i, j: '#b9dcf2~wet' if i < 3 else pail, 18)
    m.hoop((cx, 234, 0), 70, 70, 5, '#5f97c8', 18, 5, 86)
    for x, y, r in ((-24, 270, 6), (12, 290, 5), (30, 262, 4), (-6, 312, 4)):
        m.ball((cx + x, y, 62 - y * .02), r, WHITE, 5, 3)
    m.moving('wag', cx, 330)
    m.tube(spline([(cx - 6, 322, 0, 44), (cx - 14, 366, 6, 31), (cx + 4, 404, 10, 22), (cx - 4, 436, 12, 13), (cx + 8, 462, 14, 3)], 9), sheet, 10)
    m.part('body')
    m.tied(cx - 114, 44)
    m.cradle(296, 62)
    m.ammo()
    m.lathe(0, [(-98, 0), (-88, 44), (-54, 78), (-6, 88), (50, 86), (76, 80), (56, 0)], lambda i, j: sheet if i < 5 else sheet_dk, 12)
    for k in range(6):
        a = TAU * k / 6
        m.ball((math.sin(a) * 60, 76, math.cos(a) * 60), (30, 24, 26), sheet, 6, 4)
    for s in (-1, 1):
        m.ball((s * 28, -22, 76), (14, 20, 9), INK, 7, 4)
        m.ball((s * 28 - 5, -30, 84), 5, WHITE, 5, 3)
    m.ball((0, 20, 86), (13, 17, 7), INK, 7, 4)


@launcher
def pumpkin_pumper(m):
    """A grinning pumpkin held up by a twisted vine, wound by a crank."""
    cx = m.muzzle[0]
    skin, skin_dk, bark, lit = '#f08a2c', '#cf6418', '#8f5f38~wood', '#ffd95a'
    m.moving('swell_pumpkin', cx, 134)
    for k in range(9):
        a = TAU * k / 9
        m.ball((cx + math.sin(a) * 34, 84, math.cos(a) * 30), (28, 48, 26), skin if k % 2 else '#e47c22', 7, 6)
    m.ball((cx, 84, 0), (44, 47, 40), skin_dk, 8, 5)
    m.tube(spline([(cx, 40, 0, 11), (cx - 3, 20, 2, 9), (cx + 6, 4, 4, 9)], 4), GREEN_DK, 7)
    for s in (-1, 1):
        m.plate([(cx + s * 22 - 11, 80, 56), (cx + s * 22 + 4 * s, 56, 54), (cx + s * 22 + 11, 78, 56)], 8, lit, 1)
        m.tube([(cx + s * 13, 62, 58, 3), (cx + s * 32, 52, 50, 3)], '#8a3f12', 4)
    m.plate([(cx - 5, 88, 60), (cx, 78, 60), (cx + 5, 88, 60)], 7, lit, 1)
    m.plate([(cx - 42, 92, 48), (cx - 24, 100, 57), (cx - 16, 96, 59), (cx - 8, 102, 60), (cx + 8, 102, 60), (cx + 14, 96, 59), (cx + 24, 100, 57), (cx + 42, 92, 48),
             (cx + 28, 112, 55), (cx + 12, 118, 58), (cx + 6, 112, 59), (cx - 6, 112, 59), (cx - 12, 118, 58), (cx - 28, 112, 55)], 8, lit, 1)
    m.part('body')
    for s in (-1, 1):
        m.tube(spline([(cx, 174, 0, 17), (cx + s * 30, 146, 6, 12), (cx + s * 50, 126, 14, 8), (cx + s * 66, 96, 8, 5)], 6), bark, 7)
        m.leaf([(cx + s * 62, 100, 12), (cx + s * 80, 92, 18), (cx + s * 106, 100, 14)], 18, GREEN, GREEN_LT)
        m.leaf([(cx + s * 54, 130, 16), (cx + s * 74, 144, 22), (cx + s * 92, 158, 18)], 17, GREEN_DK)
    for k in range(3):
        a0 = TAU * k / 3
        m.tube([(cx + math.sin(a0 + i * .62) * (13 - i * .5), 158 + i * 28, math.cos(a0 + i * .62) * (13 - i * .5), 17 - i * .8) for i in range(11)], bark if k else '#a8703f~wood', 6)
    m.twine(cx, 170, 420, 31, 4.5, 3, GREEN, 8, 5, 0, 22)
    for x, y, dx, dy in ((28, 178, 26, -10), (-30, 250, -24, 16), (26, 330, 24, 16), (-24, 380, -24, -10), (22, 420, 24, 12)):
        m.leaf([(cx + x, y, 16), (cx + x + dx * .5, y + dy * .5, 22), (cx + x + dx, y + dy, 18)], 11, GREEN if dx > 0 else GREEN_DK)
    m.side_lathe(234, [(cx + 18, 0), (cx + 18, 26), (cx + 26, 26), (cx + 26, 17), (cx + 54, 17), (cx + 54, 24), (cx + 62, 24), (cx + 62, 0)], lambda i, j: GOLD if i in (0, 1, 5, 6) else ROPE, 11, 8)
    m.moving('spinx', cx + 72, 234, 8)
    m.rod((cx + 58, 234, 8), (cx + 78, 234, 8), 6, STEEL_DK, 6)
    m.rod((cx + 78, 206, 8), (cx + 78, 264, 8), 6, GOLD, 6)
    for y in (206, 264):
        m.rod((cx + 78, y, 8), (cx + 104, y, 8), 7, WOOD_LT, 7)
    m.part('body')
    m.cradle(350, 28)
    m.ammo()
    for k in range(6):
        a = TAU * k / 6
        m.ball((math.sin(a) * 46, 8, math.cos(a) * 46), (46, 76, 44), skin if k % 2 else '#e47c22', 6, 5)
    m.tube([(0, -58, 0, 15), (4, -84, 0, 12), (16, -100, 0, 11)], GREEN_DK, 5)
    for s in (-1, 1):
        m.plate([(s * 28 - 15, 2, 90), (s * 26, -30, 86), (s * 28 + 15, 0, 90)], 10, lit, 1)
    m.plate([(-44, 22, 84), (-16, 32, 94), (0, 26, 95), (16, 32, 94), (44, 22, 84), (26, 52, 90), (-26, 52, 90)], 10, lit, 1)


@launcher
def anchor_launcher(m):
    """A gold anchor on a midnight-blue ship's crossbow with a porthole."""
    cx = m.muzzle[0]
    navy, navy_dk = '#34508f', '#24386a'
    m.moving('swell_anchor', cx, 90)
    m.tube([(cx, 86, 2, 8), (cx, 40, 2, 9), (cx, 12, 2, 8)], GOLD, 8)
    m.tube(spline([(cx - 72, 74, 2, 4), (cx - 58, 46, 2, 8), (cx - 28, 20, 2, 10), (cx, 10, 2, 12), (cx + 28, 20, 2, 10), (cx + 58, 46, 2, 8), (cx + 72, 74, 2, 4)], 14), GOLD, 7)
    for s in (-1, 1):
        m.plate([(cx + s * 52, 58, 8), (cx + s * 80, 48, 8), (cx + s * 76, 86, 8)], 11, GOLD, 2)
    m.box((cx, 20, 14), (15, 15, 8), '#8fd3f0~wet', 2, (0, 0, 45))
    m.part('body')
    m.bow([(cx - 26, 108, 0, 15), (cx - 66, 100, 0, 13), (cx - 104, 118, 0, 11), (cx - 128, 138, 0, 8)], navy, None, 8, True)
    def curl(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 26), 108)
        m.ball((X(cx - 130), 132, 0), 13, navy_dk, 8, 5)
        m.hoop((X(cx - 52), 102, 0), 17, 17, 4, GOLD, 10, 4, 0)
    m.both(curl)
    m.part('body')
    m.collar(cx, 78, 94, 27, GOLD, 14)
    body = m.lathe(cx, [(88, 0), (88, 36), (130, 42), (160, 50), (220, 56), (280, 54), (320, 44), (344, 36), (344, 0)], navy, 18, 0, .82)
    for k in range(5):
        m.hoop((cx, 100 + k * 11, 0), 42 + k * 1.2, 36 + k, 6.5, ROPE, 16, 5, 78)
    m.hoop((cx, 224, 40), 45, 56, 7, GOLD, 18, 6)
    m.ball((cx, 224, 36), (43, 54, 9), '#22345f~wet', 14, 5)
    m.ball((cx + 12, 206, 45), (9, 20, 3), '#7fa6df', 6, 4, 24)
    m.studs([(cx + math.sin(TAU * k / 6) * 47, 224 - math.cos(TAU * k / 6) * 58, 46) for k in range(6)], 5, GOLD_DK)
    m.star(body.front(cx - 20, 316, 2), 14, 5, '#fbe3a0', 4, .3)
    m.tube(spline([(*body.front(cx + 34, 290, 1), 4), (*body.front(cx + 14, 304, 1), 6), (*body.front(cx + 26, 326, 1), 5), (*body.front(cx + 8, 330, 1), 3)], 7), '#6fc6e2~wet', 5)
    m.collar(cx, 346, 374, 40, GOLD, 16)
    m.lathe(cx, [(370, 0), (370, 30), (430, 27), (438, 32), (452, 28), (456, 0)], navy_dk, 14)
    m.twine(cx, 384, 424, 31, 5, 3, ROPE, 9, 5)
    m.tied(cx - 129, 139)
    m.cradle(330, 46)
    m.ammo()
    m.lathe(0, [(-96, 0), (-90, 40), (-54, 78), (0, 92), (54, 78), (90, 40), (96, 0)], lambda i, j: GOLD if i in (0, 5) else navy, 13)
    m.tube([(math.sin(TAU * k / 12) * 92, 0, math.cos(TAU * k / 12) * 92, 10) for k in range(12)], ROPE, 5, loop=True)
    m.eye((-26, -30, 74), 17)
    m.eye((26, -30, 74), 17)
    m.tube([(0, 22, 90, 5), (0, 62, 78, 5)], GOLD, 5)
    m.tube([(-22, 44, 80, 5), (0, 64, 80, 5), (22, 44, 80, 5)], GOLD, 5)


@launcher
def crown_jewel(m):
    """A great jewelled crown on a sceptre."""
    cx = m.muzzle[0]
    ruby, sapph, pearl = '#e2437c~wet', '#4f9fe0~wet', '#fdf6ea'
    m.moving('swell_crown', cx, 166)
    n = 14
    def ring(y, r, d=.55):  # noqa: E306
        return [(cx + math.sin(TAU * j / n) * r, y, math.cos(TAU * j / n) * r * d) for j in range(n)]
    m.rings([ring(168, 74), ring(166, 86), ring(136, 92), ring(130, 89), ring(96, 97), ring(96, 88), ring(130, 80), ring(166, 74)], lambda i, j: GOLD_DK if i in (1, 5, 6) else GOLD)
    for k in range(9):
        a = TAU * (k - 4) / 9
        if math.cos(a) < -.6:
            continue
        x, z = math.sin(a) * 97, math.cos(a) * 53
        tall = 26 if k == 4 else 46 if k % 2 else 58
        m.cone((cx + x * .96, 106, z * .96), (cx + x * 1.12, 96 - tall, z), 21, GOLD, 5)
        m.ball((cx + x * 1.13, 92 - tall, z), 8, ruby if k % 2 == 0 else pearl, 7, 5)
    m.tube([(cx, 104, 48, 25), (cx, 66, 52, 17), (cx, 34, 52, 8), (cx, 22, 52, 4)], GOLD, 7, .5)
    m.ball((cx, 14, 52), (9, 13, 8), ruby, 6, 4)
    m.eyelet((cx, 84, 63), 15, GOLD_DK, ruby)
    for x, z, c in ((0, 54, ruby), (-46, 47, sapph), (46, 47, sapph), (-76, 32, ruby), (76, 32, ruby)):
        m.eyelet((cx + x, 150, z), 11, GOLD_DK, c)
    for x, z in ((-24, 53), (24, 53), (-62, 41), (62, 41)):
        m.ball((cx + x, 150, z), 6, pearl, 6, 4)
    for x, z, c in ((-54, 52, ruby), (54, 52, sapph)):
        m.eyelet((cx + x, 112, z), 13, GOLD_DK, c)
    m.part('body')
    for s in (-1, 1):
        m.tube(spline([(cx + s * 72, 166, 0, 13), (cx + s * 66, 196, 4, 13), (cx + s * 40, 224, 6, 15), (cx + s * 6, 244, 6, 20)], 7), GOLD, 8)
    m.lathe(cx, [(214, 0), (218, 28), (250, 26), (300, 19), (360, 17), (374, 27), (400, 29), (414, 20), (420, 9), (434, 9), (440, 0)], GOLD, 14, 0, .8)
    for y, r, c in ((226, 13, ruby), (258, 11, sapph), (284, 7, pearl), (384, 12, sapph), (404, 9, ruby)):
        m.eyelet((cx, y, (26 if y < 240 else 21 if y < 300 else 24)), r, GOLD_DK, c)
    m.tied(cx - 104, 66)
    m.cradle(332, 19)
    m.ammo()
    pts = [[(0, -96, 0)], *[[(math.sin(TAU * (j + o) / 8) * r, y, math.cos(TAU * (j + o) / 8) * r) for j in range(8)] for y, r, o in ((-60, 52, 0), (-20, 88, .5), (0, 88, .5))], [(0, 96, 0)]]
    m.rings(pts, lambda i, j: ('#f27aa6~wet', '#e2437c~wet', '#c42e66~wet', '#f5a0c0~wet')[(i * 3 + j) % 4])
    m.tube([(math.sin(TAU * k / 12) * 90, -8, math.cos(TAU * k / 12) * 90, 8) for k in range(12)], GOLD, 5, loop=True)
    m.eye((-26, -30, 68), 17)
    m.eye((26, -30, 68), 17)


@launcher
def steam_train_soaker(m):
    """A steam engine's boiler with a crossbow on its chimney."""
    cx = m.muzzle[0]
    blue, blue_dk, red = '#3f6fa8', '#2c4f80', '#d8504a'
    body = m.lathe(cx, [(56, 0), (56, 36), (120, 39), (250, 44), (290, 46), (296, 0)], blue, 18)
    for y in (76, 118, 160, 204, 250):
        m.collar(cx, y - 4, y + 4, 40 + y * .026, GOLD, 14)
    for y, r in ((112, 11), (162, 13), (222, 14)):
        x, _, z = body.front(cx, y)
        m.ball((x, y + 6, z + 2), (r + 6, r, 12), GOLD, 9, 5)
        m.ball((x, y - 6, z + 10), (r * .7, r, 9), GOLD_DK, 8, 4)
        m.ball((x, y - r - 6, z + 11), 5, GOLD, 6, 3)
    m.disc_wheel((cx, 296, 26), 46, 30, blue_dk, GOLD)
    m.hoop((cx, 296, 28), 45, 45, 6, GOLD, 14, 4)
    m.studs([(cx + math.sin(TAU * k / 8) * 36, 296 - math.cos(TAU * k / 8) * 36, 28) for k in range(8)], 4)
    m.eyelet((cx, 300, 30), 20, GOLD, GOLD_DK, 14)
    def side(X, s):  # noqa: E306
        m.tube([(X(cx - 48), 128, 4, 8), (X(cx - 52), 268, 8, 8)], GOLD_DK, 7)
        for y in (134, 176):
            m.tube([(X(cx - 44), y - 18, 18, 8), (X(cx - 45), y + 10, 19, 8)], red, 7)
    m.both(side)
    m.moving('spinz_a', cx + 64, 160, 0)
    m.disc_wheel((cx + 62, 160, 4), 20, 8, GOLD, GOLD_DK, 7)
    m.moving('spinz_b', cx + 70, 248, 6)
    m.disc_wheel((cx + 68, 246, 8), 28, 9, GOLD_DK, GOLD, 9)
    m.moving('swell_steam', cx, 52)
    m.lathe(cx, [(42, 0), (42, 13), (44, 17), (54, 17), (58, 12), (96, 13), (96, 0)], lambda i, j: GOLD if i < 4 else '#3a4058', 12, 40)
    for x, y, z, r in ((8, 28, 40, 12), (26, 14, 36, 16), (46, 18, 30, 14), (34, 4, 34, 11), (62, 10, 26, 9)):
        m.ball((cx + x, y, z), r, WHITE, 8, 5)
    m.bow([(cx - 30, 72, 0, 16), (cx - 78, 76, 0, 14), (cx - 130, 100, 0, 12), (cx - 184, 122, 0, 10)], LEATHER, None, 8, True)
    def clamps(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 30), 72)
        for x, y, r in ((80, 76, 18), (182, 122, 14)):
            m.box((X(cx - x), y, 0), (15, r * 2, r * 1.8), GOLD, 3, (0, 0, s * 16))
    m.both(clamps)
    m.part('body')
    m.plate([(cx - 26, 336, 18), (cx + 26, 336, 18), (cx + 20, 424, 24), (cx, 446, 26), (cx - 20, 424, 24)], 30, blue_dk, 4)
    m.plate([(cx - 14, 344, 21), (cx + 14, 344, 21), (cx + 10, 418, 27), (cx, 430, 28), (cx - 10, 418, 27)], 8, red, 2)
    m.tied(cx - 182, 130)
    m.cradle(352, 34)
    m.ammo()
    m.lathe(0, [(-70, 0), (-70, 44), (60, 46), (66, 0)], blue, 11)
    m.lathe(0, [(-112, 0), (-112, 26), (-100, 26), (-92, 14), (-60, 16), (-60, 0)], lambda i, j: GOLD if i < 3 else '#3a4058', 7, 14)
    for y in (-40, 40):
        m.collar(0, y - 6, y + 6, 50, GOLD, 9)
    for s in (-1, 1):
        for y in (-30, 34):
            m.ball((s * 56, y, 16), (14, 27, 27), red, 7, 4)
    m.eye((-19, -8, 44), 16)
    m.eye((19, -8, 44), 16)
    m.ball((0, 22, 48), (20, 6, 6), GOLD, 6, 3)


@launcher
def hot_rod_hose(m):
    """A flame-painted hot rod, tail toward you, exhausts spitting fire."""
    cx = m.muzzle[0]
    paint, paint_dk, flame, dark, chrome = '#ee5a2a', '#c23f1e', '#f8c33a', '#343a54', SILVER
    m.plate([(cx - 58, 56, -18), (cx + 58, 56, -18), (cx + 74, 120, -6), (cx + 82, 236, 12), (cx + 86, 308, 24), (cx - 86, 308, 24), (cx - 82, 236, 12), (cx - 74, 120, -6)], 54, paint, 9)
    m.plate([(cx - 52, 112, 2), (cx + 52, 112, 2), (cx + 66, 226, 34), (cx - 66, 226, 34)], 32, paint, 8)
    m.plate([(cx - 44, 104, 0), (cx + 44, 104, 0), (cx + 50, 122, 8), (cx - 50, 122, 8)], 8, '#a9d6ee~wet', 2)
    m.plate([(cx - 44, 184, 27), (cx + 44, 184, 27), (cx + 55, 220, 37), (cx - 55, 220, 37)], 8, '#a9d6ee~wet', 2)
    m.ball((cx - 20, 202, 34), (4, 13, 3), WHITE, 6, 3, 30)
    for s in (-1, 1):
        for x, y0, y1 in ((20, 110, 62), (38, 118, 74), (54, 128, 88)):
            m.leaf([(cx + s * x, 58, -14), (cx + s * x, (y0 + 58) / 2, -8), (cx + s * (x + 4), y0, -2)], 9, flame)
        m.wheel((cx + s * 92, 262, -8), 50, 28, RUBBER, chrome)
        m.wheel((cx + s * 80, 112, -30), 34, 22, RUBBER, chrome)
        m.tube(spline([(cx + s * 68, 134, 6, 9), (cx + s * 86, 128, 10, 9), (cx + s * 92, 160, 12, 9), (cx + s * 92, 192, 18, 10)], 6), chrome, 8)
        m.box((cx + s * 50, 296, 28), (42, 12, 8), '#e2434f~wet', 3)
    m.box((cx, 296, 24), (164, 24, 10), dark, 4)
    m.box((cx, 316, 24), (176, 14, 18), chrome, 5)
    m.box((cx, 318, 34), (32, 18, 6), CREAM, 2)
    m.moving('swell_flames', cx, 78, -20)
    for s in (-1, 1):
        for dx, h, c in ((0, 0, '#f0562a'), (12, 16, flame), (-12, 18, flame)):
            m.leaf([(cx + s * 52 + dx, 72, -26), (cx + s * 52 + dx * 1.4, 44 + h * .5, -22), (cx + s * 50 + dx, 2 + h, -18)], 13, c)
    m.moving('plunge', cx, 86, 0)
    m.box((cx, 88, 8), (58, 34, 28), dark, 4)
    for s in (-1, 1):
        for k in range(3):
            m.rod((cx + s * 28, 78 + k * 10, 14), (cx + s * 44, 84 + k * 10, 4), 5, chrome, 6)
    m.lathe(cx, [(38, 0), (38, 23), (46, 24), (86, 15), (88, 0)], chrome, 12, 14)
    m.lathe(cx, [(36.5, 0), (36.6, 17), (40, 0)], dark, 10, 14)
    m.part('body')
    for s in (-1, 1):
        m.tube(spline([(cx + s * 78, 112, 0, 6), (cx + s * 92, 124, 4, 6), (cx + s * 102, 106, 4, 6), (cx + s * 96, 86, 4, 6), (cx + s * 84, 92, 4, 5)], 7), GOLD, 6)
    m.collar(cx, 326, 346, 22, chrome, 12)
    m.lathe(cx, [(340, 0), (340, 24), (430, 25), (438, 20), (440, 0)], RUBBER, 14, 0, 1, .09)
    m.tied(cx - 100, 96)
    m.cradle(382, 24)
    m.ammo()
    m.plate([(-34, -92, 20), (34, -92, 20), (46, 84, 26), (-46, 84, 26)], 44, paint, 8)
    m.box((0, 6, 32), (62, 76, 30), paint, 8)
    m.box((0, -24, 44), (50, 16, 14), '#a9d6ee~wet', 0)
    m.box((0, 40, 44), (50, 14, 14), '#a9d6ee~wet', 0)
    for s in (-1, 1):
        m.ball((s * 50, -56, 0), (11, 27, 27), RUBBER, 8, 5)
        m.ball((s * 59, -56, 0), (5, 12, 12), chrome, 6, 3)
        m.ball((s * 56, 54, 0), (12, 31, 31), RUBBER, 8, 5)
        m.ball((s * 66, 54, 0), (5, 14, 14), chrome, 6, 3)
        m.leaf([(s * 16, -88, 24), (s * 18, -66, 26), (s * 20, -44, 26)], 9, flame)


@launcher
def traffic_light_blaster(m):
    """A traffic light with wrought-iron arms and gold lilies."""
    cx = m.muzzle[0]
    iron, iron_dk = '#56688c', '#3d4c6d'
    m.fork([(cx - 96, 44, 0, 15), (cx - 96, 90, 0, 17), (cx - 82, 130, 0, 18), (cx - 44, 156, 0, 20), (cx - 24, 176, 0, 22)], iron, bands=[(cx - 96, 63, 24, 21)])
    def lily(X, s):  # noqa: E306
        x = X(cx - 96)
        m.collar(x, 34, 44, 13, GOLD, 10)
        m.leaf([(x, 36, 0), (x, 18, 0), (x, 0, 0)], 8, GOLD)
        for d in (-1, 1):
            m.tube([(x, 34, 0, 4), (x + d * 9, 20, 0, 4), (x + d * 16, 12, 0, 3), (x + d * 17, 20, 0, 3)], GOLD, 5)
        m.tube(spline([(X(cx - 92), 88, 17, 3), (X(cx - 78), 100, 19, 3), (X(cx - 82), 116, 18, 3), (X(cx - 62), 122, 20, 3), (X(cx - 56), 140, 20, 3)], 8), GOLD, 4)
    m.both(lily)
    m.box((cx, 218, 4), (80, 176, 60), GOLD, 7)
    m.box((cx, 218, 10), (68, 164, 62), iron, 6)
    m.lathe(cx, [(118, 0), (122, 18), (134, 24), (134, 0)], GOLD, 12)
    for y, c in ((172, '#46c65c~wet'), (224, '#f7c93a~wet'), (276, '#e8434a~wet')):
        m.disc_wheel((cx, y, 48), 26, 12, iron_dk, c)
        m.ball((cx, y, 50), (20, 20, 9), c, 12, 5)
        m.ball((cx - 7, y - 8, 57), (6, 4, 2), WHITE, 6, 3, -30)
        m.tube([(cx + math.sin(a) * 27, y - math.cos(a) * 27, 56, 5) for a in (-1.3, -.7, 0, .7, 1.3)], iron_dk, 5)
    m.studs([(cx + s * 30, y, 42) for s in (-1, 1) for y in (142, 298)], 4)
    m.collar(cx, 306, 322, 36, GOLD, 14)
    m.moving('plunge', cx, 440)
    m.rod((cx, 390, 0), (cx, 430, 0), 15, STEEL)
    m.lathe(cx, [(424, 0), (424, 32), (436, 32), (446, 20), (458, 12), (460, 0)], GOLD, 14)
    m.part('body')
    m.lathe(cx, [(316, 0), (316, 28), (426, 27), (428, 0)], lambda i, j: iron if j % 2 else iron_dk, 14)
    m.tied(cx - 98, 66)
    m.cradle(374, 28)
    m.ammo()
    m.box((0, 0, 0), (104, 188, 84), iron, 12)
    for y, c in ((-58, '#e8434a~wet'), (0, '#f7c93a~wet'), (58, '#46c65c~wet')):
        m.ball((0, y, 42), (27, 27, 12), c, 9, 5)
        m.tube([(-27, y - 8, 46, 6), (0, y - 29, 52, 6), (27, y - 8, 46, 6)], iron_dk, 4)
    for s in (-1, 1):
        m.ball((s * 10, -2, 53), (6, 9, 4), INK, 5, 3)
    m.lathe(0, [(-112, 0), (-108, 16), (-92, 24), (-92, 0)], GOLD, 8)


run()
