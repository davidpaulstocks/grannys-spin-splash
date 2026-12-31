"""Huff, the sneak: a pufferfish holding its breath. Its cheeks and its spikes swell when it is cross, which is always. Run: blender -b --python se_puffer.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

TOP, SPOT, BELLY, SPINE, FIN, FIN_L, LIP = '#ff9a2e~wet', '#e2661a~wet', '#fff0cf~wet', '#fff0cf', '#f2701c~wet', '#ffb765~wet', '#ff6f6f~wet'
BONES = {
    'body': ((128, 132, 0), (128, 70, 0), None),
    'top': ((128, 100, -10), (128, 50, -14), 'body'),
    'tie': ((128, 60, 20), (128, 22, 24), 'body'),
    'cheek_l': ((76, 150, 30), (40, 160, 40), 'body'),
    'cheek_r': ((180, 150, 30), (216, 160, 40), 'body'),
    'arm_l': ((58, 128, 4), (16, 122, -6), 'body'),
    'arm_r': ((198, 128, 4), (240, 122, -6), 'body'),
    'tail': ((160, 120, -56), (206, 96, -78), 'body'),
}
C, R = Vector((128, 136, 0)), (76, 70, 64)


def build():
    m = BossModel('se_puffer')
    m.part('body')
    rows = [(C.y - math.cos(k * math.pi / 10) * R[1], math.sin(k * math.pi / 10) * R[0]) for k in range(11)]
    on = m.lathe(128, rows, lambda i, j: TOP if i < 5 else BELLY, 18, 0, R[2] / R[0])
    f = type('F', (), {'front': lambda s, x, y, out=0.0: on.front(x, y, -out)})()
    for x, y, r in ((84, 92, 9), (106, 76, 7), (150, 74, 8), (176, 96, 8), (128, 82, 5)):
        m.ball(f.front(x, y, -1), (r, r * .8, 4), SPOT, 7, 3)
    eyes(m, 128, 112, 56, 34, 21, tilt=22)
    # Lips blown out in a pout.
    m.tube([(128 + math.sin(a) * 15, 154 - math.cos(a) * 10, 65, 6.4) for a in (TAU * j / 10 for j in range(10))], LIP, 6, 1.0, True)
    m.ball((128, 154, 61), (11, 7, 5), '#6b1c38', 7, 3)
    m.box((128, 150, 66), (12, 6, 4), '#fff6dc', 0)
    for k in range(54):
        y = 1 - (k + 0.5) / 54 * 2
        a = k * 2.39996 + .5
        d = Vector((math.sin(a) * math.sqrt(1 - y * y), -y, math.cos(a) * math.sqrt(1 - y * y)))
        if d.z > 0.45 and -0.62 < d.y < 0.5 and abs(d.x) < .8 or abs(d.y) < .3 and abs(d.x) > .8 or d.z < -.75:
            continue
        m.part('top' if d.y < -.25 else 'body')
        on_ = Vector((d.x * R[0], d.y * R[1], d.z * R[2]))
        spike(m, tuple(C + on_ * .95), tuple(C + on_ * 1.0 + d * 19), 6.4, SPINE if d.y > 0 else FIN_L, 4)
    m.part('tie')
    lure(m, 128, 64, 18, 1.0, -1, 0.75)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'cheek_{k}')
        m.ball((128 + s * 48, 150, 38), (25, 21, 22), '#ffc27a~wet', 9, 5)
        m.ball((128 + s * 51, 148, 56), (10, 7, 6), '#ff8a7a', 6, 3)
        m.part(f'arm_{k}')
        web(m, *fan((128 + s * 68, 132, 4), s * 52, s * 128, 6, lambda t: 46 - 8 * abs(t - .5), 6), FIN, FIN_L, 5, 0.16)
    m.part('tail')
    m.tube([(150, 126, -48, 18), (172, 116, -62, 11)], TOP, 7)
    a, b = fan((170, 116, -62), 20, 124, 6, lambda t: 50 - 8 * abs(t - .5), 6)
    web(m, a, b, FIN, FIN_L, 5, 0.16)
    return m


def breath(p, busy):
    k = (1.0, 1.4, 0.8)[busy]
    puff = 2.4 * k * max(0.0, bend(p, 1))
    return dict(cheek_l=(0, 0, 0, -puff, -puff * .5, 0), cheek_r=(0, 0, 0, puff, -puff * .5, 0), tail=(0, 0, bend(2 * p, 26 * k)), top=(0, 0, 0, 0, 0, puff * .7))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=40, own=breath, tail=4))
