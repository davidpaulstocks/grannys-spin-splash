"""Joker, the flyer: a clownfish with a painted smile and a red nose that is not a joke. Run: blender -b --python se_clown.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

OR, OR_D, WH, BAND, FIN, FIN_D = '#ff7a1c~wet', '#e2560f~wet', '#fffaf0~wet', '#2a2c48', '#ffa04a~wet', '#2f3050'
BONES = {
    'body': ((128, 132, -40), (128, 90, -40), None),
    'top': ((128, 86, -10), (128, 40, -20), 'body'),
    'tie': ((128, 78, 34), (128, 40, 36), 'body'),
    'jaw': ((128, 150, 40), (128, 158, 70), 'body'),
    'arm_l': ((86, 142, 0), (30, 160, -10), 'body'),
    'arm_r': ((170, 142, 0), (226, 160, -10), 'body'),
    'tail': ((128, 132, -76), (128, 132, -118), 'body'),
    'leg_l': ((112, 176, -8), (106, 204, -20), 'body'),
    'leg_r': ((144, 176, -8), (150, 204, -20), 'body'),
}


def build():
    m = BossModel('se_clown')
    m.part('body')
    # Bands from tail to face: (z, half width, half height, colour of the band that starts here).
    rows = [(-92, 9, 14, OR), (-74, 17, 24, BAND), (-70, 19, 26, WH), (-60, 24, 32, BAND), (-56, 26, 34, OR), (-38, 38, 46, OR), (-20, 50, 57, OR), (-6, 57, 63, BAND), (0, 59.5, 65, WH), (22, 58, 62, WH), (30, 53, 57, BAND), (35, 49, 53, OR), (50, 36, 40, OR)]
    n = 14
    m.rings([[(128, 132, -96)], *[[(128 + math.sin(TAU * j / n) * w, 132 + math.cos(TAU * j / n) * h, z) for j in range(n)] for z, w, h, _ in rows], [(128, 134, 72)]],
            lambda i, j: rows[max(0, min(len(rows) - 1, i - 1))][3])
    face = m.egg((128, 136, 28), (43, 45, 47), OR, 13, 7)
    m.ball((128, 156, 44), (33, 20, 27), WH, 11, 5)
    eyes(m, 128, 114, 62, 21, 18, tilt=24)
    m.ball((128, 134, 76), (11, 10, 9), '#e8232f', 9, 5)
    m.ball((124, 130, 84), (3, 2.6, 2), '#ffb3b8', 5, 3)
    m.tube([(128 + x, 150 + 9 * (1 - (x / 28) ** 2), 70 - abs(x) * .55, 3.6) for x in (-30, -20, -8, 8, 20, 30)], '#d3202e', 5)
    fangs(m, 128, 156, 73, 30, 4, 8, 3)
    m.part('top')
    web(m, *fan((128, 104, -14), -76, 62, 26, lambda t: 74 - 26 * abs(t - .35), 8, 'zy', 1.15), OR, FIN, 4, 0.12)
    web(m, *fan((128, 104, -14), -78, 64, 66, lambda t: 80 - 26 * abs(t - .35), 8, 'zy', 1.15), FIN_D, None, 5)
    m.part('tie')
    lure(m, 128, 78, 34, 0.95, -1, 1.0)
    m.part('tail')
    web(m, *fan((128, 132, -76), -160, -20, 12, 58, 8, 'zy'), OR, WH, 5, 0.16)
    web(m, *fan((128, 132, -76), -160, -20, 52, 62, 8, 'zy'), FIN_D, None, 6)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{k}')
        f = lambda t: 58 - 14 * abs(t - .5)
        a, b = fan((128 + s * 50, 144, -2), s * 62, s * 138, 8, f, 6)
        web(m, a, b, OR, FIN, 5, 0.14)
        a, b = fan((128 + s * 50, 144, -2), s * 62, s * 138, 50, lambda t: f(t) + 5, 6)
        web(m, a, b, FIN_D, None, 6)
        m.part(f'leg_{k}')
        web(m, *fan((128 + s * 16, 186, 0), s * 140, s * 200, 4, 34, 4), OR_D, FIN, 5, 0.1)
    return m


def swim(p, busy):
    k = (0.7, 1.3, 1.0)[busy]
    return dict(body=(0, 0, bend(p, 5 * k)), tail=(0, 0, bend(2 * p, 34 * k)), top=(0, 0, bend(2 * p, 6 * k, .2)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=34, own=swim, tail=4))
