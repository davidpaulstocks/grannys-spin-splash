"""The Great Grump, the mini-boss: a pyramid that got up, its lower steps a mouth, a gold cap on and a palm still growing on one shoulder. Run: blender -b --python de_pyramid.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

ROCK, ROCK_D, ROCK_L, MOSS = '#f0a25e', '#c46f45', '#ffc98a', '#2f9e6a~fur'
BONES = {
    'body': ((128, 222, 0), (128, 190, 0), None),
    'top': ((128, 158, -60), (128, 80, 0), 'body'),
    'cap': ((128, 58, 0), (128, 20, 0), 'top'),
    'palm': ((192, 126, -10), (200, 60, -10), 'top'),
    'tongue': ((128, 184, 0), (128, 190, 80), 'body'),
    'tie': ((128, 204, 76), (128, 236, 78), 'body'),
    'arm_l': ((34, 182, 10), (14, 212, 40), 'body'),
    'arm_r': ((222, 182, 10), (242, 212, 40), 'body'),
    'leg_l': ((92, 224, 0), (90, 244, 10), 'body'),
    'leg_r': ((164, 224, 0), (166, 244, 10), 'body'),
}


def step(m, y, h, w, seed):
    """One course of the pyramid: a slab, its front cut in blocks of three colours, one of them slipped."""
    m.box((128, y + h / 2, 0), (w * 2, h, w * 1.7), ROCK_D, 0)
    n = max(3, round(w / 13))
    for i in range(n):
        x = 128 + ((i + 0.5) / n * 2 - 1) * w
        q = (i * 7 + seed * 3) % 5
        m.box((x, y + h / 2, w * 0.85 + (1.5 if q else 4)), (w * 2 / n - 2.6, h - 3, 5), (ROCK_L, ROCK, ROCK, ROCK_L, ROCK)[q], 0, (0, 0, 3 if q == 0 else 0))


def build():
    m = RigModel('de_pyramid')
    m.part('body')
    step(m, 206, 22, 98, 1)
    step(m, 188, 19, 92, 2)
    m.box((128, 186, 2), (170, 5, 142), DARK, 0)
    for i in range(7):
        x = 128 + (i - 3) * 23
        m.box((x, 180, 74), (17, 17, 11), '#fff1cf' if i != 5 else SUN, 0, (0, 0, (i % 3 - 1) * 5))
    m.part('tongue')
    m.tube([(128, 183, -10, 34), (128, 181, 40, 36), (128, 188, 76, 30), (128, 202, 88, 10)], TONGUE_, 9, 0.22)
    m.part('tie')
    bib(m, 128, 200, 84, 50, 40, 0.0)
    m.part('top')
    m.box((128, 157, 2), (164, 4, 136), DARK, 0)
    step(m, 136, 20, 86, 3)
    step(m, 116, 20, 70, 4)
    step(m, 96, 20, 54, 5)
    step(m, 76, 20, 39, 6)
    step(m, 58, 18, 26, 7)
    for i in range(7):
        x = 128 + (i - 3) * 21
        m.box((x, 163, 70), (15, 15, 11), '#fff1cf', 2, (0, 0, (1 - i % 3) * 5))
    # Two windows for eyes, set in dark sockets, a stone lintel of a brow each.
    for s in (-1, 1):
        m.ball((128 + s * 30, 116, 62), (26, 24, 9), ROCK_D, 10, 4)
    eyes(m, 128, 116, 66, 30, 22, look=(0, 3), tilt=24, white='#fff7c9')
    m.box((128, 128, 72), (17, 26, 14), ROCK, 3)
    m.part('cap')
    m.solid([(94, 60, 30), (162, 60, 30), (162, 60, -30), (94, 60, -30), (128, 12, 0), (128, 60, 0)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 5, 1), (1, 5, 2), (2, 5, 3), (3, 5, 0)], SUN, 0)
    m.box((128, 60, 0), (74, 8, 66), SUN_D, 2)
    m.ball((128, 44, 17), (8, 7, 4), CORAL, 8, 4)
    m.part('palm')
    m.tube([(196, 134, 10, 7), (202, 112, 8, 6), (212, 92, 8, 5)], lambda i, j: CLAY_D if i % 2 else CLAY, 6)
    for k in range(5):
        a = TAU * k / 5 + 0.3
        m.tube([(212, 90, 8, 3), (212 + math.sin(a) * 17, 82, 8 + math.cos(a) * 17, 7), (212 + math.sin(a) * 33, 97, 8 + math.cos(a) * 33, 1.4)], MOSS if k % 2 else '#4cc07a~fur', 4, 0.35)
    for k in range(2):
        m.ball((209 + k * 9, 97, 15), (4.6, 4.6, 4.6), CLAY_D, 5, 3)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        m.box((128 + s * 101, 194, 16), (18, 26, 22), ROCK_D, 0, (0, 0, -s * 20))
        m.box((128 + s * 107, 215, 34), (34, 30, 32), ROCK, 4, (0, 0, -s * 6))
        for k in range(3):
            m.box((128 + s * 107 + (k - 1) * 11, 219, 52), (9, 17, 9), ROCK_L, 0)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.box((128 + s * 36, 232, 0), (34, 14, 36), ROCK_D, 0)
        m.box((128 + s * 37, 242, 14), (44, 14, 62), ROCK, 3)
    return m


def rumble(p, busy):
    k = (1, 2.4, 1.6)[busy]
    return dict(cap=(0, bend(p, 4 * k), 0, 0, 0, abs(bend(2 * p, 2 * k))), palm=(bend(2 * p, 6), bend(p, 7 * k, .2), 0), tongue=(-4 + bend(2 * p, 5), 0, bend(p, 8)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=17, up=5, lean=2, stride=26, arms=30, own=rumble, over_the_top=0.45))
