"""The snow globe, the place's giant: a hut and two firs in a bowl of blue air on a navy and gold foot. The front of the glass is left out, so what is
inside is seen; its rim and two streaks of shine stand for it."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, EDGE, NAVY, GLASS, GLASS_IN, SNOW = '#ffc93c~gold', '#d9952a~gold', '#2c4a9e~wet', '#6fb4ea~wet', '#a9dcfb', '#f6fbff'
FIR, FIR_DK, WALL, WALL_DK, LIT = '#2f9a7c', '#1f6f63', '#ff7a62', '#d2503f', '#ffe27a'
m = Creature('snow_globe').part('body')
m.lathe(128, [(196, 0), (197, 70), (206, 78), (212, 74), (232, 82), (238, 92), (248, 92), (250, 0)], lambda i, j: GOLD_ if i in (1, 5, 6) else (EDGE if i == 2 else NAVY), 16)
m.ball((128, 222, 78), (12, 9, 5), GOLD_, 8, 3)
for s in (-1, 1):
    m.tube([(128 + s * 24, 222, 76, 3), (128 + s * 40, 217, 68, 3), (128 + s * 54, 225, 56, 3)], GOLD_, 5)
# The bowl: open to the eye past its rim, thick as glass.
C, R, N = (128, 112, 0), 92, 18
turn = lambda r, z: [(C[0] + math.sin(2 * math.pi * j / N) * r, C[1] - math.cos(2 * math.pi * j / N) * r, z) for j in range(N)]
ang = [90, 70, 50, 30, 12]
back = [turn(R * math.sin(math.radians(a)), -R * math.cos(math.radians(a)) * .96 + 14) for a in ang]
into = [turn((R - 7) * math.sin(math.radians(a)), -(R - 7) * math.cos(math.radians(a)) * .96 + 14) for a in ang]
m.rings([[(128, 112, -R * .96 + 14)], *back[::-1], turn(R, 26), turn(R - 7, 26), *into, [(128, 112, -(R - 7) * .96 + 14)]],
        lambda i, j: GLASS if i < 6 else ('#d8f3ff~wet' if i == 6 else GLASS_IN))
m.ball((128, 176, 4), (76, 26, 56), SNOW, 12, 5)
m.box((128, 146, 16), (62, 44, 40), WALL, 2)
for s in (-1, 1):
    m.box((128 + s * 20, 116, 16), (56, 12, 52), SNOW, 3, (0, 0, s * 34))
m.box((150, 100, 10), (13, 26, 13), WALL_DK, 0)
m.box((150, 86, 10), (17, 7, 17), SNOW, 0)
m.box((116, 152, 37), (16, 32, 4), '#8a4a34', 0)
m.box((142, 146, 37), (17, 17, 4), LIT, 0)
m.tube([(142, 137, 40, 1.6), (142, 155, 40, 1.6)], WALL_DK, 4)
for x, y, k, z in ((72, 160, 1.0, 8), (188, 164, .86, 6)):
    for i in range(3):
        m.lathe(x, [(y - (78 - i * 20) * k, 0), (y - (76 - i * 20) * k, 3), (y - (44 - i * 20) * k, (17 + i * 5) * k), (y - (42 - i * 20) * k, 0)], FIR_DK if i % 2 else FIR, 8, z)
    m.ball((x, y - 74 * k, z), 5.6 * k, SNOW, 6, 4)
for k in range(10):
    a, r = k * 2.4, 26 + (k * 37 % 46)
    m.ball((128 + math.sin(a) * r, 78 - math.cos(a) * r * .55, 12 + k % 3 * 12), 3.6 + k % 3, WHITE, 5, 2)
m.tube([(58, 84, 40, 3), (70, 60, 44, 5), (90, 44, 42, 3)], WHITE, 5)
finish(m)
