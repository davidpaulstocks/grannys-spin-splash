"""Cherry Bomb: a hard red cricket ball in a temper, its seam round its brow like a headband, off the pitch in great leaps. 6 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

C, R = (128, 122, 0), 82.0
BONES = {
    'body': ((128, 206, 0), (128, 160, 0), None),
    'ball': ((128, 122, 0), (128, 64, 0), 'body'),
    'arm_l': ((54, 132, 10), (28, 168, 24), 'body'),
    'arm_r': ((202, 132, 10), (228, 168, 24), 'body'),
    'leg_l': ((102, 194, 0), (96, 240, 14), 'body'),
    'leg_r': ((154, 194, 0), (160, 240, 14), 'body'),
}


def build():
    m = BossModel('cr_ball')
    m.part('ball')
    on = m.egg(C, (R, R, R), lambda i, j: CHERRY, 16, 10)
    n = Vector((0.2, 0.74, 0.64)).normalized()
    u = n.cross(Vector((1, 0, 0))).normalized()
    w = n.cross(u)

    def ring(up, r):
        k = math.sqrt(max(0.0, 1 - (up / R) ** 2))
        return [(*(Vector(C) - n * up + (u * math.cos(a) + w * math.sin(a)) * (R + 0.6) * k), r) for a in (TURN * j / 26 for j in range(22))]
    m.tube(ring(0, 4.4), STITCH, 4, 1.0, True)
    for up in (-9, 9):
        for j, p in enumerate(ring(up, 0)):
            if j % 2:
                continue
            a = Vector(p[:3])
            b = a + n * (4.5 if up > 0 else -4.5) * -1
            m.strip(tuple(a), tuple(b), 3.4, STITCH)
    cross_eyes(m, on, 112, 29, 17, tilt=22)
    grin(m, on, 128, 152, 38, 22, 5, 1.4, -0.12)
    # The shiny side: rubbed on somebody's trousers all morning.
    m.ball(on.front(74, 92, -1), (9, 15, 4), '#ef8078', 7, 4)
    m.ball(on.front(66, 118, -1), (4, 6, 3), '#ef8078', 5, 3)
    m.part('body')
    m.ball((128, 196, 0), (28, 11, 20), CHERRY_DK, 8, 4)
    for s, n_ in ((-1, 'arm_l'), (1, 'arm_r')):
        limbs(m, s, n_, 128 + s * 74, 130, 8, 24, CHERRY_DK, PAD, 7.5, 12.5)
    for s, n_ in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n_)
        pad_leg(m, s, 128 + s * 25, 128 + s * 32, 194, 247, CHERRY_DK, 1.0)
    return m


def clips():
    def spin(clip, p):
        if clip == 'run':
            return dict(ball=(360 * p, 0, 0))
        return dict(ball=(sw(p, 5 if clip == 'idle' else 9, .1), 0, sw(p, 12)))
    c = walkers({'ball': (0, 0, 0, 0)}, hop=True, lean=5, rise=6.5, arms=20, roll=5, head=False, extra=spin, strike=once(18, [
        (0, {}),
        (5, dict(body=(0, 0, 0, 0, 0, -4), ball=(50, 0, 0), arm_l=(0, 80, 0), arm_r=(0, -80, 0), leg_l=(20, 0, 0), leg_r=(20, 0, 0))),
        (9, dict(body=(14, 0, 0, 0, -3, 7), ball=(-40, 0, 0), arm_l=(40, 110, 0), arm_r=(40, -110, 0), leg_l=(-40, 0, 0), leg_r=(-40, 0, 0))),
        (18, {}),
    ]))
    n, keys = c['defeat']  # hit for six
    for f, a in ((3, -140), (8, -330), (15, -560), (24, -720)):
        r, mv = keys[f].get('ball', ((0, 0, 0), (0, 0, 0)))
        keys[f]['ball'] = ((a, 20, 0), mv)
    keys[11] = {**keys[8], 'ball': ((-440, 10, 0), (0, 0, 0))}
    keys[19] = {**keys[15], 'ball': ((-650, 10, 0), (0, 0, 0))}
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
