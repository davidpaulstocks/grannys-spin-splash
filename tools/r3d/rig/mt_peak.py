"""Mount Grumble, the miniboss: a small mountain that got up. Snow for hair with a flag stuck in it, pines on his shoulders, a cave for a mouth and a boulder
for each fist. Run: blender -b --python mt_peak.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

PINE, PINE_DK, TURF = '#3f9a63', '#28704f', '#7cc25a'
BONES = {
    'body': ((128, 216, 0), (128, 140, 0), None),
    'jaw': ((128, 176, 30), (128, 200, 84), 'body'),
    'top': ((128, 62, 0), (128, 14, 0), 'body'),
    'tail': ((134, 16, 0), (134, -30, 0), 'top'),
    'arm_l': ((58, 128, 8), (20, 176, 34), 'body'),
    'arm_r': ((198, 128, 8), (236, 176, 34), 'body'),
    'leg_l': ((96, 212, 0), (90, 242, 8), 'body'),
    'leg_r': ((160, 212, 0), (166, 242, 8), 'body'),
}
N = 9
JAG = (1.06, 0.9, 1.1, 0.94, 1.04, 0.88, 1.08, 0.96, 0.92)


def crag(y, r, z=0.0, d=0.8, push=0, cx=128):
    """A ring of a crag: no two corners stand out alike."""
    return [(cx + math.sin(TAU * (j + .5) / N) * r * JAG[(j + push) % N], y + 5 * (JAG[(j * 2 + push) % N] - 1) * 10, z + math.cos(TAU * (j + .5) / N) * r * d * JAG[(j + push) % N]) for j in range(N)]


def pine(m, x, y, z, k=1.0, lean=0):
    m.tube([(x, y, z, 3.4 * k), (x + lean, y - 14 * k, z, 3 * k)], WOOD_DK, 5)
    for i in range(3):
        w, b = (17 - i * 4.4) * k, y - (8 + i * 13) * k
        X = x + lean * (0.4 + i * 0.4)
        m.rings([[(X, b + 1, z)], [(X + math.sin(TAU * j / 7) * w, b, z + math.cos(TAU * j / 7) * w) for j in range(7)], [(X + lean * .3, b - 20 * k, z)]], lambda a, j: PINE_DK if a == 0 or j % 3 == 0 else PINE)


def build():
    m = BossModel('mt_peak')
    m.part('body')
    tone = lambda i, j: (ROCK_LT, ROCK, ROCK_DK)[(i * 2 + j * 5) % 3] if i < 5 else TURF
    m.rings([[(128, 52, 0)], crag(58, 30), crag(92, 52, 2, 0.85, 1), crag(130, 72, 4, 0.8, 2), crag(172, 80, 6, 0.78, 3), crag(204, 82, 6, 0.8, 4), crag(220, 66, 4, 0.8, 4), [(128, 222, 0)]], tone)
    face = type('F', (), {'front': lambda s, x, y, out=0.0: (x, y, 54 + (y - 100) * 0.16 - abs(x - 128) * 0.14 + out)})()
    m.ball((128, 112, 34), (56, 26, 28), ROCK_LT, 10, 5)  # a ledge of a brow, the eyes under it
    eyes(m, 128, 122, 62, 27, 21, tilt=24, white='#fff6c8')
    m.tube(spline([(128, 126, 62, 11), (128, 142, 78, 14), (128, 152, 74, 12)], 3), ROCK, 6)  # a nose of rock
    m.ball((128, 176, 56), (47, 22, 24), DARK, 11, 5)
    for i in range(6):  # icicles over the cave
        x = 128 + (i - 2.5) * 15
        spike(m, (x, 158 + abs(i - 2.5) * 3, 80 - abs(i - 2.5) * 4), (x, 181 - (i % 2) * 6, 83 - abs(i - 2.5) * 4), 9, ICE if i % 2 else FROST, 5)
    scrap(m, 128, 214, 4, 76, 34, 0.86, 0.6, 1.5)
    m.part('jaw')
    m.ball((128, 198, 52), (54, 15, 34), ROCK, 10, 4)
    m.ball((128, 189, 60), (36, 7, 26), '#f58a9c', 8, 3)
    for i in range(5):
        x = 128 + (i - 2) * 18
        fang(m, x, 192, 82 - abs(i - 2) * 4, 15, -15 - (i % 2) * 4, ROCK_LT, 9)
    m.part('top')  # the snow, run down like a pudding basin haircut
    snowcap(m, 128, 76, 0, 46, 70, SNOW, 12, 0.88, 0.5)
    snowcap(m, 160, 74, -8, 19, 34, SNOW, 8, 1.0, 0.5)
    m.ball((112, 34, 20), (13, 10, 10), SNOW, 7, 4)
    m.part('tail')  # somebody's flag
    m.tube([(134, 8, 0, 2.8), (134, -36, 0, 2.8)], WOOD_DK, 5)
    m.plate([(136, -36, 2), (168, -28, 2), (136, -15, 2)], 4, RED, 0)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part('body')
        m.ball((X(68), 116, -4), (22, 13, 22), TURF, 7, 4)
        pine(m, X(70), 110, 2, 1.2 if s > 0 else 0.95, s * 4)
        if s < 0:
            pine(m, X(52), 104, -18, 1.1, -2)
        m.part(f'arm_{n}')  # boulders on a string of stones
        for k, (d, y, z, r) in enumerate(((74, 136, 8, 14), (90, 154, 20, 13))):
            m.ball((X(d), y, z), r, (ROCK, ROCK_DK)[k], 6, 4)
        c = (X(104), 184, 36)
        m.rings([[(c[0], c[1] - 27, c[2])], *[[(c[0] + math.sin(TAU * j / 7 + k) * r * JAG[(j + k) % N], c[1] + y, c[2] + math.cos(TAU * j / 7 + k) * r * JAG[(j + k) % N]) for j in range(7)] for k, (y, r) in enumerate(((-17, 20), (2, 28), (18, 21)))], [(c[0], c[1] + 26, c[2])]],
                lambda i, j: (ROCK_LT, ROCK, ROCK_DK)[(i + j) % 3])
        snowcap(m, c[0], c[1] - 14, c[2], 19, 15, SNOW, 7)
        m.part(f'leg_{n}')
        m.rings([[(X(34), 204, 4)], *[[(X(34) + math.sin(TAU * j / 7) * r, y, 6 + math.cos(TAU * j / 7) * r * 1.15) for j in range(7)] for y, r in ((208, 21), (232, 25), (246, 30))], [(X(34), 248, 6)]], lambda i, j: TURF if i == 2 and j % 2 else ROCK_DK)
    return m


def rumble(p, busy):
    k = (0.7, 1.2, 1.4)[busy]
    return dict(jaw=(3 + bend(2 * p, 7 * k), 0, 0), tail=(0, bend(2 * p, 12 * k), 0), top=(0, bend(p, 3 * k), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=3, stride=24, arms=20, own=rumble, over_the_top=0.5, throw=(
        dict(body=(-14, 0, 14), arm_r=(-30, -110, 0), arm_l=(0, 34, 0), top=(-8, 0, 0), jaw=(16, 0, 0)),
        dict(body=(20, 0, -16, 0, -3, 0), arm_r=(70, 10, 0), arm_l=(20, 0, 0), top=(8, 0, 0), jaw=(24, 0, 0)))))
