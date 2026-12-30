"""Rolly Ball: a bowling ball with a temper. It stamps on stubby shoes, and when it runs it tucks them in and rolls. 6 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

BLUE, BLUE_DK, SWIRL = '#2f86d6', '#1f5fa8', '#7cc4ff'
BONES = {
    'body': bone((128, 146, 0), (128, 80, 0)),
    'jaw': bone((128, 166, 20), (128, 190, 70), 'body'),
    'brow_l': bone((96, 116, 60), (70, 104, 50), 'body'),
    'brow_r': bone((160, 116, 60), (186, 104, 50), 'body'),
    'foot_l': bone((104, 206, 0), (98, 240, 16), 'body'),
    'foot_r': bone((152, 206, 0), (158, 240, 16), 'body'),
}


def build():
    m = BossModel('rolly_ball')
    m.part('body')
    ball = m.egg((128, 142, 0), (76, 76, 74), BLUE, 18, 11)
    # Marbled swirls, and three finger holes on its crown.
    for a0, y0, k in ((0.5, 96, 1), (2.6, 120, -1), (4.4, 176, 1)):
        pts = []
        for i in range(7):
            a = a0 + i * 0.24
            y = y0 + k * math.sin(i * 1.1) * 12
            r = 76.6 * math.sqrt(max(0, 1 - ((y - 142) / 76) ** 2))
            pts.append((128 + math.sin(a) * r, y, math.cos(a) * r, 1.4 + 3.4 * math.sin(i / 6 * math.pi)))
        m.tube(pts, SWIRL, 4, 0.5)
    for x, z in ((112, 34), (140, 36), (126, 12)):
        p = (x - 128, 0, z)
        y = 142 - math.sqrt(76 ** 2 - p[0] ** 2 - p[2] ** 2)
        m.ball((x, y + 1, z), (8.5, 3.6, 8.5), '#0f2446', 8, 3)
    eyes(m, ball, 128, 25, 17, brow=False)
    p = ball.front(128, 170, 0)
    m.ball((128, 172, p[2] - 3), (37, 17, 8), MOUTH, 12, 4)
    for i in range(5):
        k = (i - 2) / 2
        q = ball.front(128 + k * 25, 162 - 2 * k * k, 2)
        m.box(q, (10.5, 10, 4), TOOTH, 0.8, (0, 0, k * 10))
    m.ball((128, 184, p[2] - 4), (18, 6, 5), '#ef6f80', 8, 3)
    bow(m, 128, 208, ball.front(128, 208, 1)[2], 1.25)
    m.part('jaw')
    m.tube([(*ball.front(128 + k * 36, 183 + 7 * (1 - k * k), 1), 4.4) for k in (-1, -.5, 0, .5, 1)], BLUE_DK, 5)
    for k in (-.45, .45):
        m.box(ball.front(128 + k * 36, 178, 3), (8, 9, 4), TOOTH, 0.8)
    for s, n in ((-1, 'brow_l'), (1, 'brow_r')):
        m.part(n)
        m.box(ball.front(128 + s * 27, 109, 5), (48, 13, 13), INK, 1.6, (0, s * 14, -s * 22))
    for s, n in ((-1, 'foot_l'), (1, 'foot_r')):
        m.part(n)
        m.tube([(128 + s * 24, 206, 2, 8), (128 + s * 28, 232, 4, 8)], INK, 6)
        shoe(m, 128 + s * 31, 236, 8, s, 1.35)
    return m


def clips():
    def idle(p):
        return dict(body=(sw(p, 3), sw(p, 5, .2), sw(p, 7, .4), 0, 0, -1 + sw(p, 1)), jaw=(6 + sw(p, 6), 0, 0), brow_l=(0, sw(p, 4), 0), brow_r=(0, -sw(p, 4), 0),
                    foot_l=(-sw(p, 3), -sw(p, 5, .2), 0), foot_r=(-sw(p, 3), -sw(p, 5, .2), 0))

    def stamp(p):
        s = sw(p, 1)
        return dict(body=(6, -s * 12, s * 10, 0, 0, 4 * abs(sw(p, 1))), jaw=(4 + 10 * abs(s), 0, 0), foot_l=(s * 42, s * 12, 0, 0, 0, max(0., s) * 3), foot_r=(-s * 42, s * 12, 0, 0, 0, max(0., -s) * 3))

    def roll(p):  # forward, over and over, the shoes tucked against it
        return dict(body=(360 * p, sw(p, 5), 0, 0, 0, 6 * abs(sw(p, .5)) - 6), foot_l=(64, 16, 0, 0, 0, 7), foot_r=(64, -16, 0, 0, 0, 7), jaw=(0, 0, 0))

    def dizzy(p):
        return dict(body=(sw(p, 16), sw(p, 18, .25), sw(p, 22, .5)), jaw=(20 + sw(p, 5, .3), 0, 0), brow_l=(0, 26, 0, 0, 0, 5), brow_r=(0, -26, 0, 0, 0, 5), foot_l=(sw(p, 16), 0, 0), foot_r=(sw(p, 16, .5), 0, 0))
    limbs = dict(jaw=(34, 0, 0), brow_l=(0, 34, 0, 0, 0, 8), brow_r=(0, -34, 0, 0, 0, 8), foot_l=(-50, 18, 0), foot_r=(-36, -18, 0))
    attack = once(18, [
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-26, 0, 0, 0, 3, 3), jaw=(-4, 0, 0), brow_l=(0, -8, 0), brow_r=(0, 8, 0), foot_l=(20, 0, 0), foot_r=(20, 0, 0))),
        (9, dict(body=(34, 0, 0, 0, -5, 5), jaw=(40, 0, 0), foot_l=(-40, 0, 0), foot_r=(-40, 0, 0))),
        (12, dict(body=(22, 0, 0, 0, -3, 1), jaw=(-2, 0, 0), foot_l=(-22, 0, 0), foot_r=(-22, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    run = cycle(12, 1, roll)
    run[1][12] = key(**roll(0.9999))
    return {'idle': cycle(36, 3, idle), 'walk': cycle(14, 2, stamp), 'run': run, 'hit': recoil(limbs), 'dizzy': cycle(28, 2, dizzy), 'defeat': blown(limbs, turn=1.6), 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
