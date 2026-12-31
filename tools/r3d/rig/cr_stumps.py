"""The Three Stumps: they pulled themselves out of the crease and march in step, bails bouncing on their heads. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

XS = (66, 128, 190)
BONES = {
    'body': ((128, 236, 0), (128, 150, 0), None),
    'st_a': ((XS[0], 232, 0), (XS[0], 120, 0), 'body'),
    'st_b': ((XS[1], 236, 4), (XS[1], 112, 4), 'body'),
    'st_c': ((XS[2], 232, 0), (XS[2], 120, 0), 'body'),
    'bail_a': ((97, 52, 0), (97, 30, 0), 'body'),
    'bail_b': ((159, 52, 0), (159, 30, 0), 'body'),
    'rope': ((128, 176, 0), (128, 200, 0), 'body'),
}


def build():
    m = BossModel('cr_stumps')
    for k, n in enumerate(('st_a', 'st_b', 'st_c')):
        m.part(n)
        x, z, top = XS[k], 4 if k == 1 else 0, 52 if k == 1 else 62
        on = Face(m.lathe(x, [(top, 0), (top + 1, 17), (top + 10, 25), (top + 44, 27), (190, 25), (218, 19), (246, 3), (248, 0)],
                          lambda i, j: (WILLOW_LT, WILLOW_LT, WILLOW, WILLOW, WILLOW, WILLOW_DK, WILLOW_DK)[min(i, 6)], 13, z))
        m.lathe(x, [(top + 9, 26), (top + 14, 27.4), (top + 19, 27)], CLUB, 13, z)
        y = top + 47
        cross_eyes(m, on, y, 11.5, 9.6, x, tilt=(20, 26, 20)[k])
        if k == 1:  # the captain shows his teeth
            grin(m, on, x, y + 28, 17, 13, 4, 1.4)
        elif k == 0:  # one shouts
            m.ball(on.front(x, y + 29, -1), (9, 11, 4), MOUTH, 8, 4)
            m.box(on.front(x, y + 21.5, 3), (11, 5, 3), TOOTH, 0)
        else:  # one sulks
            m.tube([(*on.front(x + d, y + 27 + abs(d) ** 1.7 * 0.08, 1), 2.4) for d in (-12, -6, 0, 6, 12)], MOUTH, 5)
    for x, n in ((97, 'bail_a'), (159, 'bail_b')):
        m.part(n)
        m.side_lathe(47, [(x - 34, 0), (x - 33, 4), (x - 22, 5), (x - 18, 9), (x - 6, 10.5), (x, 8), (x + 6, 10.5), (x + 18, 9), (x + 22, 5), (x + 33, 4), (x + 34, 0)],
                     lambda i, j: PATCH if i in (4, 5) else WILLOW_DK, 8)
    m.part('rope')  # tied together at the knees: they fall as one
    n = 14
    m.tube([(128 + math.sin(a) * 92, 186 + 3 * math.cos(2 * a), math.cos(a) * 32, 6.5) for a in (TURN * j / n for j in range(n))], lambda i, j: CLUB if i % 2 else CLUB_LT, 6, 1.0, True)
    m.ball((158, 188, 33), (8, 8, 7), PATCH, 7, 4)
    for d in (-1, 1):
        m.tube([(158 + d * 2, 190, 33, 4.5), (158 + d * 9, 206, 36, 5.5)], CLUB if d > 0 else CLUB_LT, 5, 0.5)
    return m


def clips():
    def drum(k, speed=1):
        def f(clip, p):
            a = {'idle': 1.4, 'walk': 5, 'run': 7, 'dizzy': 2.5}[clip] * k
            lift = [max(0.0, sw(p * speed, 1, o)) * a for o in (0, 1 / 3, 2 / 3)]
            t = {'idle': 2, 'walk': 7, 'run': 10, 'dizzy': 14}[clip]
            out = {n: (0, sw(p, t, i / 3), 0, 0, 0, lift[i]) for i, n in enumerate(('st_a', 'st_b', 'st_c'))}
            out['bail_a'] = (0, sw(p, t * 2, .1), 0, 0, 0, 1 + max(lift[0], lift[1]) * 1.25)
            out['bail_b'] = (0, sw(p, t * 2, .5), 0, 0, 0, 1 + max(lift[1], lift[2]) * 1.25)
            out['rope'] = (sw(p, t * .5), sw(p, t * .5, .3), 0)
            return out
        return f
    c = walkers({}, lean=8, rise=1, roll=4, head=False, extra=drum(1), strike=once(18, [
        (0, {}),
        (6, dict(body=(-16, 0, 0), st_a=(0, -10, 0), st_b=(-8, 0, 0, 0, 0, 4), st_c=(0, 10, 0), bail_a=(0, 0, 0, 0, 0, 5), bail_b=(0, 0, 0, 0, 0, 5))),
        (9, dict(body=(34, 0, 0, 0, 0, 1), st_a=(6, 8, 0), st_b=(14, 0, 0), st_c=(6, -8, 0), bail_a=(-40, 60, 0, -4, -8, 12), bail_b=(-40, -60, 0, 4, -8, 12))),
        (13, dict(body=(8, 0, 0), bail_a=(0, 20, 0, 0, 0, 6), bail_b=(0, -20, 0, 0, 0, 6))),
        (18, {}),
    ]))
    # Bowled: the bails fly, the stumps splay.
    c['hit'] = once(10, [
        (0, {}),
        (2, dict(body=(-22, 0, 0), st_a=(0, -20, 0), st_b=(-12, 0, 0, 0, 0, 5), st_c=(0, 20, 0), bail_a=(60, 100, 0, -10, 4, 16), bail_b=(60, -120, 0, 10, 4, 18))),
        (5, dict(body=(12, 0, 0), st_a=(0, 8, 0), st_c=(0, -8, 0), bail_a=(140, 220, 0, -6, 0, 10), bail_b=(140, -240, 0, 6, 0, 10))),
        (10, {}),
    ])
    c['defeat'] = once(24, [
        (0, {}),
        (3, dict(body=(-26, 0, 0, 0, 0, 5), st_a=(-10, -34, 0, -4, 0, 0), st_b=(-20, 0, 0, 0, 0, 10), st_c=(-10, 34, 0, 4, 0, 0), bail_a=(90, 160, 0, -16, 4, 22), bail_b=(90, -160, 0, 16, 4, 24))),
        (9, dict(body=(-16, 14, 0, 0, 0, 3), st_a=(-30, -62, 0, -8, 0, 4), st_b=(-50, 20, 0, 0, 0, 14), st_c=(-20, 58, 0, 8, 0, 6), bail_a=(190, 330, 0, -26, 0, 16), bail_b=(190, -330, 0, 26, 0, 18))),
        (16, dict(body=(-20, -10, 0, 0, 0, 1), st_a=(-10, -76, 0, 0, 0, 6), st_b=(-76, 10, 0, 0, 0, 8), st_c=(-30, 72, 0, 0, 0, 4), bail_a=(260, 420, 0, -30, 0, 4), bail_b=(260, -420, 0, 30, 0, 6))),
        (24, dict(body=(-20, 0, 0), st_a=(0, -88, 0, 6, 0, 2), st_b=(-88, 0, 0, 0, 0, 4), st_c=(0, 88, 0, -6, 0, 2), bail_a=(300, 460, 0, -30, 0, -14), bail_b=(300, -460, 0, 30, 0, -14))),
    ])
    return without(c, 'arm_l', 'arm_r', 'leg_l', 'leg_r')


if __name__ == '__main__':
    done(build, BONES, clips())
