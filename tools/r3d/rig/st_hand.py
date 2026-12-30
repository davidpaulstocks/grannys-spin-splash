"""Number One: the great foam hand of the front row, a pointing finger as tall as a door and a scowl in its palm. It floats, wags and pokes. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

FOAM, FOAM_DK, FOAM_LT, CUFF = '#f2659b', '#cf3f7c', '#ff8fb8', '#fbf1dc'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'palm': ((128, 192, 0), (128, 130, 0), 'body'),
    'point': ((106, 98, 0), (104, 58, 4), 'palm'),
    'tip': ((104, 58, 4), (102, 12, 8), 'point'),
    'thumb': ((66, 160, 6), (30, 116, 20), 'palm'),
    'curl_a': ((148, 104, 14), (150, 122, 40), 'palm'),
    'curl_b': ((182, 118, 12), (184, 136, 36), 'palm'),
}


class Slab:
    """The palm's front: a cushion."""

    def front(self, x, y, out=0.0):
        k = 1 - ((x - 128) / 78) ** 2 * 0.8 - ((y - 156) / 66) ** 2 * 0.8
        return (x, y, 14 + 27 * math.sqrt(max(0.0, k)) + out)


def build():
    m = BossModel('st_hand')
    m.part('body')
    m.lathe(128, [(196, 0), (198, 44), (206, 50), (222, 52), (240, 50), (248, 44), (249, 0)], lambda i, j: CUFF if i in (1, 2) else (SKY if i == 3 else CUFF), 15, 0, 0.66)
    for j in range(7):  # stars on the cuff
        a = math.radians(-66 + j * 22)
        m.ball((128 + math.sin(a) * 52, 230, math.cos(a) * 34), (5, 5, 3), PATCH, 5, 3)
    m.part('palm')
    m.ball((128, 156, 0), (78, 58, 41), FOAM, 16, 9)
    on = Slab()
    m.tube([(66, 186, 24, 5), (100, 198, 36, 5), (150, 199, 36, 5), (190, 186, 24, 5)], FOAM_DK, 5)
    cross_eyes(m, on, 146, 26, 16, 124, tilt=22)
    grin(m, on, 124, 177, 34, 16, 5, 2.2, 0.15)
    m.part('point')
    # Cut from a slab of foam: flat faced, square shouldered, a stripe round it.
    m.box((106, 86, 2), (58, 76, 38), FOAM, 9, (0, 0, -2))
    m.box((106, 104, 2), (62, 10, 42), SKY, 2, (0, 0, -2))
    m.box((105, 88, 2), (61, 10, 41), CUFF, 2, (0, 0, -2))
    m.part('tip')
    m.plate([(76, 62, 21), (75, 34, 21), (102, 6, 21), (131, 34, 21), (131, 62, 21)], 38, FOAM, 6)
    star = [(103 + math.sin(math.pi * i / 5) * (17 if i % 2 == 0 else 7.5), 42 - math.cos(math.pi * i / 5) * (17 if i % 2 == 0 else 7.5), 25) for i in range(10)]
    m.plate(star, 6, PATCH, 0)
    m.part('thumb')
    m.tube(spline([(76, 168, 6, 25), (50, 148, 12, 22), (34, 122, 18, 17)], 4), FOAM, 9, 0.9)
    for k, (x, y, r) in enumerate(((151, 112, 24), (186, 126, 21))):
        m.part('curl_' + 'ab'[k])
        m.ball((x, y, 14), (r, r * 1.02, 32), FOAM, 11, 7)
        m.ball((x, y + 13, 30), (r * 0.94, r * 0.62, 20), FOAM_LT, 9, 5)
        m.tube([(x - r * 0.8, y + 4, 36, 2.6), (x, y + 6, 45, 3), (x + r * 0.8, y + 4, 36, 2.6)], FOAM_DK, 4)
    return m


def clips():
    kin = {'thumb': (4, 8, 0, .2), 'curl_a': (7, 0, 0, .1), 'curl_b': (7, 0, 0, .25)}

    def wag(p, k):  # the great finger wags: no, no, no
        return dict(palm=(sw(p, 3 * k), sw(p, 7 * k), sw(p, 6 * k, .3)), point=(0, sw(p, 9 * k, -.08), 0), tip=(0, sw(p, 14 * k, -.18), 0))
    poke = once(18, [
        (0, wag(0, 1)),
        (6, dict(body=(-20, 0, 0, 0, 5, 1), palm=(-14, 0, 0), point=(-12, 0, 0), tip=(-20, 0, 0), thumb=(0, 20, 0))),
        (9, dict(body=(26, 0, 0, 0, -9, 0), palm=(22, 0, 0), point=(20, 0, 0), tip=(12, 0, 0), thumb=(10, -16, 0))),
        (12, dict(body=(10, 0, 0, 0, -3, 0), palm=(8, 0, 0))),
        (18, wag(0, 1)),
    ])
    c = flyers(kin, wag, length=24, step=2, lean=5, bob=2.0, strike=poke, slow=36)
    # Too big to spin like a wasp: beaten, it swoons, folds its finger and sinks.
    c['defeat'] = once(24, [
        (0, wag(0, 1)),
        (3, dict(body=(-30, 12, 14, 0, 0, 5), palm=(-14, 0, 0), point=(-20, -10, 0), tip=(-40, 0, 0), thumb=(0, 50, 0))),
        (8, dict(body=(-10, -24, -30, 0, 0, 2), palm=(0, -12, 0), point=(24, 20, 0), tip=(50, 0, 0), thumb=(0, -10, 0))),
        (15, dict(body=(-18, 20, 26), palm=(0, 10, 0), point=(40, -14, 0), tip=(76, 0, 0), thumb=(0, 40, 0))),
        (24, dict(body=(-24, 0, 0, 0, 0, -2), palm=(10, 0, 0), point=(58, 0, 0), tip=(86, 0, 0), thumb=(20, 20, 0), curl_a=(-20, 0, 0), curl_b=(-20, 0, 0))),
    ])
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
