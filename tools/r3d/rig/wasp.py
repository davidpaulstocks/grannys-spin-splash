"""The Wasp Bomber: a pointed striped body, pilot goggles, a purple scarf and a rotten tomato to lob. Hovers and buzzes (its wings beat in every clip). 7 bones.
Run: blender -b --python wasp.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

YEL, YEL_DK, BLK = '#f6c431', '#d99a1a', '#2a2430'
SCARF, PATCH, WING = '#7b3fa0', '#ff8a2b', '#dff2ff'

BONES = {
    'body': ((128, 150, 0), (128, 120, 0), None),
    'head': ((128, 112, 6), (128, 76, 20), 'body'),
    'abdomen': ((128, 168, -10), (128, 232, -40), 'body'),
    'wing_l': ((106, 122, -14), (36, 60, -22), 'body'),
    'wing_r': ((150, 122, -14), (220, 60, -22), 'body'),
    'arm_l': ((98, 144, 6), (70, 184, 18), 'body'),
    'arm_r': ((158, 144, 6), (186, 184, 18), 'body'),
}


def build():
    m = RigModel('wasp')
    m.part('body')
    m.egg((128, 146, 0), (38, 36, 34), YEL, 12, 6)
    for k, y in enumerate((130, 150, 164)):
        m.lathe(128, [(y - 3, 30 - k * 3), (y + 3, 32 - k * 3)], BLK, 12, 0, 0.9)
    m.tube([(128 + math.sin(a) * 34, 118 + 3 * math.cos(a), math.cos(a) * 30, 8) for a in (2 * math.pi * j / 10 for j in range(10))], SCARF, 4, 1.0, True)
    m.ball((128, 134, 32), (10, 16, 6), SCARF, 6, 3)
    m.ball((128, 140, 38), (6, 7, 2.5), PATCH, 5, 3)
    for s in (-1, 1):  # dangling legs
        m.tube([(128 + s * 16, 172, 14, 3), (128 + s * 22, 192, 22, 2.6), (128 + s * 20, 206, 14, 2)], BLK, 4)
    m.part('head')
    head = m.egg((128, 92, 14), (34, 30, 30), YEL, 11, 6)
    for s in (-1, 1):
        p = head.front(128 + s * 16, 90, 0)
        m.ball((p[0], p[1], p[2]), (15.5, 15.5, 6), '#8a6a2a', 9, 5)  # goggle rim
        m.ball((p[0], p[1], p[2] + 2), (12, 12, 5), '#bfe9ff', 8, 4)
        m.ball((p[0] - s, p[1] + 2, p[2] + 5), (5, 6, 3), INK, 5, 3)
        m.box((p[0] + s * 2, p[1] - 14, p[2] + 6), (30, 9, 9), INK, 0, (0, 0, -s * 24))
        m.tube([(128 + s * 8, 66, 14, 3), (128 + s * 22, 44, 16, 2.4), (128 + s * 28, 34, 16, 4)], BLK, 4)
    m.tube([(128 - 33, 90, 14, 3), (128, 90, 44, 4), (128 + 33, 90, 14, 3)], '#6a4e1e', 5)  # goggle strap
    m.tube([(116, 108, 42, 3), (128, 112, 46, 3.2), (140, 108, 42, 3)], '#7a2e22', 4)
    m.part('abdomen')
    for i, (y, r) in enumerate(((178, 26), (196, 24), (214, 20), (226, 13))):
        m.egg((128, y, -14 - i * 8), (r, 12, r), BLK if i % 2 else YEL, 10, 4)
    m.tube([(128, 232, -42, 4), (128, 248, -50, 1.4)], BLK, 5)
    for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
        m.part(n)
        for k, (a, b) in enumerate((((128 + s * 24, 124), (128 + s * 84, 56)), ((128 + s * 24, 130), (128 + s * 76, 96)))):
            m.tube([(a[0], a[1], -16 - k * 3, 6), ((a[0] + b[0]) / 2 + s * 6, (a[1] + b[1]) / 2 - 4, -18 - k * 3, 14 - k * 3), (b[0], b[1], -20 - k * 3, 6)], WING, 7, 0.22)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 30, 150, 6, 7), (128 + s * 48, 168, 14, 6), (128 + s * 58, 184, 18, 5)], BLK, 5)
        m.ball((128 + s * 60, 190, 20), (8, 8, 8), YEL_DK, 6, 4)
        if s == 1:
            m.ball((128 + s * 62, 206, 24), (14, 14, 14), '#c8372d', 8, 5)  # the rotten tomato
            m.ball((128 + s * 62, 193, 24), (6, 4, 6), '#4f9a45', 5, 3)
    return m


def clips():
    def buzz(p, a=35):
        w = sw(p * 3, a)
        return dict(wing_l=(0, w, 0), wing_r=(0, -w, 0))

    def idle(p):
        d = buzz(p)
        d.update(body=(sw(p, 3), sw(p, 4, .25), 0, 0, 0, 1.5 * sw(p, 1, .25)), head=(sw(p, 4, .1), sw(p, 3), sw(p, 8)), abdomen=(sw(p, 10, .3), sw(p, 4), 0),
                 arm_l=(0, sw(p, 8, .2), 0), arm_r=(0, sw(p, 8, .7), 0))
        return d

    def fly(p):
        d = buzz(p, 40)
        d.update(body=(18, sw(p, 3), 0, 0, 0, sw(p, 1.2, .25)), head=(-14, 0, sw(p, 3)), abdomen=(-22 + sw(p, 6, .3), 0, 0), arm_l=(30, 20, 0), arm_r=(30, -20, 0))
        return d

    def hit_(p):
        return {}
    hit = once(10, [
        (0, dict(body=(0, 0, 0), wing_l=(0, 30, 0), wing_r=(0, -30, 0))),
        (2, dict(body=(-34, 14, 10, 0, 0, 4), head=(-40, 0, 20), abdomen=(40, 0, 0), wing_l=(0, 70, 0), wing_r=(0, -70, 0), arm_l=(0, 100, 0), arm_r=(0, -100, 0))),
        (5, dict(body=(18, -8, -6), head=(20, 0, -10), abdomen=(-20, 0, 0), wing_l=(0, -10, 0), wing_r=(0, 10, 0))),
        (10, dict(body=(0, 0, 0), wing_l=(0, 30, 0), wing_r=(0, -30, 0))),
    ])

    def dizzy(p):
        d = buzz(p, 25)
        d.update(body=(sw(p, 14), sw(p, 16, .25), sw(p, 20, .5), 0, 0, 1), head=(sw(p, 24), sw(p, 24, .25), sw(p, 30, .5)), abdomen=(sw(p, 24, .3), sw(p, 20), 0),
                 arm_l=(sw(p, 20), 20, 0), arm_r=(sw(p, 20, .5), -20, 0))
        return d
    defeat = once(24, [  # spirals off like a let-go balloon
        (0, dict(body=(0, 0, 0))),
        (3, dict(body=(-40, 30, 60, 0, 0, 8), head=(-40, 0, 20), abdomen=(70, 0, 0), wing_l=(0, 80, 0), wing_r=(0, -80, 0), arm_l=(0, 120, 0), arm_r=(0, -120, 0))),
        (8, dict(body=(-30, -30, 200), head=(20, 0, -30), abdomen=(-50, 20, 0), wing_l=(0, -30, 0), wing_r=(0, 30, 0), arm_l=(40, 90, 0), arm_r=(40, -90, 0))),
        (16, dict(body=(-20, 30, 340), head=(-10, 0, 30), abdomen=(60, -20, 0), wing_l=(0, 60, 0), wing_r=(0, -60, 0), arm_l=(-20, 110, 0), arm_r=(-20, -110, 0))),
        (24, dict(body=(-30, 0, 420), head=(30, 0, 0), abdomen=(50, 0, 0), wing_l=(0, 20, 0), wing_r=(0, -20, 0), arm_l=(10, 60, 0), arm_r=(10, -60, 0))),
    ])
    attack = once(18, [
        (0, dict(body=(0, 0, 0), wing_l=(0, 30, 0), wing_r=(0, -30, 0))),
        (6, dict(body=(-18, 0, 0, 0, 0, 2), abdomen=(-40, 0, 0), arm_r=(-30, -150, 0), arm_l=(0, 40, 0), wing_l=(0, 60, 0), wing_r=(0, -60, 0))),
        (10, dict(body=(26, 0, 0, 0, 0, -1), abdomen=(40, 0, 0), arm_r=(80, -20, 0), head=(14, 0, 0), wing_l=(0, 0, 0), wing_r=(0, 0, 0))),
        (18, dict(body=(0, 0, 0), wing_l=(0, 30, 0), wing_r=(0, -30, 0))),
    ])
    return {'idle': cycle(12, 1, idle), 'fly': cycle(12, 1, fly), 'hit': hit, 'dizzy': cycle(12, 1, dizzy), 'defeat': defeat, 'attack': attack}


if __name__ == '__main__':
    build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), BONES, clips())
