"""The small biped body plan: the Grim Gnome and the Straw Sergeant (variants), one skeleton and one set of clips.
Modelled facing the eye (picture pixels, 256 box; x right, y down, z toward the eye). 7 bones.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

SCARF, SCARF_DK, PATCH = '#7b3fa0', '#58277a', '#ff8a2b'
SKIN, BOOT = '#f1b894', '#6b4630'

BONES = {
    'body': ((128, 192, 0), (128, 130, 0), None),
    'head': ((128, 130, 4), (128, 70, 6), 'body'),
    'hat': ((128, 74, 6), (128, 10, 6), 'head'),
    'arm_l': ((88, 142, 0), (62, 196, 14), 'body'),
    'arm_r': ((168, 142, 0), (194, 196, 14), 'body'),
    'leg_l': ((108, 198, 0), (106, 240, 12), 'body'),
    'leg_r': ((148, 198, 0), (150, 240, 12), 'body'),
}


def scarf(m, y, r):
    """The gang's neckerchief: a ring round the neck, a knot and the pumpkin patch."""
    m.tube([(128 + math.sin(a) * r, y + 4, math.cos(a) * r * 0.85, 9) for a in (2 * math.pi * j / 10 for j in range(10))], SCARF, 4, 1.0, True)
    m.ball((128, y + 18, r * 0.9), (r * 0.62, r * 0.7, 7), SCARF, 7, 4)
    m.ball((128, y + 22, r * 0.9 + 6), (8, 9, 3), PATCH, 5, 3)


