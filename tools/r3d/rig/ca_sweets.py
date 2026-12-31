"""Big Sticky, the Bunch's miniboss: a paper bag of travel sweets as big as the back seat, with lollies for fists. Run: blender -b --python ca_sweets.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

BAG, BAG_DK, BAG_LT, IN = '#e9d3a8', '#c5a874', '#f8ead0', '#8a6a48'
SWEETS = ('#ff6fa5~wet', '#5cc4f2~wet', '#ff9a3c~wet', '#6fd68f~wet', '#ffd23f~wet', '#b483ee~wet')
BONES = {
    'body': ((128, 218, 0), (128, 130, 0), None),
    'top': ((128, 112, -46), (128, 80, 0), 'body'),
    'heap': ((128, 104, 0), (128, 60, 0), 'body'),
    'lick': ((128, 158, 52), (128, 196, 76), 'body'),
    'arm_l': ((52, 144, 14), (16, 186, 30), 'body'),
    'arm_r': ((204, 144, 14), (240, 186, 30), 'body'),
    'tie': ((128, 198, 54), (128, 234, 58), 'body'),
    **feet(36, 214),
}


def wrapped(m, x, y, z, r, colour, turn=0.0, band=None):
    """A boiled sweet in a twist of paper."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    m.ball((x, y, z), (r * 1.1, r, r), colour, 7, 4)
    if band:
        m.tube([(x - s * r * k + c * r * .2, y + c * r * k + s * r * .2, z + r * 1.02 * math.sqrt(max(0, 1 - k * k)), r * .2) for k in (-.8, 0, .8)], band, 3)
    for k in (-1, 1):
        a = Vector((x + c * k * r * 0.9, y + s * k * r * 0.9, z))
        b = Vector((x + c * k * r * 1.95, y + s * k * r * 1.95, z))
        n = Vector((-s, c, 0)) * r * 0.75
        t = Vector((0, 0, r * 0.22))
        m.raw([tuple(a + t), tuple(b + n + t), tuple(b + t * 2.4), tuple(b - n + t), tuple(a - t), tuple(b + n - t), tuple(b - n - t)],
              [(0, 1, 2), (0, 2, 3), (4, 6, 5), (0, 4, 5, 1), (0, 3, 6, 4), (1, 5, 6, 3, 2)], colour)


def torn(m, y, up, w, d, n, colour, thick=5):
    """The torn rim of the bag: a wall of points round a square mouth."""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n + math.pi / n
        c, s = math.cos(a), math.sin(a)
        k = 1 / max(abs(c), abs(s))
        pts.append((c * k, s * k))
    v, f = [], []
    for i, (c, s) in enumerate(pts):
        t = up * (1.0 if i % 2 else 0.35)
        v += [(128 + c * w, y, s * d), (128 + c * w, y - t, s * d), (128 + c * (w - thick), y, s * (d - thick)), (128 + c * (w - thick), y - t, s * (d - thick))]
    for i in range(n):
        a, b = 4 * i, 4 * ((i + 1) % n)
        f += [(a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2), (a + 1, b + 1, b + 3, a + 3), (a, a + 2, b + 2, b)]
    m.raw(v, f, colour)


def build():
    m = RigModel('ca_sweets')
    m.part('body')
    # The bag: a square paper sack, its folds down the sides, a red-and-white stripe round its foot.
    m.solid([(60, 110, 48), (196, 110, 48), (196, 110, -48), (60, 110, -48), (54, 214, 54), (202, 214, 54), (202, 214, -54), (54, 214, -54)],
            [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], lambda n: IN if n[1] > .7 else BAG_DK if abs(n[0]) > .7 else BAG, 5)
    torn(m, 113, 22, 69, 49, 16, BAG_LT)
    for k in range(9):
        x = 62 + k * 16.5
        m.disc([(x - 5.5, 204, 55.6), (x + 5.5, 204, 55.6), (x + 5.5, 213, 56), (x - 5.5, 213, 56)], '#e8505a')
    for s in (-1, 1):
        for a, b in (((200, 112, 0), (206, 160, 14)), ((206, 160, 14), (206, 212, 0))):
            m.tube([(128 + s * (a[0] - 128), a[1], a[2], 1.6), (128 + s * (b[0] - 131), b[1], b[2], 1.6)], BAG_DK, 3)
    # His face on the front: eyes and a mouth stuck half shut with toffee.
    eyes(m, 128, 138, 52, 30, 21, tilt=24)
    maw(m, 128, 176, 53, 46, 17, 7, False)
    for x in (100, 146):
        m.tube([(x, 164, 59, 4), (x + 3, 176, 61, 2.4), (x + 1, 188, 59, 4)], '#c07a34~wet', 5)
    m.part('lick')
    m.box((132, 188, 66), (26, 26, 9), TONGUE, 4, (-24, 0, 0))
    m.part('heap')
    at = ((96, 98, 18, 18, 0, -20), (132, 92, 24, 20, 1, 12), (166, 98, 14, 18, 2, 40), (112, 80, -6, 19, 4, 70), (150, 78, -2, 19, 3, -30), (130, 62, 8, 17, 5, 15), (84, 90, -16, 17, 1, 40), (176, 88, -18, 17, 0, 0))
    for x, y, z, r, c, t in at:
        wrapped(m, x, y, z, r, SWEETS[c], t, WHITE if c in (0, 2, 5) else None)
    m.part('top')
    # A paper flap at the back that claps.
    m.plate([(66, 116, -42), (190, 116, -42), (186, 62, -52), (158, 48, -54), (128, 60, -52), (98, 46, -54), (70, 62, -52)], 7, BAG_LT, 1.5)
    m.part('tie')
    bow(m, 128, 202, 58, 1.15)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(72), 144, 12, 10), (X(98), 158, 22, 9), (X(106), 178, 32, 9)], WHITE, 7)
        # A lolly for each fist, a spiral round its face.
        c = Vector((X(110), 188, 38))
        m.ball(tuple(c), (27, 27, 13), SWEETS[0 if s < 0 else 1], 11, 4)
        pts = []
        for i in range(13):
            a = i / 12 * math.pi * 3.6
            r = 24 * (0.08 + 0.86 * i / 12)
            pts.append((c.x + math.cos(a) * r, c.y + math.sin(a) * r, c.z + 13 * math.sqrt(max(0.02, 1 - (r / 27) ** 2)) + 0.6, 2.6))
        m.tube(pts, WHITE, 3)
    legs(m, 36, 212, 0, '#e8505a', '#4b5170~leather', 15, 1.45)
    return m


def rattle(p, busy):
    k = (1, 2, 1.6)[busy]
    return dict(heap=(bend(2 * p, 3 * k), bend(p, 4 * k), bend(p, 6 * k), 0, 0, k * abs(bend(2 * p, 1.4))), lick=(-6 + bend(2 * p, 9 * k), 0, bend(p, 9 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=20, up=4, lean=5, stride=30, arms=30, own=rattle, over_the_top=0.6))
