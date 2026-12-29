"""Rungs 33 to 40: the seaside and the jungle."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def seal_splasher(m):
    """A sleek seal, nose up, waves painted on his back."""
    cx = m.muzzle[0]
    skin, skin_dk, foam, sea = '#8396b0~wet', '#5c6f8c', '#f3dd9a', '#5fc0cf'
    body = m.lathe(cx, [(150, 0), (150, 58), (200, 72), (250, 76), (300, 62), (335, 40), (352, 26), (356, 0)], skin, 18, 0, .82)
    for pts in ([(-60, 236, 5), (-44, 206, 8), (-20, 208, 8), (-26, 222, 5)], [(-62, 262, 6), (-20, 244, 7), (4, 232, 8), (20, 246, 6), (40, 262, 6), (60, 246, 5)],
                [(-58, 288, 5), (-20, 292, 6), (16, 284, 7), (44, 268, 8), (54, 246, 6)]):
        m.tube(spline([(*body.front(cx + x, y, 1), r) for x, y, r in pts], 8), foam if pts[0][1] != 262 else sea, 5, .6)
    for x, y, r in ((-34, 160, 9), (46, 210, 15), (26, 306, 10)):
        p = body.front(cx + x, y, 1)
        for k in range(3):
            m.ball((p[0] + (k - 1) * r * .5, p[1] + abs(k - 1) * r * .15, p[2]), (r * .42, r * .7, 4), '#f6c79a', 6, 3, (k - 1) * 26)
    for x, y in ((-20, 180), (20, 178), (50, 170), (-52, 200), (0, 200), (30, 330)):
        m.ball(body.front(cx + x, y, 1), 3, WHITE, 5, 3)
    for s in (-1, 1):
        m.leaf([(cx + s * 14, 344, 0), (cx + s * 40, 376, 6), (cx + s * 62, 402, 10)], 26, skin_dk)
    for s in (-1, 1):
        m.moving('flapr' if s > 0 else 'flapl', cx + s * 60, 166, 0)
        m.leaf([(cx + s * 54, 154, 0), (cx + s * 92, 176, 6), (cx + s * 128, 212, 10)], 27, skin_dk)
    m.moving('nod', cx, 150, 0)
    m.lathe(cx, [(14, 0), (20, 26), (44, 44), (84, 53), (130, 57), (164, 64), (164, 0)], skin, 18, 0, .9)
    m.ball((cx, 20, 26), (26, 16, 20), '#b7c6d8', 10, 5)
    m.ball((cx, 8, 26), (11, 8, 10), INK, 8, 4)
    for s in (-1, 1):
        m.eye((cx + s * 26, 42, 36), 8, white=INK, pupil='#2a2d48')
        for k in range(3):
            m.rod((cx + s * 14, 18 + k * 5, 42), (cx + s * 50, 10 + k * 11, 40), 1.2, WHITE, 3)
    m.part('body')
    m.cradle(280, 72)
    m.ammo()
    m.ball((0, 8, 0), (92, 88, 88), skin, 12, 7)
    m.ball((0, 26, 72), (40, 28, 28), '#c8d5e4', 8, 5)
    m.ball((0, 12, 98), (13, 10, 9), INK, 6, 4)
    for s in (-1, 1):
        m.eye((s * 34, -16, 78), 17, white=INK, pupil='#2a2d48')
        m.leaf([(s * 76, 20, 0), (s * 112, 44, 0), (s * 130, 78, 0)], 24, skin_dk)


@launcher
def vine_whipper(m):
    """A mossy log for a crossbow, wound with living vines."""
    cx = m.muzzle[0]
    log, moss, vine, leafc = '#9c6b3c~wood', '#8fae4a~fur', '#4c9a3c', '#79c14e'
    m.lathe(cx, [(56, 0), (60, 14), (70, 26), (110, 28), (180, 31), (300, 33), (380, 26), (436, 22), (446, 14), (448, 0)], lambda i, j: log if j % 3 else '#83552c~wood', 14)
    for x, y, r in ((-12, 80, 16), (14, 100, 13), (-8, 200, 15), (16, 262, 14), (-12, 330, 14), (4, 400, 12)):
        m.ball((cx + x, y, 25), (r, r * 1.3, 8), moss, 7, 4)
    m.bow([(cx - 16, 82, 4, 14), (cx - 60, 80, 6, 11), (cx - 110, 106, 8, 9), (cx - 146, 136, 10, 7)], '#8a5a30~wood', move=True)
    def creeper(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 16), 82, 4)
        m.tube(spline([(X(cx - 30), 66, 14, 4), (X(cx - 60), 92, 18, 4), (X(cx - 92), 78, 18, 4), (X(cx - 122), 124, 20, 4), (X(cx - 158), 136, 14, 4), (X(cx - 172), 116, 12, 4), (X(cx - 154), 112, 12, 3)], 12), vine, 5)
        for x, y, dx, dy in ((58, 74, -6, -32), (96, 84, 10, 32), (116, 100, -20, -30), (150, 138, 10, 32)):
            m.leaf([(X(cx - x), y, 20), (X(cx - x + dx * .5), y + dy * .5, 24), (X(cx - x + dx), y + dy, 22)], 10, leafc)
    m.both(creeper)
    m.moving('swell', cx, 440)
    m.twine(cx, 60, 420, 30, 5, 4, vine, 8, 5, 0, 33)
    m.tube(spline([(cx + 24, 64, 20, 5), (cx - 10, 40, 24, 5), (cx + 6, 14, 20, 5), (cx + 26, 18, 18, 4), (cx + 20, 30, 18, 3)], 9), vine, 5)
    for x, y, dx, dy in ((-24, 36, -24, -8), (30, 88, 30, -8), (-30, 150, -22, 30), (32, 180, 30, 10), (30, 214, 8, 30), (-32, 262, -26, 26), (30, 262, 26, -20), (-28, 340, -26, 14), (28, 366, 24, 20)):
        m.leaf([(cx + x, y, 24), (cx + x + dx * .5, y + dy * .5, 30), (cx + x + dx, y + dy, 26)], 11, leafc)
    for x, y in ((-34, 162), (38, 308), (62, 70)):
        m.flower((cx + x, y, 34), 17, '#f58fb0', GOLD)
    m.part('body')
    m.cradle(336, 33)
    m.tied(cx - 162, 135)
    m.ammo()
    m.ball((0, 14, 0), (82, 76, 78), leafc, 11, 7)
    for k in range(5):
        a = TAU * k / 5
        m.leaf([(math.sin(a) * 20, -50, math.cos(a) * 20), (math.sin(a) * 56, -66, math.cos(a) * 56), (math.sin(a) * 88, -46, math.cos(a) * 88)], 22, '#3f8c38')
    m.tube(spline([(0, -56, 0, 8), (6, -90, 0, 8), (30, -104, 0, 7), (36, -84, 0, 5)], 6), vine, 5)
    m.eye((-24, 6, 72), 17)
    m.eye((24, 6, 72), 17)


@launcher
def pineapple_blaster(m):
    """A pineapple with a gilded throwing arm and a spiky cup."""
    cx = m.muzzle[0]
    skin, skin_dk, gold_dk = '#f0a52c', '#c97a1c', '#a9681e~gold'
    m.lathe(cx, [(196, 0), (200, 34), (222, 56), (252, 64), (290, 60), (316, 44), (326, 0)], lambda i, j: skin if (i + j) % 2 else skin_dk, 18, 0, .9, .05)
    for i in range(3):
        for k in range(9):
            a = TAU * (k + i * .5) / 9
            if math.cos(a) > -.3:
                y = 222 + i * 32
                r = (58, 65, 60)[i]
                m.cone((cx + math.sin(a) * r, y, math.cos(a) * r * .9), (cx + math.sin(a) * (r + 9), y - 6, math.cos(a) * (r + 9) * .9), 6, '#f9cf5a', 4)
    for ring, (n, r, y) in enumerate(((8, 66, 392), (7, 46, 420), (5, 20, 446))):
        for k in range(n):
            a = TAU * (k + ring * .4) / n
            m.leaf([(cx + math.sin(a) * 12, 322, math.cos(a) * 12), (cx + math.sin(a) * r * .9, 350 + ring * 14, math.cos(a) * r * .8), (cx + math.sin(a) * r, y, math.cos(a) * r * .8)], 13, GREEN if (k + ring) % 2 else GREEN_DK)
    def post(X, s):  # noqa: E306
        m.tube([(X(cx - 50), 130, 4, 10), (X(cx - 52), 190, 6, 10), (X(cx - 44), 226, 30, 9)], gold_dk, 6)
        m.collar(X(cx - 52), 118, 158, 15, GOLD, 10, 4)
        m.side_lathe(139, [(X(cx - 28), 0), (X(cx - 28), 9), (X(cx - 118), 9), (X(cx - 118), 0)], LEATHER, 8, 4)
        m.side_lathe(139, [(X(cx - 116), 0), (X(cx - 116), 13), (X(cx - 130), 13), (X(cx - 132), 0)], GOLD, 8, 4)
    m.both(post)
    m.moving('cock_seat', cx, 246, 56)
    m.plate([(cx - 11, 106, 32), (cx + 11, 106, 32), (cx + 19, 246, 72), (cx, 262, 74), (cx - 19, 246, 72)], 14, gold_dk, 4)
    m.plate([(cx - 6, 118, 35), (cx + 6, 118, 35), (cx + 12, 226, 68), (cx - 12, 226, 68)], 6, skin, 2)
    m.eyelet((cx, 246, 76), 14, GOLD, '#f59a2c~wet')
    m.cup((cx, 38, 22), 47, 58, skin, '#f6b63c', 40, GOLD, 16)
    for k in range(10):
        a = TAU * k / 10
        m.cone((cx + math.sin(a) * 44, 52 - math.cos(a) * 16, 24 + math.cos(a) * 34), (cx + math.sin(a) * 60, 50 - math.cos(a) * 24, 24 + math.cos(a) * 46), 7, skin_dk, 4)
    m.part('body')
    m.tied(cx - 38, 36)
    m.cradle(282, 62)
    m.ammo()
    m.ball((0, 16, 0), (72, 84, 72), lambda i, j: skin if (i + j) % 2 else skin_dk, 12, 7)
    for k in range(7):
        a = TAU * k / 7
        m.leaf([(0, -58, 0), (math.sin(a) * 26, -96, math.cos(a) * 26), (math.sin(a) * 48, -128, math.cos(a) * 48)], 14, GREEN if k % 2 else GREEN_DK)
    m.eye((-22, 0, 66), 16)
    m.eye((22, 0, 66), 16)


@launcher
def jellyfish_jet(m):
    """A glowing jellyfish between two branches of coral."""
    cx = m.muzzle[0]
    bell, bell_lt, arm, coral, coral_lt = '#d9a5e8~wet', '#f4d3ee~wet', '#c58be0~wet', '#ef8f98', '#f7bcae'
    def reef(X, s):  # noqa: E306
        m.tube(spline([(X(cx - 40), 150, -6, 17), (X(cx - 78), 120, -4, 16), (X(cx - 104), 92, 0, 14), (X(cx - 130), 62, 0, 12), (X(cx - 141), 32, 0, 10), (X(cx - 142), 10, 0, 9)], 9), coral, 8)
        for a, b, c in (((-112, 84), (-86, 66), (-84, 40)), ((-126, 66), (-156, 52), (-160, 26)), ((-138, 44), (-114, 30), (-112, 12)), ((-84, 116), (-66, 98), (-68, 80))):
            m.tube([(X(cx + a[0]), a[1], 0, 9), (X(cx + b[0]), b[1], 6, 8), (X(cx + c[0]), c[1], 8, 8)], coral_lt, 7)
        for k in range(3):
            m.ball((X(cx - 98 + (k - 1) * 8), 100 + abs(k - 1) * 3, 15), (7, 13, 5), '#f6d3a6', 6, 3, s * -(k - 1) * 24)
        m.ball((X(cx - 122), 82, 14), 6, WHITE, 7, 4)
        m.ball((X(cx - 74), 130, 14), 5, WHITE, 7, 4)
    m.both(reef)
    m.moving('swell', cx, 172)
    m.lathe(cx, [(88, 0), (92, 30), (106, 56), (130, 72), (154, 80), (170, 84), (178, 78), (172, 60), (172, 0)], lambda i, j: bell_lt if i < 2 or j % 3 == 0 else bell, 18, 0, .92)
    for x, y in ((-36, 116), (-14, 104), (24, 110), (44, 134), (0, 128), (-50, 142), (18, 146)):
        m.ball((cx + x, y, 62 - abs(x) * .5 - (130 - y) * .5), 4, WHITE, 5, 3)
    m.moving('wag', cx, 170)
    m.lathe(cx, [(166, 0), (166, 52), (210, 44), (300, 26), (306, 0)], '#e2b7ee~wet', 12, 0, .8, .14)
    for k, (x, r, y1, dx) in enumerate(((-46, 9, 410, -24), (-22, 11, 462, 8), (6, 10, 420, -10), (26, 11, 436, 12), (46, 9, 392, 22))):
        m.tube(spline([(cx + x, 174, 26 - abs(x) * .3, r), (cx + x * .8 - 8, 240, 36, r), (cx + x * .9 + 8, 310, 30, r * .9), (cx + x - 6 + dx * .5, 370, 24, r * .7), (cx + x + dx, y1, 18, 3)], 10), arm if k % 2 else bell_lt, 6, .7)
    m.part('body')
    m.cradle(300, 48)
    m.tied(cx - 136, 38)
    m.ammo()
    m.lathe(0, [(-92, 0), (-84, 42), (-56, 76), (-14, 92), (10, 88), (4, 60), (4, 0)], lambda i, j: bell_lt if i < 1 or j % 3 == 0 else bell, 13)
    for k in range(5):
        a = TAU * k / 5
        m.tube([(math.sin(a) * 46, 4, math.cos(a) * 46, 13), (math.sin(a) * 38 + 8, 50, math.cos(a) * 38, 10), (math.sin(a) * 50, 96, math.cos(a) * 50, 4)], arm, 5)
    m.eye((-26, -26, 76), 17)
    m.eye((26, -26, 76), 17)


@launcher
def scarab_spinner(m):
    """A jewelled gold scarab that opens his wings under a whirling rotor."""
    cx = m.muzzle[0]
    gold, gold_dk = GOLD, '#b77a22~gold'
    m.lathe(cx, [(180, 0), (186, 62), (240, 84), (300, 74), (346, 42), (368, 14), (372, 0)], gold_dk, 16, 0, .6)
    m.moving('spinz_b', cx - 34, 326, 40)
    m.disc_wheel((cx - 34, 322, 42), 19, 6, gold, gold_dk, 7)
    m.moving('spinz_c', cx + 30, 292, 48)
    m.disc_wheel((cx + 30, 292, 48), 24, 6, gold, gold_dk, 8)
    m.part('body')
    def side(X, s):  # noqa: E306
        for x0, y0, x1, y1, x2, y2 in ((-54, 172, -74, 140, -70, 96), (-70, 208, -98, 190, -116, 236), (-40, 344, -56, 372, -48, 406)):
            m.tube([(X(cx + x0), y0, 4, 7), (X(cx + x1), y1, 10, 6), (X(cx + x2), y2, 8, 4)], gold, 6)
        m.moving('flapr' if s > 0 else 'flapl', X(cx - 14), 196, 40)
        m.puff([(X(cx + x) - X(cx - 50), y - 262) for x, y in ((-12, 196), (-44, 184), (-76, 202), (-92, 250), (-90, 300), (-78, 344), (-54, 326), (-26, 264))], (X(cx - 50), 262, 42), 22, gold, '#f8dc7a~gold')
        m.eyelet((X(cx - 44), 214, 62), 14, gold_dk, '#35b9b4~wet')
        m.eyelet((X(cx - 84), 284, 48), 9, gold_dk, '#3fae6d~wet')
        m.eyelet((X(cx - 78), 316, 48), 11, gold_dk, '#e2437c~wet')
        m.part('body')
        m.ball((X(cx - 30), 124, 26), 13, INK, 8, 5)
        m.tube(spline([(X(cx - 14), 112, 10, 3), (X(cx - 28), 94, 14, 3), (X(cx - 44), 98, 14, 4)], 5), gold, 5)
    m.both(side)
    m.ball((cx, 128, 8), (34, 26, 26), gold, 12, 6)
    m.puff([(-58, 22), (-50, -10), (-26, -28), (26, -28), (50, -10), (58, 22), (20, 32), (-20, 32)], (cx, 158, 14), 34, gold, '#f8dc7a~gold')
    m.eyelet((cx, 158, 50), 15, gold_dk, '#e2434f~wet')
    m.studs([(cx + s * 32, 160, 42) for s in (-1, 1)], 6, WHITE)
    m.lathe(cx, [(34, 0), (34, 8), (44, 9), (48, 22), (72, 22), (76, 12), (104, 10), (106, 0)], gold, 12, 0)
    m.moving('spiny_tie', cx, 58)
    for a in (.42, math.pi - .42, math.pi + .42, -.42):
        x, z = math.cos(a) * 124, math.sin(a) * 124
        m.tube([(cx, 58, 0, 8), (cx + x, 58, z, 7)], gold, 6)
        m.lathe(cx + x, [(40, 0), (42, 8), (50, 8), (54, 12), (66, 12), (68, 0)], gold_dk, 8, z)
    m.part('body')
    m.tied(cx - 106, 40)
    m.cradle(300, 74)
    m.ammo()
    m.ball((0, 14, 0), (82, 84, 66), GOLD, 11, 7)
    for s in (-1, 1):
        m.puff([(s * x, y) for x, y in ((4, -30), (44, -34), (76, 6), (66, 62), (30, 92))], (0, 0, 40), 34, GOLD, '#f8dc7a~gold')
        m.ball((s * 44, 6, 74), (13, 15, 8), '#35b9b4~wet', 6, 3)
        m.eye((s * 20, -66, 32), 13)
    m.ball((0, -58, 14), (42, 26, 28), gold_dk, 8, 4)


@launcher
def giraffe_flinger(m):
    """A giraffe on a trolley who flings with the bag in his mouth."""
    cx = m.muzzle[0] - 62
    fur, spot, plank, pink = '#f3c04c~fur', '#b8702a~fur', '#c98f52~wood', '#ee7fa3'
    m.plate([(cx - 92, 366, -70), (cx + 92, 366, -70), (cx + 112, 420, 66), (cx - 112, 420, 66)], 22, plank, 4)
    for x in (-34, 34):
        m.strip((cx + x, 366, -70), (cx + x * 1.2, 420, 66), 3, WOOD_DK, 1.5)
    for s in (-1, 1):
        m.wheel((cx + s * 116, 424, 48), 34, 18, pink, '#f9b4c9')
        m.wheel((cx + s * 98, 384, -58), 30, 16, pink, '#f9b4c9')
        for z, y in ((-44, 366), (22, 396)):
            m.tube([(cx + s * 32, 262, z, 20), (cx + s * 34, 320, z + 4, 13), (cx + s * 36, y - 6, z + 8, 13)], fur, 8)
            m.collar(cx + s * 36, y - 12, y + 8, 16, WOOD_DK, 9, z + 9)
    m.ball((cx, 244, -8), (58, 52, 66), fur, 14, 8)
    for x, y, z, r in ((-30, 220, 44, 13), (6, 212, 50, 12), (34, 230, 42, 12), (-12, 246, 58, 14), (24, 262, 52, 12), (-42, 258, 38, 12), (0, 280, 48, 11)):
        m.ball((cx + x, y, z), (r, r * .9, 6), spot, 6, 4)
    m.moving('wag', cx, 226, 56)
    m.tube([(cx, 226, 54, 6), (cx - 14, 262, 72, 5), (cx - 22, 300, 74, 5)], fur, 6)
    m.ball((cx - 24, 308, 74), (9, 15, 9), WOOD_DK, 7, 4)
    m.part('body')
    m.hoop((cx, 214, -14), 62, 58, 6, pink, 16, 5, 72)
    m.moving('spinx', cx, 384, 62)
    m.side_lathe(384, [(cx - 44, 0), (cx - 44, 22), (cx - 38, 22), (cx - 38, 15), (cx + 38, 15), (cx + 38, 22), (cx + 44, 22), (cx + 44, 0)], lambda i, j: WOOD if i in (0, 1, 5, 6) else ROPE, 10, 62)
    m.rod((cx + 44, 384, 62), (cx + 62, 384, 62), 4, STEEL, 5)
    m.rod((cx + 62, 384, 62), (cx + 62, 360, 62), 4, STEEL, 5)
    m.moving('cock_seat', cx, 226, -30)
    m.tube(spline([(cx, 236, -26, 34), (cx + 8, 180, -34, 25), (cx + 20, 110, -34, 20), (cx + 30, 62, -28, 20)], 8), fur, 10)
    m.tube(spline([(cx - 4, 210, 4, 6), (cx + 2, 160, -8, 7), (cx + 14, 100, -12, 7), (cx + 26, 44, -10, 7)], 6), WOOD_DK, 5)
    for x, y, z, r in ((20, 186, -16, 9), (-10, 172, -16, 8), (24, 146, -20, 8), (2, 128, -20, 8), (32, 106, -20, 7), (14, 90, -20, 7)):
        m.ball((cx + x, y, z), (r, r * 1.1, 5), spot, 6, 3)
    m.ball((cx + 38, 50, -22), (27, 24, 24), fur, 10, 6)
    m.ball((cx + 62, 68, -18), (24, 17, 18), '#f9dc94~fur', 9, 5, 28)
    m.eye((cx + 46, 42, 2), 7)
    for s in (0, 1):
        m.rod((cx + 24 + s * 18, 32, -22), (cx + 22 + s * 22, 8, -22), 4, fur, 6)
        m.ball((cx + 22 + s * 22, 6, -22), 7, spot, 7, 4)
    m.leaf([(cx + 20, 42, -22), (cx - 2, 30, -20), (cx - 14, 34, -18)], 9, fur)
    bag = m.muzzle[0]
    for s in (-1, 1):
        m.tube([(cx + 66, 76, -14, 3), (bag + s * 24, 136, 0, 3)], pink, 5)
    m.cup((bag, 142, 0), 30, 34, pink, '#d85f8d', 44, '#f9b4c9', 14)
    m.part('body')
    m.rod((cx - 110, 432, 80), (cx + 110, 432, 80), 9, pink)
    m.grip('bars', (cx - 70, 432, 80), (cx + 70, 432, 80), 9)
    m.ammo()
    m.ball((0, -6, 0), (70, 62, 70), fur, 10, 6)
    m.ball((0, 34, 40), (46, 34, 40), '#f9dc94~fur', 8, 5)
    for s in (-1, 1):
        m.eye((s * 32, -22, 56), 16)
        m.rod((s * 22, -58, 0), (s * 26, -108, 0), 9, fur, 5)
        m.ball((s * 26, -112, 0), 15, spot, 5, 3)
        m.leaf([(s * 56, -36, 0), (s * 92, -56, 0), (s * 118, -46, 0)], 17, fur)
    m.ball((-50, 10, 40), (14, 14, 8), spot, 5, 3)
    m.ball((56, 0, 34), (12, 14, 8), spot, 5, 3)


@launcher
def ogre_spoon(m):
    """An ogre's fist up out of his porridge pot, holding his spoon."""
    cx = m.muzzle[0]
    skin, skin_dk, iron, iron_dk, stew = '#8cbf4c', '#6a9a36', '#59607e', '#3d4360', '#d98a3c~wet'
    unit = lambda y: 139 + (y - 60) * (480 - 139) / 420  # noqa: E731
    y = unit
    m.lathe(cx, [(y(268), 0), (y(268), 62), (y(262), 78), (y(274), 84), (y(286), 80), (y(300), 86), (y(340), 94), (y(400), 80), (y(440), 48), (y(446), 0)],
            lambda i, j: stew if i < 1 else iron if i < 4 else iron_dk if i > 6 else iron, 18)
    for k in range(5):
        a = TAU * k / 5 + .5
        m.ball((cx + math.sin(a) * 48, y(266), math.cos(a) * 48), (12, 9, 12), '#f0b465~wet', 7, 4)
    m.studs([(cx + math.sin(a) * 88, y(312), math.cos(a) * 88) for a in (-.9, -.3, .3, .9)], 7, GOLD)
    for s in (-1, 1):
        m.hoop((cx + s * 98, y(322), 0), 18, 20, 6, GOLD, 12, 6)
        m.tube([(cx + s * 60, y(424), 20, 13), (cx + s * 72, y(456), 26, 11)], iron_dk, 7)
    m.moving('cock_seat', cx, y(268), 0)
    m.tube([(cx, y(272), 0, 36), (cx, y(232), 0, 33), (cx, y(206), 0, 38)], skin, 12)
    m.collar(cx, y(240), y(262), 40, LEATHER, 14)
    m.studs([(cx + math.sin(a) * 40, y(251), math.cos(a) * 40) for a in (-1, -.35, .35, 1)], 5, GOLD)
    m.ball((cx, y(186), 0), (44, 34, 36), skin, 12, 7)
    m.lathe(cx, [(y(100), 0), (y(100), 12), (y(170), 13), (y(212), 17), (y(224), 14), (y(226), 0)], WOOD_LT, 10, 24)
    for k in range(4):
        m.tube([(cx - 38 + k * 2, y(162) + k * 13, 20, 10), (cx - 14, y(162) + k * 13, 46, 11), (cx + 22 - k * 3, y(163) + k * 13, 42, 10)], skin if k % 2 else '#9acb58', 7)
    m.tube([(cx + 38, y(196), 10, 13), (cx + 34, y(166), 34, 12), (cx + 14, y(152), 44, 11)], skin_dk, 7)
    m.cup((cx, y(62), 16), 48, 38, WOOD_LT, '#c98f4c~wood', 48, '#f0c98a~wood', 18)
    m.part('body')
    m.cradle(y(352), 90)
    m.ammo()
    m.ball((0, 8, 0), (92, 82, 84), skin, 11, 7)
    m.ball((0, 14, 82), (18, 14, 16), skin_dk, 7, 4)
    for s in (-1, 1):
        m.eye((s * 30, -14, 72), 15)
        m.leaf([(s * 80, -10, 0), (s * 112, -30, 0), (s * 134, -56, 0)], 19, skin_dk)
        m.cone((s * 26, 48, 66), (s * 28, 22, 80), 9, CREAM, 5)
    m.tube([(-34, 46, 68, 6), (0, 54, 76, 6), (34, 46, 68, 6)], '#4d6a24', 5)