def build(v):
    g = v == 'gnome'
    m = RigModel(v)
    coat, coat_dk = ('#3f8fc4', '#2f6c98') if g else ('#d9b658', '#b58d33')
    m.part('body')
    # torso: a fat barrel
    m.lathe(128, [(126, 30), (146, 40), (176, 48), (202, 42)], coat, 11, 0, 0.82)
    m.lathe(128, [(176, 49), (188, 49)], '#4f3526', 11, 0, 0.84)
    m.box((128, 182, 40), (20, 16, 6), GOLD, 0)
    scarf(m, 124, 36)
    if not g:  # straw tufts at the hem and a patch
        for i in range(9):
            x = 128 + (i - 4) * 11
            m.tube([(x, 196, 30, 6), (x + (i - 4) * 2, 212, 34, 4), (x + (i - 4) * 3, 220, 36, 1.6)], '#e8cf6e', 4, 0.6)
        m.box((112, 160, 48), (22, 20, 4), '#8a5fb0', 0, (0, 0, 8))
    m.part('head')
    head = m.egg((128, 96, 8), (37, 34, 34), SKIN, 10, 6)
    m.ball((128, 102, 44), (11, 9, 9), '#f2958c', 7, 4)  # nose
    for s in (-1, 1):
        p = head.front(128 + s * 15, 92, 0)
        m.ball(p, (10, 11, 6), WHITE, 7, 4)
        m.ball((p[0] - s * 1.5, p[1] + 2, p[2] + 4), (4.5, 5.5, 3), INK, 5, 3)
        m.box((p[0] + s * 2, p[1] - 11, p[2] + 5), (30, 9, 9), INK, 0, (0, 0, -s * 24))  # the gang's V brow
    if g:
        m.ball((128, 134, 28), (31, 31, 18), WHITE, 9, 5)  # beard
        for x, y, r in ((103, 124, 12), (153, 124, 12), (112, 150, 12), (144, 150, 12), (128, 160, 11)):
            m.ball((x, y, 26), (r, r * 1.2, 12), WHITE, 6, 4)
        m.ball((128, 116, 44), (13, 6, 8), WHITE, 6, 3)  # moustache
    m.part('hat')
    if g:
        m.lathe(128, [(6, 0), (20, 8), (46, 22), (70, 38), (76, 41)], '#e0444c', 11, 4, 0.95)
        m.lathe(128, [(74, 41), (78, 44)], '#9c2a35', 11, 4, 0.95)
    else:  # a dented bucket for a helmet
        m.lathe(128, [(40, 34), (50, 40), (74, 43), (80, 47)], '#9aa3ad', 12, 6, 0.95)
        m.lathe(128, [(74, 46), (82, 50)], '#6f7882', 12, 6, 0.95)
        m.tube([(128 - 40, 60, 8, 3), (128, 34, 12, 3), (128 + 40, 60, 8, 3)], '#6f7882', 4)
        m.ball((100, 56, 36), (7, 6, 4), '#7c858f', 6, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 38, 146, 6, 13), (128 + s * 52, 170, 12, 12), (128 + s * 62, 194, 16, 10)], coat_dk, 6)
        m.ball((128 + s * 64, 202, 18), (12, 13, 12), SKIN, 7, 4)
        if not g and s == 1:  # the wooden spoon
            m.tube([(194, 204, 18, 4), (200, 160, 26, 4), (204, 130, 28, 4)], '#b98250', 5)
            m.ball((205, 112, 28), (13, 20, 5), '#c99560', 7, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 20
        m.tube([(x, 198, 4, 12), (x, 224, 10, 11)], '#6b4a73' if not g else '#3d4a63', 6)
        m.ball((x + s * 1, 236, 22), (15, 11, 22), BOOT, 7, 4)
    return m


def fx(p, amp, a=0.0):
    return math.sin((p + a) * 2 * math.pi) * amp


def clips():
    def idle(p):
        b = fx(p, 1)
        return dict(body=(fx(p, 1.5), fx(p, 2, .1), 0, 0, 0, -0.5 - 0.5 * b), head=(fx(p, 3, .25), fx(p, 3, .5), fx(p, 8)), hat=(fx(p, 7, .3), fx(p, 6, .4), 0),
                    arm_l=(0, fx(p, 4, .2), 0), arm_r=(0, fx(p, 4, .7), 0))

    def walk(rate, lean, up):
        def f(p):
            s = fx(p, 1)
            return dict(body=(lean, fx(p, 6), fx(p, 8), 0, 0, up * abs(fx(p, 1, .25))), head=(-lean * .6, -fx(p, 4), -fx(p, 6)), hat=(fx(p, 12, .3), fx(p, 8, .5), 0),
                        leg_l=(s * 44 * rate, 0, 0, 0, 0, max(0.0, s) * 3), leg_r=(-s * 44 * rate, 0, 0, 0, 0, max(0.0, -s) * 3),
                        arm_l=(-s * 36 * rate, fx(p, 6, .25) + 6, 0), arm_r=(s * 36 * rate, fx(p, 6, .75) - 6, 0))
        return f
    attack = once(18, [
        (0, dict(body=(0, 0, 0), head=(0, 0, 0))),
        (5, dict(body=(-12, 0, 18), head=(-14, 0, -6), hat=(-30, 0, 0), arm_r=(-20, -160, 0), arm_l=(0, 40, 0), leg_l=(10, 0, 0), leg_r=(-10, 0, 0))),
        (9, dict(body=(24, 0, -22, 0, 0, 1), head=(18, 0, 8), hat=(35, 0, 0), arm_r=(70, -30, 0), arm_l=(0, 14, 0))),
        (13, dict(body=(10, 0, -8), head=(8, 0, 0), arm_r=(30, -10, 0))),
        (18, dict(body=(0, 0, 0), head=(0, 0, 0))),
    ])
    hit = once(10, [
        (0, dict(body=(0, 0, 0))),
        (2, dict(body=(-26, 0, 8, 0, 0, 2), head=(-36, 0, 14), hat=(-50, 0, 0), arm_l=(0, 110, 0), arm_r=(0, -110, 0), leg_l=(-14, 0, 0), leg_r=(-14, 0, 0))),
        (5, dict(body=(14, 0, -4), head=(20, 0, -8), hat=(30, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0))),
        (10, dict(body=(0, 0, 0))),
    ])

    def dizzy(p):
        return dict(body=(fx(p, 9), fx(p, 11, .25), fx(p, 8, .5), 0, 0, -1), head=(fx(p, 20), fx(p, 20, .25), fx(p, 30, .5)), hat=(fx(p, 30, .25), fx(p, 24), fx(p, 40, .5)),
                    arm_l=(fx(p, 20), 18 + fx(p, 14, .3), 0), arm_r=(fx(p, 20, .5), -18 + fx(p, 14, .8), 0),
                    leg_l=(fx(p, 12), 0, 0, 0, 0, -1), leg_r=(fx(p, 12, .5), 0, 0, 0, 0, -1))
    defeat = once(24, [
        (0, dict(body=(0, 0, 0))),
        (3, dict(body=(-26, 0, 14, 0, 0, 5), head=(-34, 0, 20), hat=(-60, 0, 0), arm_l=(30, 130, 0), arm_r=(30, -120, 0), leg_l=(-40, 0, 0), leg_r=(-20, 0, 0))),
        (8, dict(body=(-10, 14, -12, 0, 0, 2), head=(-10, 0, -22), arm_l=(-30, 70, 0), arm_r=(-30, -80, 0), leg_l=(-20, 0, 0), leg_r=(-50, 0, 0))),
        (14, dict(body=(-16, -8, 10, 0, 0, 3), head=(8, 0, 14), arm_l=(20, 100, 0), arm_r=(20, -90, 0), leg_l=(-45, 0, 0), leg_r=(-25, 0, 0))),
        (24, dict(body=(-20, 0, 0, 0, 0, 1), head=(22, 0, 6), hat=(40, 0, 0), arm_l=(10, 52, 0), arm_r=(10, -52, 0), leg_l=(-36, 0, 0), leg_r=(-34, 0, 0))),
    ])
    return {
        'idle': cycle(36, 3, idle),
        'walk': cycle(16, 2, walk(1.0, 4, 3)),
        'run': cycle(12, 2, walk(1.5, 14, 6)),
        'hit': hit,
        'dizzy': cycle(28, 2, dizzy),
        'defeat': defeat,
        'attack': attack,
    }
