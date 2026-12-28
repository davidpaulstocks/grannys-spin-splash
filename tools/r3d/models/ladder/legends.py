"""Rungs 58 to 66: beasts of legend."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from parts import *  # noqa: E402,F403


@launcher
def whale_wallop(m):
    """A blue whale standing on his tail, spouting, a barnacled fork of flukes."""
    cx = m.muzzle[0]
    skin, skin_dk, belly = '#5b8fd0', '#3f6db0', '#e6f0fa'
    m.moving('swell', cx, 250)
    m.lathe(cx, [(84, 0), (90, 40), (116, 66), (160, 80), (210, 80), (260, 68), (310, 44), (352, 25), (356, 0)], lambda i, j: skin if j not in (8, 9, 10) else skin_dk, 18, 0, .9)
    for k in range(5):
        x = (k - 2) * 17
        m.tube(spline([(cx + x, 178, 72 - abs(x) * .3, 7), (cx + x * .9, 230, 70 - abs(x) * .3, 7), (cx + x * .6, 290, 48, 5)], 5), belly, 5)
    m.ball((cx, 150, 44), (62, 38, 34), belly, 14, 6)
    m.tube(spline([(cx - 58, 140, 54, 4), (cx - 26, 152, 76, 4), (cx, 155, 79, 4), (cx + 26, 152, 76, 4), (cx + 58, 140, 54, 4)], 8), INK, 5)
    for s in (-1, 1):
        m.eye((cx + s * 52, 120, 48), 10, white=INK, pupil='#2b3150')
        m.ball((cx + s * 60, 150, 46), (8, 5, 4), '#f7a9c0', 6, 3)
    m.part('body')
    for s in (-1, 1):
        m.tube(spline([(cx, 346, 0, 22), (cx + s * 24, 384, 4, 20), (cx + s * 62, 404, 4, 19), (cx + s * 92, 398, 2, 6)], 7), skin_dk, 8, .5)
        m.moving('flapr' if s > 0 else 'flapl', cx + s * 70, 190, 10)
        m.tube(spline([(cx + s * 66, 186, 14, 20), (cx + s * 104, 214, 20, 20), (cx + s * 132, 262, 22, 7)], 6), skin_dk, 8, .5)
    m.moving('swell_spout', cx, 92)
    m.tube([(cx, 92, 0, 9), (cx, 66, 0, 11)], WATER, 8)
    for s in (-1, 1):
        m.tube(spline([(cx, 72, 0, 11), (cx + s * 20, 44, 0, 12), (cx + s * 48, 38, 0, 11), (cx + s * 60, 58, 0, 7)], 7), '#8fd6f2~wet', 7)
        m.ball((cx + s * 62, 72, 0), 8, WHITE, 7, 4)
        m.ball((cx + s * 34, 28, 4), 6, WHITE, 6, 4)
    m.part('body')
    m.cradle(306, 48)
    m.ammo()
    m.ball((0, 6, 0), (94, 84, 90), skin, 12, 7)
    m.ball((0, 38, 34), (74, 46, 58), belly, 10, 5)
    for s in (-1, 1):
        m.eye((s * 48, 2, 74), 14)
        m.leaf([(s * 82, 26, 0), (s * 112, 50, 0), (s * 130, 84, 0)], 20, skin_dk)
    m.tube([(0, -72, 0, 9), (0, -104, 0, 14)], '#8fd6f2~wet', 6)


@launcher
def mammoth_mangonel(m):
    """A woolly mammoth whose trunk is the throwing arm."""
    cx = m.muzzle[0]
    wool, wool_dk, skin, ivory, ice = '#a8683c~fur', '#7f4a28~fur', '#c08a62', '#fbf3dc', '#bfe6f8~wet'
    m.plate([(cx - 96, 408, -60), (cx + 96, 408, -60), (cx + 108, 432, 54), (cx - 108, 432, 54)], 26, ice, 5)
    for k in range(7):
        x = cx - 92 + k * 30
        m.spike((x, 430, 52), (x + 3, 456 + k % 3 * 9, 50), 10, '#e3f5fd~wet', 5)
    m.ball((cx, 262, -14), (92, 88, 74), wool, 14, 8)
    for s in (-1, 1):
        m.lathe(cx + s * 56, [(300, 0), (300, 34), (380, 32), (410, 35), (418, 0)], wool, 11, 20, 1, .12)
        for k in range(3):
            m.ball((cx + s * 56 + (k - 1) * 16, 410, 52 - abs(k - 1) * 4), (8, 8, 7), ivory, 6, 4)
    for k in range(9):
        a = TAU * k / 9
        m.leaf([(cx + math.sin(a) * 72, 270, -14 + math.cos(a) * 62), (cx + math.sin(a) * 90, 318, -14 + math.cos(a) * 76), (cx + math.sin(a) * 86, 362 + k % 2 * 14, -14 + math.cos(a) * 72)], 24, wool_dk if k % 2 else wool)
    m.moving('nod', cx, 210, 10)
    m.ball((cx, 178, 22), (62, 58, 52), wool, 13, 7)
    m.ball((cx, 122, 14), (38, 26, 32), wool_dk, 10, 6)
    for k in range(5):
        m.leaf([(cx - 24 + k * 12, 116, 34), (cx - 28 + k * 14, 138, 58), (cx - 30 + k * 15, 160 - abs(k - 2) * 5, 66)], 11, wool_dk)
    for s in (-1, 1):
        m.puff([(0, -30), (24, -34), (44, -8), (38, 26), (14, 38), (-4, 20)] if s > 0 else [(0, -30), (-24, -34), (-44, -8), (-38, 26), (-14, 38), (4, 20)], (cx + s * 62, 176, 8), 9, skin, '#eab38c')
        m.eye((cx + s * 27, 172, 68), 9)
        m.tube(spline([(cx + s * 32, 206, 58, 13), (cx + s * 62, 246, 88, 12), (cx + s * 66, 286, 104, 9), (cx + s * 40, 300, 118, 3)], 8), ivory, 7)
    m.moving('cock_seat', cx, 206, 62)
    m.tube(spline([(cx, 204, 62, 22), (cx, 168, 92, 19), (cx, 112, 84, 16), (cx, 66, 50, 14), (cx, 44, 28, 14)], 9), skin, 9)
    for y, z in ((186, 84), (150, 98), (114, 90), (82, 68)):
        m.hoop((cx, y, z - 8), 17, 17, 3, '#a06c48', 10, 4, 74)
    m.cup((cx, 26, 14), 36, 28, skin, '#a06c48', 44, '#e0ac84', 14)
    m.part('body')
    m.handles(424, cx - 158, cx - 100, 12, WOOD, GOLD, 40)
    m.bars(424, 128, 12, 40)
    m.ammo()
    m.ball((0, 4, 0), 86, lambda i, j: ice if (i + j) % 3 else '#ffffff~wet', 9, 6)
    for k in range(7):
        a, b = TAU * k / 7, (k % 3 - 1) * 44
        r = math.sqrt(82 * 82 - b * b)
        m.spike((math.sin(a) * r, b, math.cos(a) * r), (math.sin(a) * (r + 32), b * 1.4, math.cos(a) * (r + 32)), 20, '#e3f5fd~wet', 5)
    m.ball((0, -64, 0), (52, 34, 50), wool, 9, 5)
    m.eye((-24, -4, 76), 17)
    m.eye((24, -4, 76), 17)


@launcher
def dragon_drencher(m):
    """An orange dragon, back to you, wings for a bow."""
    cx = m.muzzle[0]
    skin, skin_dk, web, horn, plate = '#ec7430', '#c4521f', '#f9b645', '#f3e0b0', '#8f3a18'
    scale = lambda i, j: skin if (i + j) % 2 else '#e0682a'  # noqa: E731
    m.lathe(cx, [(108, 0), (110, 28), (150, 38), (200, 52), (252, 60), (300, 54), (330, 38), (338, 0)], scale, 16, 0, .85)
    m.bow([(cx - 40, 176, -6, 13), (cx - 74, 146, -4, 12), (cx - 100, 126, 0, 10)], skin_dk, move=True)
    def wing(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 40), 176, -6)
        edge = [(cx - 100, 126), (cx - 146, 160), (cx - 176, 200), (cx - 190, 238), (cx - 158, 212), (cx - 120, 238), (cx - 100, 206), (cx - 66, 226), (cx - 46, 184)]
        m.plate([(X(x), y, -4) for x, y in edge], 6, web, 1.5)
        for x, y in ((-190, 238), (-120, 238), (-66, 226)):
            m.tube([(X(cx - 100), 126, 2, 7), (X(cx + (x - 100) / 2), (126 + y) / 2 - 6, 4, 5), (X(cx + x), y, 0, 3)], skin_dk, 6)
        m.spike((X(cx - 100), 128, 0), (X(cx - 96), 100, 2), 8, horn, 5)
    m.both(wing)
    m.moving('nod', cx, 120, 0)
    m.tube(spline([(cx, 150, 0, 34), (cx, 110, 6, 30), (cx, 74, 6, 32), (cx, 40, 4, 26), (cx, 14, 4, 18)], 8), scale, 12)
    for s in (-1, 1):
        m.tube(spline([(cx + s * 22, 58, 10, 11), (cx + s * 42, 62, 14, 10), (cx + s * 48, 96, 18, 7), (cx + s * 44, 118, 20, 2)], 7), horn, 7)
        m.spike((cx + s * 26, 84, 8), (cx + s * 60, 100, 6), 8, skin_dk, 5)
        m.ball((cx + s * 18, 38, 24), (8, 8, 7), '#ffe07a', 7, 4)
        m.ball((cx + s * 18, 37, 30), (3, 6, 3), INK, 5, 3)
        m.ball((cx + s * 8, 8, 18), 4, plate, 5, 3)
    for k in range(3):
        m.spike((cx, 60 + k * 26, 32), (cx, 66 + k * 26, 50), 9, plate, 4)
    m.part('body')
    for k in range(7):
        m.spike((cx, 150 + k * 28, 30 + 18 * math.sin((k + 1) / 8 * math.pi)), (cx, 158 + k * 28, 50 + 20 * math.sin((k + 1) / 8 * math.pi)), 11, plate, 4)
    m.moving('wag', cx, 322, 10)
    m.tube(spline([(cx, 312, 6, 40), (cx - 4, 356, 14, 27), (cx - 18, 400, 20, 18), (cx - 50, 432, 22, 11), (cx - 84, 438, 22, 6)], 9), scale, 10)
    m.plate([(cx - 74, 438, 28), (cx - 102, 420, 28), (cx - 116, 440, 28), (cx - 90, 460, 28)], 10, web, 2)
    m.part('body')
    for s in (-1, 1):
        m.ball((cx + s * 42, 330, 20), (17, 26, 20), skin_dk, 8, 5)
        for k in range(3):
            m.spike((cx + s * 42 + (k - 1) * 10, 350, 30), (cx + s * 42 + (k - 1) * 13, 368, 38), 5, horn, 4)
    m.tied(cx - 145, 172)
    m.cradle(284, 55)
    m.ammo()
    m.ball((0, 14, 0), (82, 78, 80), skin, 11, 7)
    m.ball((0, 34, 62), (46, 32, 40), web, 9, 5)
    for s in (-1, 1):
        m.tube([(s * 34, -44, 0, 17), (s * 58, -80, -4, 12), (s * 54, -114, -4, 4)], horn, 6)
        m.eye((s * 34, -8, 66), 17)
        m.ball((s * 14, 22, 98), 6, plate, 5, 3)
    for k in range(3):
        m.spike((0, -62 + k * 12, 10 - k * 30), (0, -94 + k * 16, -6 - k * 36), 18, plate, 4)


MANE = ('#f59cc0', '#f8d35c', '#7fd6b4', '#7bb8ee', '#b78be6')


def unicorn(m, cx, y, coat, asleep):
    """The head both unicorns share: muzzle to the eye, a gold horn, a rainbow mane."""
    m.ball((cx, y, 6), (40, 46, 38), coat, 12, 7)
    m.ball((cx, y + 40, 26), (25, 24, 24), '#fbe3ec', 10, 6)
    m.lathe(cx, [(y - 116, 0)] + [(y - 106 + k * 9, 3.4 + k * 1.7 + (k % 2) * 1.6) for k in range(9)] + [(y - 30, 0)], GOLD, 10, 12)
    for s in (-1, 1):
        m.spike((cx + s * 28, y - 34, 0), (cx + s * 38, y - 78, 0), 13, coat, 6)
        m.spike((cx + s * 28, y - 36, 7), (cx + s * 37, y - 68, 5), 7, '#f59cc0', 5)
        if asleep:
            m.tube([(cx + s * 13, y - 4, 40, 2.4), (cx + s * 21, y + 1, 39, 2.4), (cx + s * 30, y - 5, 34, 2.4)], INK, 4)
        else:
            m.eye((cx + s * 23, y - 4, 34), 11)
        m.ball((cx + s * 9, y + 46, 48), (3.4, 5, 3), '#c96a94', 5, 3)
        for k in range(4):
            r = 44 + k * 3
            m.tube(spline([(cx + s * (18 + k * 6), y - 40 + k * 8, 14 - k * 5, 9), (cx + s * (r + 4), y - 14 + k * 12, 12 - k * 6, 11), (cx + s * (r - 4 + k % 2 * 10), y + 28 + k * 8, 12 - k * 6, 9), (cx + s * (r + 6), y + 50 + k * 8, 12 - k * 6, 3)], 5), MANE[(k + (s > 0) * 2) % 5], 6)
    for k in range(3):
        m.leaf([(cx - 4 + k * 5, y - 42, 28), (cx + 10 - k * 14, y - 30, 42), (cx + 20 - k * 20, y - 10 - k * 3, 44)], 11, MANE[k])


def unicorn_shot(m, coat):
    m.ball((0, 8, 0), (74, 78, 72), coat, 9, 5)
    m.ball((0, 44, 44), (40, 32, 36), '#fbe3ec', 7, 4)
    m.cone((0, -62, 16), (0, -140, 22), 18, GOLD, 6)
    for s in (-1, 1):
        m.spike((s * 44, -48, 0), (s * 62, -100, 0), 22, coat, 5)
        m.eye((s * 32, -2, 60), 17)
        for k, (x, y, tall) in enumerate(((44, -52, 26), (74, -12, 34), (72, 44, 32))):
            m.ball((s * x, y, 6 - k * 6), (20, tall, 30), MANE[(k + (s > 0) * 2) % 5], 6, 4, s * (50 - k * 34))


@launcher
def unicorn_sparkler(m):
    """A sleeping unicorn over a rainbow spring."""
    cx = m.muzzle[0]
    pink, pink_dk = '#f3b6d4', '#df8bb6'
    m.bow([(cx - 38, 128, -6, 17), (cx - 78, 122, -4, 16), (cx - 126, 156, 0, 13), (cx - 156, 178, 0, 11), (cx - 168, 162, 0, 8)], pink, None, 9, True)
    def stars(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 38), 128, -6)
        for x, y, r, c in ((72, 122, 13, GOLD), (100, 134, 8, '#7fd6d0'), (122, 150, 7, GOLD)):
            m.star((X(cx - x), y, 14), r, 6, c)
    m.both(stars)
    m.part('body')
    for s in (-1, 1):
        m.tube([(cx + s * 41, 156, -2, 14), (cx + s * 41, 236, 0, 14), (cx + s * 24, 262, 0, 16)], pink, 8)
        m.star((cx + s * 42, 176, 13), 7, 5, GOLD)
    m.lathe(cx, [(150, 0), (150, 32), (166, 30), (166, 0)], pink_dk, 12)
    m.lathe(cx, [(240, 0), (244, 38), (262, 34), (288, 24), (380, 27), (384, 30), (392, 30), (396, 27), (416, 30), (420, 0)], lambda i, j: GOLD if i in (5, 6) else pink, 14)
    m.moving('squash_rainbow', cx, 244)
    for k, c in enumerate(('#e8535f', '#f79a3c', '#f8d35c', '#5fc07a', '#5a9fe0', '#a06cd6')):
        m.hoop((cx, 172 + k * 13, 0), 29, 28, 5.5, c, 12, 5, 72)
    m.moving('nod', cx, 142, 0)
    unicorn(m, cx, 92, '#fbf2f7', True)
    m.part('body')
    m.tied(cx - 163, 178)
    m.cradle(336, 26)
    m.ammo()
    unicorn_shot(m, '#fbf2f7')


@launcher
def star_pony(m):
    """A starry pony under an arch of gold pegs."""
    cx = m.muzzle[0]
    pink, pink_dk = '#eba9d2', '#d784ba'
    m.moving('swell_arch', cx, 150)
    n = 13
    arch = [(cx + math.sin((k / (n - 1) - .5) * 2.5) * 160, 164 - math.cos((k / (n - 1) - .5) * 2.5) * 90 + 28, -10, 11) for k in range(n)]
    m.tube(arch, GOLD, 8)
    for k in (0, 1, 2, 3, 9, 10, 11, 12):
        x, y = arch[k][:2]
        a = (k / (n - 1) - .5) * 1.9
        dx, dy = math.sin(a), -math.cos(a)
        m.rod((x + dx * 6, y + dy * 6, -8), (x + dx * 28, y + dy * 28, -6), 6, GOLD_DK, 6)
        m.ball((x + dx * 32, y + dy * 32, -6), 9.5, GOLD, 6, 4)
    m.part('body')
    m.lathe(cx, [(146, 0), (152, 34), (200, 44), (240, 47), (262, 38), (276, 25), (340, 20), (380, 27), (400, 25), (410, 0)], pink, 16, 0, .85)
    for x, y, z, r, c in ((-30, 204, 28, 10, GOLD), (32, 232, 28, 9, GOLD), (-6, 246, 38, 6, GOLD), (28, 196, 30, 6, '#7fd6d0'), (-10, 384, 24, 8, GOLD), (8, 352, 20, 6, '#7fd6d0'), (-24, 236, 33, 5, '#fbf2f7')):
        m.star((cx + x, y, z), r, 6, c)
    m.moving('nod', cx, 166, 0)
    unicorn(m, cx, 122, pink, False)
    m.star((cx, 116, 45), 11, 7, GOLD)
    m.part('body')
    m.tied(cx - 137, 134)
    m.cradle(330, 22)
    m.ammo()
    unicorn_shot(m, pink)
    m.ball((0, -36, 66), (9, 9, 5), GOLD, 5, 3)


@launcher
def phoenix_fury(m):
    """A phoenix with wings of fire and little suns on chains."""
    cx = m.muzzle[0]
    red, orange, gold = '#e2532a', '#f28a32', '#f8c044'
    m.lathe(cx, [(84, 0), (88, 22), (120, 36), (156, 40), (196, 32), (224, 20), (230, 0)], lambda i, j: gold if j in (0, 1, 2, 14, 15) else orange, 16, 0, .9)
    for k, (x, y) in enumerate(((-14, 112), (14, 112), (0, 128), (-20, 140), (20, 140), (0, 154), (-12, 170), (12, 170))):
        m.ball((cx + x, y, 32 - abs(x) * .3), (10, 13, 5), '#fbd878' if k % 2 else gold, 5, 3)
    def wing(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 28), 118, 0)
        m.tube(spline([(X(cx - 22), 118, 0, 17), (X(cx - 76), 92, 2, 15), (X(cx - 130), 60, 2, 11), (X(cx - 178), 28, 0, 6)], 6), red, 7)
        for k in range(7):
            t = k / 6
            x0, y0 = cx - 44 - t * 128, 112 - t * 76
            x1, y1 = cx - 60 - t * 146, 168 - t * 134 - (k == 6) * 14
            m.leaf([(X(x0), y0, -2), (X((x0 + x1) / 2 - 8), (y0 + y1) / 2 + 4, 4), (X(x1), y1, 0)], 16, (gold, orange)[k % 2])
        for k in range(4):
            t = k / 3
            m.leaf([(X(cx - 36 - t * 84), 108 - t * 44, 12), (X(cx - 46 - t * 90), 126 - t * 48, 15), (X(cx - 52 - t * 96), 144 - t * 54, 11)], 12, red)
    m.both(wing)
    m.part('body')
    m.moving('nod', cx, 100, 0)
    m.tube(spline([(cx, 110, 0, 27), (cx, 80, 4, 19), (cx - 2, 56, 6, 19)], 5), orange, 10)
    m.ball((cx, 48, 8), (21, 19, 20), orange, 10, 6)
    m.tube([(cx + 14, 50, 16, 9), (cx + 36, 44, 18, 7), (cx + 46, 58, 18, 2)], '#f7d06a', 6)
    m.eye((cx + 7, 44, 25), 7)
    for k in range(4):
        m.leaf([(cx - 2, 36, 4), (cx - 14 - k * 5, 18 + k * 7, 4), (cx - 26 - k * 7, 10 + k * 13, 2)], 8, (gold, red)[k % 2])
    m.part('body')
    for s in (-1, 1):
        m.ball((cx + s * 20, 200, 26), (12, 15, 12), GOLD, 7, 4)
        for k in range(3):
            m.spike((cx + s * 20 + (k - 1) * 8, 208, 34), (cx + s * 20 + (k - 1) * 10, 224, 40), 4, GOLD_DK, 4)
    m.moving('wag_suns', cx, 118, -4)
    for s in (-1, 1):
        x = cx + s * 170
        m.rod((x, 100, -4), (x, 168, 0), 2.5, GOLD_DK, 4)
        m.hoop((x, 126, 0), 14, 14, 4, GOLD, 9, 4)
        m.star((x, 196, 0), 32, 9, orange, 8, .68)
        m.ball((x, 196, 5), (19, 19, 9), gold, 9, 5)
    m.moving('wag_tail', cx, 220, 0)
    m.tube([(cx, 214, 0, 24), (cx, 300, 4, 20), (cx, 340, 6, 8)], red, 9)
    for k in range(7):
        a = (k - 3)
        m.leaf([(cx + a * 5, 230, 14 - abs(a) * 3), (cx + a * 14, 330, 24 - abs(a) * 3), (cx + a * 9 + (k % 2) * 8, 436 - abs(a) * 20, 14)], 15, (orange, gold, red)[k % 3])
    m.part('body')
    m.tied(cx - 180, 24)
    m.cradle(292, 24)
    m.ammo()
    m.ball((0, 10, 0), (74, 74, 72), orange, 9, 5)
    m.ball((0, 34, 46), (42, 38, 34), gold, 7, 3)
    for s in (-1, 1):
        m.eye((s * 28, -10, 62), 17)
        for k in range(2):
            m.leaf([(s * 56, 4 + k * 22, 0), (s * 100, -26 + k * 34, 0), (s * 128, -74 + k * 52, 0)], 21, (red, gold)[k])
    m.cone((0, 12, 66), (0, 26, 100), 14, '#f7d06a', 5)
    for k in range(3):
        m.leaf([((k - 1) * 14, -54, 0), ((k - 1) * 28, -92, 0), ((k - 1) * 40, -124 + abs(k - 1) * 14, 0)], 17, (gold, red, gold)[k])


@launcher
def crystal_blaster(m):
    """Pink crystals bursting from a gold hilt."""
    cx = m.muzzle[0]
    pink = lambda i, j: ('#f27aa8~wet', '#e14f8b~wet', '#f8a9c6~wet', '#c93a78~wet')[(i * 2 + j) % 4]  # noqa: E731
    m.moving('swell_crystals', cx, 118)
    m.spike((cx, 110, -4), (cx, 0, -4), 25, pink, 6, .62)
    for a, r, w in ((-.5, 78, 17), (.5, 78, 17), (-.95, 88, 18), (.95, 88, 18), (-1.3, 74, 13), (1.3, 74, 13), (-.25, 70, 12), (.28, 66, 12)):
        m.spike((cx + math.sin(a) * 16, 114 - math.cos(a) * 16, 6), (cx + math.sin(a) * r, 114 - math.cos(a) * r, 10 + (r < 75) * 16), w, pink, 6, .6)
    m.part('body')
    def limb(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 30), 128)
        m.spike((X(cx - 26), 132, 0), (X(cx - 116), 140, 2), 19, pink, 6, .4)
        m.spike((X(cx - 98), 136, 0), (X(cx - 178), 178, 0), 16, pink, 6, .35)
    m.both(limb)
    m.part('body')
    for s in (-1, 1):
        m.box((cx + s * 27, 222, 4), (22, 176, 36), GOLD, 5)
        m.tube([(cx + s * 27, 160, 24, 3), (cx + s * 30, 200, 25, 3), (cx + s * 24, 240, 25, 3), (cx + s * 28, 290, 25, 3)], GOLD_DK, 4)
        m.eyelet((cx + s * 40, 214, 8), 10, GOLD_DK, '#b06ad6~wet')
    m.box((cx, 226, 0), (36, 172, 26), '#8a4a2a~wood', 3)
    m.box((cx, 226, 14), (12, 168, 8), '#b06a3c~wood', 2)
    for y, w in ((122, 46), (330, 42), (406, 30)):
        m.plate([(cx - w, y - 18, 22), (cx - 16, y - 8, 28), (cx, y - 36, 30), (cx + 16, y - 8, 28), (cx + w, y - 18, 22), (cx + w * .8, y + 14, 22), (cx, y + 32, 28), (cx - w * .8, y + 14, 22)], 46, GOLD, 4)
    m.eyelet((cx, 120, 32), 16, GOLD_DK, '#f0508e~wet')
    m.eyelet((cx, 330, 32), 13, GOLD_DK, '#f0508e~wet')
    m.spike((cx, 340, 4), (cx, 462, 4), 26, pink, 7, .3)
    m.spike((cx, 408, 4), (cx, 464, 4), 24, pink, 7, .3)
    m.tied(cx - 126, 146)
    m.cradle(258, 40)
    m.ammo()
    m.spike((0, 70, 0), (0, -128, 0), 52, pink, 7, .5)
    for k in range(5):
        a = TAU * k / 5
        m.spike((math.sin(a) * 20, 62, math.cos(a) * 20), (math.sin(a) * 86, -30 + k % 2 * 26, math.cos(a) * 86), 25, pink, 6, .5)
    m.lathe(0, [(56, 0), (56, 46), (78, 50), (92, 36), (94, 0)], GOLD, 10)
    m.eye((-19, -14, 46), 16)
    m.eye((19, -14, 46), 16)


@launcher
def robo_rex(m):
    """A clockwork tyrannosaur, jaws wide, steel arms for a bow."""
    cx = m.muzzle[0]
    steel, steel_dk, brass, tooth = '#7fa3ad~gold', '#567884~gold', '#d08a45~gold', '#fbf3dc'
    m.bow([(cx - 48, 74, -6, 15), (cx - 96, 74, -4, 14), (cx - 140, 102, 0, 12), (cx - 182, 134, 0, 9)], steel, None, 7, True)
    def limb(X, s):  # noqa: E306
        m.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(cx - 48), 74, -6)
        m.side_lathe(72, [(X(cx - 66), 0)] + [(X(cx - 70 - k * 6), 17 if k % 2 else 13) for k in range(7)] + [(X(cx - 112), 0)], brass, 8, -4)
        m.lathe(X(cx - 184), [(118, 0), (118, 11), (130, 13), (142, 13), (146, 0)], brass, 9)
    m.both(limb)
    m.moving('spinz_a', cx - 58, 104, -14)
    m.disc_wheel((cx - 58, 104, -12), 24, 9, brass, GOLD_DK, 8)
    m.moving('spinz_b', cx + 58, 104, -14)
    m.disc_wheel((cx + 58, 104, -12), 24, 9, brass, GOLD_DK, 8)
    m.part('body')
    m.ball((cx, 96, -16), (46, 52, 32), steel_dk, 12, 7)
    m.moving('lid_jaw', cx, 74, -10)
    m.puff([(-46, 50), (-54, 24), (-42, 6), (-22, 0), (22, 0), (42, 6), (54, 24), (46, 50), (28, 64), (-28, 64)], (cx, 4, 10), 30, steel, '#9fc0c8~gold')
    for s in (-1, 1):
        m.ball((cx + s * 27, 28, 38), (13, 10, 8), steel_dk, 8, 4, s * 16)
        m.ball((cx + s * 27, 30, 43), (9, 7, 6), '#ff9a2e', 7, 4)
        m.ball((cx + s * 27, 30, 48), (3, 6, 3), INK, 5, 3)
        m.ball((cx + s * 9, 38, 42), (4, 5, 3), INK, 5, 3)
    for k in range(6):
        x = (k - 2.5) * 14
        m.spike((cx + x, 60 - abs(x) * .1, 32 - abs(x) * .2), (cx + x, 82 - abs(x) * .16, 36 - abs(x) * .2), 7, tooth, 4)
    m.part('body')
    m.ball((cx, 100, 14), (32, 28, 16), '#a8303c', 10, 5)
    m.ball((cx, 112, 26), (17, 11, 12), '#ee6f86', 8, 4)
    m.puff([(-44, 88), (-32, 100), (32, 100), (44, 88), (36, 126), (18, 144), (-18, 144), (-36, 126)], (cx, 0, 14), 26, steel)
    for k in range(5):
        x = (k - 2) * 14
        m.spike((cx + x, 122 - abs(x) * .4, 34), (cx + x, 102 - abs(x) * .4, 40), 7, tooth, 4)
    m.lathe(cx, [(138, 0), (138, 24), (148, 28), (156, 24), (164, 28), (170, 0)], brass, 12)
    m.box((cx, 200, 0), (92, 74, 62), steel, 9)
    m.plate([(cx - 32, 178, 34), (cx + 32, 178, 34), (cx + 38, 200, 36), (cx + 26, 230, 36), (cx - 26, 230, 36), (cx - 38, 200, 36)], 8, '#9fc0c8~gold', 3)
    m.studs([(cx + s * x, y, 37) for s in (-1, 1) for x, y in ((24, 186), (20, 222))], 4, brass)
    for s in (-1, 1):
        m.side_lathe(200, [(cx + s * 44, 0), (cx + s * 44, 20), (cx + s * 52, 24), (cx + s * 60, 20), (cx + s * 62, 0)], brass, 10)
        m.box((cx + s * 25, 334, 0), (22, 200, 42), steel, 5)
        m.box((cx + s * 25, 334, 22), (10, 170, 6), steel_dk, 0)
    m.moving('squash', cx, 424)
    m.spring(cx, 244, 424, 13, 5, 7, brass, 8, 7)
    m.part('body')
    m.box((cx, 438, 0), (58, 36, 42), steel_dk, 6)
    m.tied(cx - 185, 130)
    m.cradle(340, 27)
    m.ammo()
    m.box((0, -24, 0), (138, 92, 124), steel, 16)
    m.box((0, 58, -4), (116, 42, 108), steel_dk, 10)
    for k in range(5):
        x = (k - 2) * 26
        m.spike((x, 20, 56), (x, 46, 62), 13, tooth, 4)
    for s in (-1, 1):
        m.ball((s * 36, -34, 62), (22, 20, 12), brass, 8, 4)
        m.ball((s * 36, -34, 70), (13, 12, 8), '#ffb03a', 7, 4)
        m.ball((s * 36, -34, 76), (5, 8, 4), INK, 5, 3)
    m.spike((0, -66, 0), (0, -110, -10), 18, brass, 5)


@launcher
def thunder_soaker(m):
    """Lightning on a coil over a tank of storm."""
    cx = m.muzzle[0]
    navy, navy_dk, bolt = '#34468c', '#25336a', '#f8cf3a'
    m.lathe(cx, [(0, 0), (4, 14), (30, 17), (36, 21), (40, 0)], bolt, 12)
    m.lathe(cx, [(36, 0), (36, 24), (76, 26), (80, 18), (160, 19), (168, 30), (176, 0)], lambda i, j: navy if i < 3 else '#5d6fb0', 14)
    m.moving('squash', cx, 166)
    m.spring(cx, 88, 164, 27, 5, 5, bolt, 0, 8)
    m.part('body')
    zig = lambda x, y, k: [(x + dx * k, y + dy * k, 28) for dx, dy in ((4, -16), (-9, 3), (-1, 3), (-5, 17), (10, -4), (2, -4))]  # noqa: E731
    m.plate(zig(cx, 56, 1), 6, bolt, 1)
    def fork(X, s):  # noqa: E306
        m.tube([(X(cx - 44), 176, 0, 11), (X(cx - 92), 104, 0, 11)], navy, 8)
        pts = [(cx - 28, 92), (cx - 60, 38), (cx - 70, 70), (cx - 102, 58), (cx - 148, 144), (cx - 108, 100), (cx - 90, 112), (cx - 76, 86)]
        m.plate([(X(x), y, 8) for x, y in pts], 18, bolt, 4)
    m.both(fork)
    m.box((cx + 6, 206, 0), (112, 76, 60), navy, 10)
    for s in (-1, 1):
        m.box((cx + s * 54 + 4, 196, 4), (18, 46, 48), bolt, 4)
    m.gauge(cx + 6, 196, 40, 25, -40, segs=14)
    m.lathe(cx, [(236, 0), (238, 50), (262, 52), (268, 0)], navy_dk, 16)
    pot = m.jar(cx, [(262, 0), (262, 44), (280, 47), (400, 46), (430, 32), (444, 12), (444, 0)], 276, '#f9d94f~wet', '#f0b52c~wet')
    m.moving('swell_storm', cx, 350, 30)
    for x, y, k in ((-14, 300, 1.3), (14, 376, 1.5)):
        m.plate([(px, py, 48) for px, py, _ in zig(cx + x, y, k)], 7, '#fffbe0~wet', 1)
    m.part('body')
    m.collar(cx, 330, 352, 50, navy, 16)
    m.plate([(cx + 22, 262, 44), (cx + 42, 262, 34), (cx + 48, 340, 30), (cx + 28, 340, 44)], 12, navy, 3)
    m.shine(pot, cx - 30, 392, 16, 4, 4)
    m.tied(cx - 96, 80)
    m.cradle(384, 48)
    m.ammo()
    m.ball((-38, 8, 0), (52, 50, 50), '#8a9cd8', 8, 5)
    m.ball((40, 12, 0), (54, 48, 50), '#7587c8', 8, 5)
    m.ball((0, -24, 4), (62, 58, 58), '#a3b2e6', 10, 6)
    m.ball((0, 30, 6), (76, 34, 54), '#8a9cd8', 9, 5)
    m.eye((-22, -16, 58), 16)
    m.eye((22, -16, 58), 16)
    for x in (-36, 30):
        m.plate([(px, py, 22) for px, py, _ in zig(x, 80, 2.4)], 16, bolt, 2)


run()
