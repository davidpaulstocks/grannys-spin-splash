"""Drip Dagger, the shooter: an icicle that fell off the hut and landed on its point, and has bounced on it ever since. Run: blender -b --python an_icicle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 238, 0), (128, 120, 0), None),
    'top': ((128, 86, 0), (128, 40, 0), 'body'),
    'jaw': ((128, 130, 30), (128, 144, 52), 'body'),
    'arm_l': ((78, 104, 6), (34, 134, 22), 'body'),
    'arm_r': ((178, 104, 6), (222, 134, 22), 'body'),
    'tie': ((128, 156, 24), (128, 186, 30), 'body'),
}
DEEP = '#1f64a8~wet'


def shard(m, x, y0, y1, z, r, n=7, lean=0.0, cols=(ICE, ICE_DK, ICE_LT)):
    """An icicle hanging from y0 to its point at y1, waisted where it dripped and froze again."""
    rows = []
    for t, k in ((0, 1), (.16, 1.02), (.3, .8), (.4, .84), (.58, .56), (.68, .58), (.86, .28)):
        rows.append([(x + lean * t + math.sin(TAU * j / n) * r * k, y0 + (y1 - y0) * t, z + math.cos(TAU * j / n) * r * k * .92) for j in range(n)])
    m.rings([*rows, [(x + lean, y1, z)]], lambda i, j: cols[2] if j in (0, n - 1) and i != 2 else (cols[1] if i in (2, 4) or j in (3, 4) else cols[0]))


def build():
    m = BossModel('an_icicle')
    m.part('body')
    shard(m, 128, 62, 240, 0, 55, 10)
    shard(m, 88, 74, 168, -14, 23, 6, -8, (ICE_DK, DEEP, ICE))
    shard(m, 170, 74, 184, -14, 24, 6, 8, (ICE_DK, DEEP, ICE))
    eyes(m, 128, 100, 48, 22, 19, tilt=26)
    m.ball((128, 134, 42), (28, 14, 9), MAW_, 11, 5)
    fangs(m, 128, 124, 50, 48, 5, 15, 4, SNOW_)
    m.part('jaw')
    m.tube([(100, 132, 34, 5), (114, 145, 43, 6.6), (128, 148, 46, 7), (142, 145, 43, 6.6), (156, 132, 34, 5)], ICE_LT, 6)
    m.part('top')  # the snow it hung from, still on its head
    for x, y, z, r in ((86, 66, 0, 24), (112, 56, 14, 26), (144, 56, 12, 27), (172, 66, 0, 23), (128, 54, -16, 30)):
        m.ball((x, y, z), (r, r * .72, r), SNOW_, 9, 5)
    cap(m, 134, 38, 4, 1.16, 12)
    m.part('tie')
    scarf(m, 128, 160, 0, 32, 0.85, 0.92)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(48), 106, 6, 11), (X(74), 118, 14, 9)], ICE_DK, 6)
        m.ball((X(80), 120, 18), 13, ICE, 7, 4)
        # a fistful of small icicles, points down, ready to throw
        for d in (-1, 0, 1):
            spike(m, (X(80 + d * 8), 126, 24), (X(84 + d * 15), 166 - abs(d) * 9, 34), 6.4, ICE_LT if d else ICE, 5)
    return m


def pogo(p, busy):
    return dict(jaw=(5 + bend(2 * p, 7), 0, 0), body=(0, bend(p, (6, 12, 14)[busy]), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=11, lean=5, arms=10, snap=5, own=pogo, over_the_top=0.7, throw=(
        dict(body=(-16, 0, 16), arm_r=(-20, -150, 0), arm_l=(0, 40, 0), jaw=(16, 0, 0)),
        dict(body=(20, 0, -16, 0, -3, 2), arm_r=(70, -20, 0), arm_l=(30, 10, 0), jaw=(8, 0, 0)))))
