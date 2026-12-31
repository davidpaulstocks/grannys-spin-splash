"""Out for a Duck: a stout mallard at the crease in pads and the club's cap, a bat under its wing, furious about nought. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

HEAD, HEAD_DK, BREAST, GREY, GREY_DK, BILL, BILL_DK = '#2f8f68~fur', '#1f6a52~fur', '#9a5a3c~fur', '#cfc6b8~fur', '#9d9287~fur', '#ffc02e', '#e0912a'
BONES = {
    'body': ((128, 206, 0), (128, 150, 0), None),
    'head': ((128, 122, 10), (128, 60, 16), 'body'),
    'beak': ((128, 96, 46), (128, 104, 84), 'head'),
    'arm_l': ((84, 140, 4), (52, 184, 16), 'body'),
    'arm_r': ((172, 140, 4), (204, 184, 16), 'body'),
    'bat': ((206, 186, 24), (206, 120, 34), 'arm_r'),
    'leg_l': ((108, 206, 0), (102, 244, 14), 'body'),
    'leg_r': ((148, 206, 0), (154, 244, 14), 'body'),
    'tail': ((128, 190, -40), (128, 158, -70), 'body'),
}


def build():
    m = BossModel('cr_duck')
    m.part('body')
    m.egg((128, 172, -4), (54, 44, 46), GREY, 12, 7)
    m.ball((128, 160, 12), (42, 36, 36), BREAST, 9, 4)
    m.lathe(128, [(118, 25), (123, 29), (130, 28), (134, 24)], '#fdf6e4', 12, 9)
    m.part('head')
    m.tube([(128, 126, 9, 24), (128, 108, 11, 26)], HEAD, 9)
    on = m.egg((128, 82, 14), (43, 39, 38), HEAD, 12, 7)
    for s in (-1, 1):
        m.ball(on.front(128 + s * 32, 100, -3), (9, 8, 5), HEAD_DK, 6, 3)
    cross_eyes(m, on, 74, 18, 13.5, tilt=24, brow='#143d33')
    # Upper bill, a scowling wedge; the lower one is its own bone and quacks.
    m.tube([(128, 95, 42, 19), (128, 97, 62, 20), (128, 95, 80, 19), (128, 93, 88, 11)], BILL, 9, 0.42)
    for s in (-1, 1):
        m.ball((128 + s * 6, 89.5, 72), (2, 1.6, 3), BILL_DK, 5, 3)
    cap(m, 128, 58, 12, 36, 0.8)
    m.part('beak')
    m.tube([(128, 104, 40, 16), (128, 107, 60, 16.5), (128, 106, 76, 13)], BILL_DK, 8, 0.34)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        X = lambda d: 128 + s * d
        m.part(n)
        m.tube([(X(44), 142, 0, 15), (X(64), 164, 8, 18), (X(76), 186, 14, 11)], lambda i, j: GREY_DK if i else GREY, 7, 0.62)
        for k in range(3):  # finger feathers, the last with a flash of blue
            m.tube([(X(72 - k * 6), 180 - k * 2, 12, 6.5), (X(88 - k * 10), 200 + k * 2, 14, 3)], (CLUB, CLUB_LT, GREY_DK)[k], 4, 0.6)
    m.part('bat')
    m.tube([(206, 206, 27, 6), (206, 172, 29, 6)], '#ef5f96', 8)
    m.box((206, 116, 34), (30, 108, 13), WILLOW, 0)
    m.box((206, 116, 42), (7, 96, 6), WILLOW_LT, 0)
    m.box((206, 92, 42), (24, 9, 5), CHERRY, 0)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        pad_leg(m, s, 128 + s * 21, 128 + s * 27, 202, 240, BILL_DK, 0.92)
        for d in (-1, 0, 1):  # webbed toes, no shoe would go on
            m.tube([(128 + s * 28, 241, 20, 6), (128 + s * 28 + d * 11, 245, 42 - abs(d) * 5, 4)], BILL, 4, 0.6)
    m.part('tail')
    for d in (-1, 0, 1):
        m.tube([(128 + d * 10, 186, -38, 12), (128 + d * 18, 166, -58, 9), (128 + d * 14, 146, -62, 2)], '#fdf6e4' if d else HEAD_DK, 5, 0.6)
    return m


def clips():
    kin = {'tail': (8, 0, 16, .15), 'beak': (0, 0, 0, 0), 'bat': (4, 6, 0, .2)}

    def quack(clip, p):
        k = {'idle': 9, 'walk': 12, 'run': 20, 'dizzy': 6}[clip]
        return dict(beak=(max(0.0, sw(2 * p, k)), 0, 0), arm_l=(0, abs(sw(p, {'run': 40}.get(clip, 8))), 0))
    return walkers(kin, lean=7, stride=34, rise=3, swing=18, arms=8, roll=11, extra=quack, strike=once(18, [
        (0, {}),
        (6, dict(body=(-10, 0, 38), head=(0, 0, -34), arm_r=(-40, -70, 20), bat=(-50, 0, 0), arm_l=(0, 60, 0), beak=(10, 0, 0))),
        (9, dict(body=(18, 0, -40, 0, -3, 1), head=(-6, 0, 30), arm_r=(80, -40, -20), bat=(46, 0, 0), arm_l=(0, 90, 0), beak=(28, 0, 0))),
        (13, dict(body=(8, 0, -16), arm_r=(40, -20, 0), bat=(20, 0, 0))),
        (18, {}),
    ]))


if __name__ == '__main__':
    done(build, BONES, clips())
