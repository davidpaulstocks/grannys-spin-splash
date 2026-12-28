"""A ginger cat curled into a bun."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GINGER, STRIPE, CREAM = '#f3b177', '#d98546', '#fbe3c4'
m = Creature('cat').part('body')
m.egg((128, 146, -10), (112, 84, 74), lambda i, j: STRIPE if 0 < i < 5 and j % 3 == 1 else GINGER, 22, 8)
head = m.egg((150, 132, 58), (58, 48, 44), lambda i, j: STRIPE if i < 3 and j in (0, 2, 10) else GINGER, 12, 7)
for s in (-1, 1):
    x = 150 + s * 36
    m.rings([[(x - 17, 100, 52), (x + 17, 100, 52), (x, 100, 74)], [(x + s * 9, 62, 60)]], GINGER)
    m.rings([[(x - 9, 99, 70), (x + 9, 99, 70), (x, 98, 75)], [(x + s * 7, 74, 66)]], '#f39c94')
m.ball(head.front(150, 148, -8), (24, 15, 13), CREAM, 8, 5)
m.ball(head.front(150, 141, 5), (6, 4, 4), '#ec7f86', 6, 4)
m.part('ok_face')
for s in (-1, 1):
    m.smile(head, 150 + s * 24, 126, 10, 7, INK, 2.6)
    m.smile(Egg((150, 148, 92), (24, 15, 14)), 150 + s * 7, 150, 7, 5, INK, 2)
m.part('body')
here = head
for s in (-1, 1):
    m.part('hit_face')
    p = here.front(150 + s * 24, 126, 0)
    m.ball(p, (14, 15, 7), WHITE, 8, 4)
    m.ball((p[0], p[1], p[2] + 6), (6, 7, 3), INK, 7, 4)
m.gape(Egg((150, 148, 92), (30, 24, 12)), 150, 158, 10, 9, False, 'hit_face')
m.part('body')
for x in (112, 178):
    m.ball((x, 190, 66), (20, 13, 22), CREAM, 7, 4)
m.limb('tail', 26, 176, 10)
m.tube(spline([(28, 170, 6, 19), (48, 206, 48, 20), (104, 218, 72, 20), (160, 212, 78, 19), (190, 196, 74, 16)], 7),
       lambda i, j: CREAM if i >= 5 else (STRIPE if i % 2 else GINGER), 7)
finish(m)
