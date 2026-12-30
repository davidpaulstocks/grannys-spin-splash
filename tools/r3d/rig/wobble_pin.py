"""Wobble Pin, the Gutter Gang's foot soldier: a fat pin on two bowling shoes that never stands still; it rocks from foot to foot as a struck pin does, its little head a beat behind. 6 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

BONES = {
    'body': bone((128, 226, 0), (128, 150, 0)),
    'head': bone((128, 84, 0), (128, 20, 0), 'body'),
    'arm_l': bone((92, 146, 6), (56, 176, 16), 'body'),
    'arm_r': bone((164, 146, 6), (200, 176, 16), 'body'),
    'foot_l': bone((108, 226, 0), (104, 244, 14)),
    'foot_r': bone((148, 226, 0), (152, 244, 14)),
}


def build():
    m = BossModel('wobble_pin')
    m.part('body')
    m.lathe(128, [(74, 12), (84, 19), (100, 23), (120, 34), (142, 46), (168, 52), (194, 48), (216, 37), (230, 28)], PIN, 14, 0, 0.94)
    face = m.egg((128, 164, 0), (52.5, 46, 49.5), PIN, 14, 7)
    eyes(m, face, 148, 18, 13.5)
    sneer(m, face, 130, 180, 23, 11, 5)
    ring(128, 96, 24, 4, BAND, m)
    bow(m, 128, 112, 32, 1.1)
    # A chip and its cracks, from too many strikes.
    m.lie(face, [(164, 146, 2.2), (170, 158, 1.6), (163, 168, 1.6), (168, 178, 0.8)], '#a8887c', 1.5, 3)
    m.part('head')
    m.lathe(128, [(14, 0), (17, 11), (28, 21), (46, 24), (62, 20), (78, 16), (90, 18)], PIN, 12, 0, 0.95)
    ring(128, 72, 18, 3.6, BAND, m)
    m.ball((116, 34, 17), (4, 7, 3), WHITE, 6, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 40, 146, 8, 6), (128 + s * 58, 158, 14, 5), (128 + s * 70, 174, 18, 5)], INK, 5)
        hand(m, 128 + s * 74, 180, 19, 1.05, s)
    for s, n in ((-1, 'foot_l'), (1, 'foot_r')):
        m.part(n)
        m.tube([(128 + s * 18, 218, 0, 6), (128 + s * 21, 236, 2, 6)], INK, 5)
        shoe(m, 128 + s * 23, 240, 6, s, 1.15)
    return m


def clips():
    def idle(p):
        return dict(body=(sw(p, 3, .1), sw(p, 7), sw(p, 5, .3)), head=(sw(p, 5, .3), sw(p, 14, -.18), 0), arm_l=(sw(p, 8), 10 + sw(p, 10, .2), 0), arm_r=(sw(p, 8, .5), -10 + sw(p, 10, .7), 0))

    def rock(k, lean, up):
        def f(p):
            s = sw(p, 1)
            hop = abs(sw(p, 1, .25))
            return dict(body=(lean, -s * 19 * k, s * 12, s * 3 * k, 0, up * (1 - hop)), head=(-lean + sw(p, 6, .3), sw(p, 26 * k, .36), 0),
                        foot_l=(s * 26 * k, 0, 0, 0, -s * 5 * k, max(0., s) * 7 * k), foot_r=(-s * 26 * k, 0, 0, 0, s * 5 * k, max(0., -s) * 7 * k),
                        arm_l=(-s * 30, 40 + s * 26 * k, 0), arm_r=(s * 30, -40 + s * 26 * k, 0))
        return f

    def dizzy(p):
        return dict(body=(sw(p, 15), sw(p, 17, .25), 0), head=(sw(p, 26, -.2), sw(p, 30, .05), 0), arm_l=(sw(p, 20), 34, 0), arm_r=(sw(p, 20, .5), -34, 0),
                    foot_l=(0, 0, 8), foot_r=(0, 0, -8))
    limbs = dict(head=(-46, 20, 0), arm_l=(20, 118, 0), arm_r=(20, -112, 0), foot_l=(-30, 0, 0, -3, 0, 4), foot_r=(-24, 0, 0, 3, 0, 5))
    fall = blown({n: v for n, v in limbs.items() if 'foot' not in n})
    for f, pose in fall[1].items():  # the shoes are left behind for a beat, then fly after it
        k = min(1, f / 10)
        pose.update(key(foot_l=(-300 * k * k, 0, 0, -8 * k, 0, 26 * math.sin(min(1, f / 22) * math.pi)), foot_r=(260 * k * k, 0, 0, 9 * k, 0, 20 * math.sin(min(1, f / 22) * math.pi))))
    attack = once(18, [
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-16, -8, -22), head=(-12, 0, 0), arm_r=(-40, -140, 0), arm_l=(20, 50, 0), foot_r=(10, 0, 0, 0, 5, 0))),
        (9, dict(body=(30, 6, 24, 0, -3, 2), head=(26, 0, 0), arm_r=(96, -24, 0), arm_l=(-20, 60, 0), foot_r=(-16, 0, 0, 0, -6, 2))),
        (13, dict(body=(14, 0, 10), head=(-10, 0, 0), arm_r=(50, -10, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(16, 2, rock(1.0, 4, 4)), 'run': cycle(10, 1, rock(1.35, 13, 8)), 'hit': recoil(limbs), 'dizzy': cycle(28, 2, dizzy),
            'defeat': fall, 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
