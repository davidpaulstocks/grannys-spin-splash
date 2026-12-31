"""Knit Wit, the thief: a round fuzzy spider in eight odd socks, a gold coin tucked under her chin. Run: blender -b --python ha_spider.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

FUZZ, FUZZ_DK, FUZZ_LT, LEG = '#6fc6c0~fur', '#3f8f94~fur', '#a5e8dc~fur', '#3f7f8a'
SOCKS = ('#ff6ba8', '#ffc93c', '#ff8a3d', '#b487f0')
BONES = {
    'body': ((128, 150, 0), (128, 90, 0), None),
    'tail': ((128, 130, -30), (128, 100, -84), 'body'),
    'fore_l': ((90, 134, 18), (40, 170, 50), 'body'),
    'mid_l': ((84, 132, 0), (30, 170, 0), 'body'),
    'back_l': ((90, 130, -18), (40, 170, -50), 'body'),
    'fore_r': ((166, 134, 18), (216, 170, 50), 'body'),
    'mid_r': ((172, 132, 0), (226, 170, 0), 'body'),
    'back_r': ((166, 130, -18), (216, 170, -50), 'body'),
    'coin': ((128, 170, 40), (128, 214, 46), 'body'),
}


def build():
    m = BossModel('ha_spider')
    m.part('body')
    on = m.egg((128, 112, 0), (58, 54, 50), FUZZ, 12, 7)
    m.tufts(on, 26, 20, 20, lambda i, ny: (FUZZ_DK, FUZZ_LT, FUZZ)[i % 3], skip=lambda x, y, z: z > 0.4, lift=0.5)
    eyes(m, 128, 98, 44, 24, 21, tilt=24, white='#fffbe6')
    for s in (-1, 1):  # two spare eyes, half asleep
        m.ball((128 + s * 44, 70, 24), (8, 8, 6), '#fffbe6', 6, 3)
        m.ball((128 + s * 43, 71, 29), (3.6, 4, 2.4), INK, 4, 2)
        fang(m, 128 + s * 9, 134, 47, 10, 13, BONE)
    grin(m, on, 128, 130, 27, 13, 0, 1.4)
    batbow(m, 128, 158, 38, 0.62)
    for k in range(3):  # a bobble hat, her own work
        y, r = (72, 62, 52)[k], (40, 36, 28)[k]
        m.tube([(128 + math.sin(TAU * j / 9) * r, y - 6, math.cos(TAU * j / 9) * r * .9 - 4, 8.5) for j in range(9)], (SOCKS[0], '#fff4da', SOCKS[0])[k], 4, 1.0, True)
    m.ball((128, 46, -4), (24, 13, 22), SOCKS[0], 9, 4)
    m.ball((128, 28, -4), (13, 12, 13), '#fff4da~fur', 8, 5)
    m.part('tail')
    b = m.egg((128, 112, -66), (44, 42, 42), FUZZ_DK, 9, 6)
    for i, (x, y) in enumerate(((-14, -22), (14, -22), (-20, 4), (20, 4))):
        m.ball((128 + x, 112 + y, -66 - math.sqrt(1 - (x / 44) ** 2 - (y / 42) ** 2) * 41), (7, 7, 4), SOCKS[i], 6, 3)
    m.part('coin')
    c = [(128 + math.sin(TAU * j / 14) * 24, 196 - math.cos(TAU * j / 14) * 24, 48) for j in range(14)]
    m.plate(c[::-1], 9, BRASS, 0)
    m.ball((128, 196, 46), (16, 16, 6), '#ffe08a~gold', 10, 3)
    for s in (-1, 1):  # two little hands holding it
        m.tube([(128 + s * 26, 158, 34, 5), (128 + s * 34, 180, 46, 4.4), (128 + s * 23, 194, 52, 4)], LEG, 5)
        m.ball((128 + s * 21, 195, 53), (7, 7, 6), SOCKS[2 if s < 0 else 3], 5, 3)
    for s, side in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        for k, (n, z0, z1, wide) in enumerate((('fore', 20, 62, 82), ('mid', 0, 4, 104), ('back', -18, -58, 84))):
            m.part(f'{n}_{side}')
            m.tube(spline([(X(44), 128, z0, 7), (X(70 + k * 4), 92 - k * 5, (z0 + z1) * .5, 6.4), (X(wide), 146, z1 * .85, 6), (X(wide + 6), 206, z1, 5.6)], 3), LEG, 4)
            sock = SOCKS[(k * 2 + (s > 0)) % 4]
            m.tube([(X(wide + 2), 178, z1 * .93, 9.4), (X(wide + 6), 212, z1, 9), (X(wide + 7), 226, z1 + 3, 9.4)], lambda i, j, c=sock: '#fff4da' if i == 1 else c, 5)
            m.ball((X(wide + 9), 230, z1 + 11), (10, 8, 15), sock, 6, 3)
    return m


def scuttle(p, busy):
    k = (0.12, 1.0, 0.4)[busy]
    out = dict(coin=(bend(2 * p, 8 * k + 3), 0, bend(p, 8)), tail=(bend(2 * p, 6), 0, bend(p, 8)))
    for i, n in enumerate(('fore', 'mid', 'back')):
        for s, side in ((1, 'l'), (-1, 'r')):
            o = (i * .33 + (0.5 if s < 0 else 0))
            out[f'{n}_{side}'] = (bend(2 * p, 26 * k, o), s * (6 * k + 12 * k * max(0.0, bend(2 * p, 1, o + .25))), 0)
    return out


FLY = dict(fore_l=(0, 34, 0), fore_r=(0, -34, 0), mid_l=(0, 46, 0), mid_r=(0, -46, 0), back_l=(0, 34, 0), back_r=(0, -34, 0), coin=(-30, 0, 0), tail=(-20, 0, 0))
CURL = dict(fore_l=(0, -30, 0), fore_r=(0, 30, 0), mid_l=(0, -40, 0), mid_r=(0, 40, 0), back_l=(0, -30, 0), back_r=(0, 30, 0))


def held(name):
    return {'hit': FLY, 'fall': CURL, 'wind': dict(fore_l=(-20, 60, 0), fore_r=(-20, -60, 0)), 'out': dict(fore_l=(-60, 10, 0), fore_r=(-60, -10, 0), coin=(30, 0, 0))}.get(name, {})


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=3, lean=3, own=scuttle, extra=held, over_the_top=0.8, throw=(
        dict(body=(-18, 0, 0, 0, 0, 3)), dict(body=(20, 0, 0, 0, -5, 0)))))