@launcher
def knights_lance(m):
    """A knight's lance on a steel crossbow, his helmet and pink plume its hilt."""
    cx = m.muzzle[0]
    steel, steel_dk = '#a9b4c9~gold', '#707c96~gold'
    m.lathe(cx, [(178, 0), (174, 36), (166, 38), (150, 27), (100, 14), (74, 10), (74, 0)][::-1], lambda i, j: GOLD if i == 4 else steel if j % 2 else '#c5cede~gold', 14)
    m.moving('swell_tip', cx, 74)
    m.lathe(cx, [(2, 0), (34, 11), (52, 15), (66, 6), (70, 13), (78, 13), (78, 0)], lambda i, j: '#dfe6f2~gold' if j % 2 else steel, 8)
    m.bow([(cx - 14, 92, 0, 14), (cx - 56, 86, 0, 12), (cx - 104, 112, 2, 9), (cx - 142, 142, 4, 7), (cx - 156, 138, 4, 6), (cx - 154, 126, 4, 4)], steel, .8, 11, True)
    def bands(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 14), 92)
        m.box((X(cx - 76), 94, 0), (12, 34, 28), GOLD, 4, (0, 0, s * 24))
        m.box((X(cx - 22), 90, 0), (12, 40, 34), GOLD, 4)
        m.tube(spline([(X(cx - 34), 86, 14, 3), (X(cx - 46), 78, 15, 3), (X(cx - 56), 88, 14, 3), (X(cx - 48), 94, 14, 3)], 6), GOLD, 4)
    m.both(bands)
    m.part('body')
    m.lathe(cx, [(170, 0), (170, 14), (184, 15), (190, 0)], steel_dk, 10)
    m.lathe(cx, [(182, 0), (186, 24), (204, 42), (232, 46), (258, 38), (266, 34), (276, 44), (290, 48), (296, 40), (296, 0)], lambda i, j: GOLD if i in (5, 7) else steel, 18)
    m.tube([(cx, 184, 6, 4), (cx, 206, 42, 4), (cx, 236, 47, 4), (cx, 262, 38, 4)], GOLD, 5)
    m.moving('lid', cx, 226, 0)
    m.lathe(cx, [(202, 0), (202, 45), (212, 51), (246, 50), (256, 42), (256, 0)], lambda i, j: steel_dk if i == 2 and j % 2 else '#c5cede~gold', 18, 4)
    for s in (-1, 1):
        m.eyelet((cx + s * 48, 228, 10), 9, GOLD, GOLD_DK, 9)
    m.moving('wag', cx - 20, 206, 20)
    for k in range(5):
        a = k / 4
        m.leaf([(cx - 26, 206, 26), (cx - 62 - a * 6, 206 + k * 12, 34 - k * 2), (cx - 92 + a * 26, 236 + k * 20, 32 - k * 4)], 15, PINK if k % 2 else '#f59cbb')
    m.part('body')
    m.lathe(cx, [(292, 0), (292, 17), (396, 16), (398, 21), (412, 21), (416, 16), (430, 13), (438, 0)], lambda i, j: GOLD if i in (2, 3) else (steel if (j // 2) % 2 else steel_dk), 14)
    m.tied(cx - 156, 140)
    m.cradle(350, 17)
    m.ammo()
    m.lathe(0, [(-92, 0), (-84, 34), (-50, 72), (0, 86), (46, 80), (56, 70), (74, 84), (90, 84), (92, 0)], lambda i, j: GOLD if i in (5, 6, 7) else '#c5cede~gold' if j % 2 else steel, 12)
    m.box((0, -8, 78), (104, 20, 26), INK, 4)
    for s in (-1, 1):
        m.ball((s * 24, -8, 90), (11, 7, 6), '#f7dc55', 6, 3)
        m.box((s * 14, 30, 82), (8, 30, 8), INK, 2)
    for k in range(3):
        m.leaf([(0, -84, 0), (-18 - k * 16, -124 + k * 14, -10), (-60 - k * 16, -120 + k * 34, -20)], 18, PINK)


run()
