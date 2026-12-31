"""Davy Jaws, the miniboss: a treasure chest that bites. The gold in him was other people's. Run: blender -b --python sh_chest.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

BOX_, BOX_LT, BOX_DK = '#b5562c', '#d8793c', '#7d3420'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 128, -52), (128, 60, -20), 'body'),
    'tail': ((128, 150, 20), (128, 190, 72), 'body'),
    'leg_l': ((74, 214, 10), (68, 244, 16), 'body'),
    'leg_r': ((182, 214, 10), (188, 244, 16), 'body'),
    'arm_l': ((40, 164, 10), (12, 190, 40), 'body'),
    'arm_r': ((216, 164, 10), (244, 190, 40), 'body'),
}
W, D = 92, 54


def build():
    m = BossModel('sh_chest')
    m.part('body')
    # The box: planks, gold corners, dark inside with the hoard on top.
    for k in range(3):
        y = 150 + k * 26
        m.box((128, y, 0), (2 * W - k * 6, 25, 2 * D - k * 4), BOX_LT if k % 2 else BOX_, 2)
    for s in (-1, 1):
        m.box((128 + s * (W - 7), 176, 1), (20, 84, 2 * D + 6), GOLD_, 2)
        m.box((128 + s * 40, 178, 1), (13, 80, 2 * D + 4), GOLD_DK, 1)
    m.box((128, 137, 0), (2 * W + 8, 9, 2 * D + 8), GOLD_, 2)
    m.ball((128, 134, -4), (80, 16, 44), GOLD_, 10, 3)
    for x, y, z, r, t in ((70, 124, 16, 15, .4), (96, 118, 26, 16, -.3), (166, 120, 22, 16, .3), (190, 126, 10, 14, -.5), (136, 114, 8, 16, .1)):
        coin(m, x, y, z, r, t, GOLD_LT, False)
    for x, y, z, c in ((82, 116, 34, '#2fd0a8~wet'), (176, 112, 34, '#ff5fa0~wet')):
        m.ball((x, y, z), (9, 9, 9), c, 5, 3)
    for k in range(6):  # the under teeth
        fang(m, 128 + (k - 2.5) * 27, 140, D + 2, 20, -24, WHITE, 12)
    # The lock: a great padlock for a goatee.
    m.box((128, 184, D + 6), (38, 36, 14), GOLD_LT, 4)
    m.ball((128, 180, D + 13), (6, 6, 3), INK, 7, 3)
    m.box((128, 190, D + 13), (6, 14, 4), INK, 0)
    m.part('tail')  # his tongue
    m.tube(spline([(140, 134, 20, 15), (146, 128, 54, 17), (152, 148, 74, 16), (156, 176, 74, 13), (150, 190, 82, 5)], 2), lambda i, j: '#ff5f7f~wet' if j in (0, 1, 5) else '#d93a5f~wet', 6, 0.5)
    m.part('top')
    # The lid: a half barrel hinged at the back, its rim a gum of gold, teeth hanging from it, the eyes on its front.
    R, HY, n = 54, 128, 8
    ring = lambda x, r=1.0: [(x, HY - math.sin(math.pi * j / n) * R * 1.12 * r - 2, math.cos(math.pi * j / n) * D * r) for j in range(n + 1)]
    m.rings([[(128 - W, HY - 24, 0)], ring(128 - W), ring(128 - W + 14), ring(128 - 46), ring(128 - 34), ring(128), ring(128 + 34), ring(128 + 46), ring(128 + W - 14), ring(128 + W), [(128 + W, HY - 24, 0)]],
            lambda i, j: GOLD_ if i in (1, 8) else (GOLD_DK if i in (3, 6) else ('#4a1420' if j >= n else (BOX_LT if j % 2 else BOX_))))
    m.box((128, HY - 3, D - 1), (2 * W + 6, 10, 12), GOLD_, 2)
    for k in range(7):
        fang(m, 128 + (k - 3) * 25, HY + 1, D + 1, 19, 25 - abs(k - 3) * 2, WHITE, 12)
    for s in (-1, 1):
        eye(m, 128 + s * 36, 88, 42, 27, s, tilt=22, white='#fff3a8', brow=0.9)
    bandana(m, 128, 58, -2, 66, 40, 11, 46, 1)
    # A crown somebody will be missing.
    m.lathe(110, [(24, 0), (24, 26), (44, 23), (46, 0)], GOLD_, 8, -4)
    for j in range(5):
        a = TAU * j / 5
        m.tube([(110 + math.sin(a) * 23, 28, -4 + math.cos(a) * 23, 8), (110 + math.sin(a) * 27, 8, -4 + math.cos(a) * 27, 2)], GOLD_, 4)
        m.ball((110 + math.sin(a) * 27, 7, -4 + math.cos(a) * 27), (4.6, 4.6, 4.6), RED_, 4, 2)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')  # lion's feet, as on the best furniture
        m.ball((X(58), 226, 16), (20, 20, 22), GOLD_DK, 6, 3)
        for k in (-1, 0, 1):
            m.ball((X(58) + k * 13, 240, 34 - abs(k) * 5), (8.4, 7.6, 11), GOLD_, 5, 3)
        m.part(f'arm_{n}')  # chains, a weight on each
        for k, (d, y, z) in enumerate(((90, 166, 10), (100, 176, 18), (107, 188, 28))):
            m.tube([(X(d) + (math.sin(a) * 9 if k % 2 else 0), y - math.cos(a) * 11, z + (0 if k % 2 else math.sin(a) * 9), 3.4) for a in (TAU * j / 6 for j in range(6))], IRON_LT, 3, 1.0, True)
        m.ball((X(108), 212, 40), (19, 19, 19), IRON, 8, 5)
        m.ball((X(108) - 6, 204, 54), (6, 4, 4), IRON_LT, 4, 2)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=20, up=3, lean=2, stride=22, arms=20, tail=12, over_the_top=0.6, throw=(
        dict(body=(-14, 0, 14), top=(-34, 0, 0), arm_r=(-30, -110, 0), arm_l=(0, 40, 0), tail=(-14, 0, 0)),
        dict(body=(20, 0, -16, 0, -3, 0), top=(10, 0, 0), arm_r=(70, 10, 0), arm_l=(30, 0, 0), tail=(16, 0, 0)))))
