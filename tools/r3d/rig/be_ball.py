"""Beach Brawl, the fodder: a blown-up beach ball with a boxer's grin, flippers on its feet and its valve for an ear. Run: blender -b --python be_ball.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 214, 0), (128, 130, 0), None),
    'leg_l': ((100, 200, 0), (94, 232, 6), 'body'),
    'leg_r': ((156, 200, 0), (162, 232, 6), 'body'),
    'arm_l': ((52, 136, 10), (20, 116, 26), 'body'),
    'arm_r': ((204, 136, 10), (236, 116, 26), 'body'),
    'tail': ((176, 66, -6), (196, 42, -8), 'body'),
}
SKIN = ('#2f9fe0~wet', '#fff3dc~wet', '#ffc22e~wet', '#2f9fe0~wet', '#fff3dc~wet', '#ffc22e~wet')
C, R = (128, 124), 84


def build():
    m = BossModel('be_ball')
    m.part('body')
    rows = [(C[1] - math.cos(k * math.pi / 10) * R, math.sin(k * math.pi / 10) * R) for k in range(11)]
    rows[0], rows[-1] = (C[1] - R, 0), (C[1] + R, 0)
    # Six panels; a white one is in front, so the face is dark on pale.
    on = m.lathe(C[0], rows, lambda i, j: '#fffaf0~wet' if i in (0, 9) else SKIN[(1 + (j + 1) // 3) % 6], 18, 0)
    for j in range(6):  # the welded seams
        a = TAU * (j * 3 + 1.5 + 0.0) / 18 + TAU / 36 * 1
        m.tube([(128 + math.sin(a) * math.sin(t) * R * 1.004, C[1] - math.cos(t) * R, math.cos(a) * math.sin(t) * R * 1.004, 1.5) for t in (0.45, 1.0, 1.57, 2.14, 2.7)], '#d9c9b8', 3)
    eyes(m, 128, 100, 74, 26, 19, tilt=26)
    f = type('F', (), {'front': lambda s, x, y, out=0.0: on.front(x, y, -out)})()
    grin(m, f, 128, 146, 38, 30, 5, 1.6, 0.12)
    m.ball((66, 122, 62), (11, 8, 5), '#ff9ab8', 7, 3)
    m.ball((190, 122, 62), (11, 8, 5), '#ff9ab8', 7, 3)
    # The towel tied round its brow like a brawler's.
    m.tube([(128 + math.sin(a) * 57, 66 - 5 * math.cos(a), math.cos(a) * 57, 6.4) for a in (TAU * j / 12 for j in range(12))], lambda i, j: (CORAL, CREAM, TEAL, CREAM)[i % 4], 5, 1.0, True)
    m.part('tail')  # the valve, and the knot of the towel beside it
    m.tube([(174, 72, -4, 10), (184, 58, -6, 8), (190, 50, -8, 8)], '#ffe9c4~rubber', 7)
    m.ball((195, 44, -9), (10, 8, 10), CORAL, 7, 4)
    for dy in (-6, 12):
        m.tube([(184, 66, -4, 4), (206, 68 + dy, -4, 8), (226, 76 + dy * 1.7, -8, 7)], CREAM if dy > 0 else CORAL, 6, 0.4)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{n}')
        stub(m, s, 128 + s * 28, 128 + s * 34, 196, 238, '#ffc22e', 9)
        m.part(f'arm_{n}')
        paw(m, (128 + s * 78, 134, 8), (128 + s * 98, 140, 20), (128 + s * 108, 118, 32), 8, '#ffc22e', '#2f9fe0')
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=7, lean=4, tail=22))
