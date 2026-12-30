"""The Funfair's diorama pictures, drawn by code: the big top's wall strips, its ceiling, the circus things that stand on the sand, and the sand itself.

Usage: python3 tools/r3d/worlds/make_funfair.py public/r3d/diorama
Writes `funfair_atlas.webp` (every flat, one sheet), `funfair_sand.webp` (the floor's tile) and, beside this file,
`funfair_cuts.json` (each flat's outline in atlas px, for tools/r3d/models/funfair_stage.py) and `funfair_atlas.data.ts`
(where each flat lies, written to src/r3d/worlds/funfair/). Hand-written drawing code: no AI, no scan, no download. Licence: ours.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'diorama'))
from fairdraw import *  # noqa: E402,F403
from outline import trace  # noqa: E402

ATLAS = 1024
PAD = 6
CELL = 4
OUT = sys.argv[1]


def strip(variant):
    w, h = 76, 536
    im = canvas(w, h)
    body, dark, trim, pen = [(ROSE, ROSE_D, CREAM, GOLD), (CREAM, CREAM_D, ROSE, GOLD),
                             (SKY, SKY_D, CREAM, GOLD), (ROSE, ROSE_D, SKY, CREAM)][variant]
    # the hanging scallop at the top: a bump of the trim colour
    ellipse(im, (3, 8, w - 3, 8 + (w - 6)), trim, ink=2.4)
    rrect(im, (3, 46, w - 3, h - 2), 4, body, ink=2.4)
    d = ImageDraw.Draw(im)
    # the scallop sits in front of the canvas, drawn again clean so the line shows
    ellipse(im, (5, 14, w - 5, 14 + (w - 10)), trim, ink=2.2)
    ellipse(im, (w / 2 - 11, 36, w / 2 + 11, 58), pen, ink=1.8)
    # canvas folds: a dark and a light vertical band, a hem near the foot
    for x0, x1, c, a in ((3, 15, dark, 150), (w - 15, w - 3, dark, 90), (30, 40, CREAM, 55)):
        ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
        ImageDraw.Draw(ov).rectangle((x0 * SS, 80 * SS, x1 * SS, (h - 4) * SS), fill=c + (a,))
        im = Image.alpha_composite(im, ov)
    d = ImageDraw.Draw(im)
    d.line(s([(4, h - 44), (w - 4, h - 44)]), fill=dark + (255,), width=int(2.2 * SS))
    for x in range(10, w - 8, 12):
        d.line(s([(x, h - 40), (x + 4, h - 40)]), fill=INK + (200,), width=int(1.6 * SS))
    bulb(im, w / 2, 58, 5)
    return finish(im, w, h, 11 + variant)


def pole():
    w, h = 64, 640
    im = canvas(w, h)
    rrect(im, (16, 60, w - 16, h - 4), 8, WOOD, ink=2.6)
    # red twist
    for i in range(0, 15):
        y = 80 + i * 38
        poly(im, [(16, y), (w - 16, y + 18), (w - 16, y + 34), (16, y + 16)], RED, ink=1.4)
    ellipse(im, (10, 34, w - 10, 76), GOLD, ink=2.6)
    ellipse(im, (22, 8, w - 22, 44), GOLD, ink=2.6)
    return finish(im, w, h, 23)


def balloons():
    w, h = 150, 400
    im = canvas(w, h)
    # strings first
    cs = [(ROSE, 50, 70, 40), (SKY, 100, 90, 36), (GOLD, 75, 40, 36), (MINT, 38, 130, 32), (RED, 112, 146, 31)]
    for c, x, y, r in cs:
        line(im, [(x, y + r * 1.3), (x + (75 - x) * .25, 250), (75, 392)], INK, 1.6)
    for c, x, y, r in cs:
        poly(im, [(x - 3, y + r * 1.3 - 1), (x + 3, y + r * 1.3 - 1), (x, y + r * 1.3 + 7)], c, ink=1.6)
        ellipse(im, (x - r * .86, y - r, x + r * .86, y + r * 1.2), c, ink=2.4)
        ellipse(im, (x - r * .5, y - r * .7, x - r * .12, y - r * .15), tuple(min(255, v + 46) for v in c), ink=0)
    return finish(im, w, h, 31)


def bunting():
    w, h = 520, 150
    im = canvas(w, h)
    pts = [(x, 18 + 30 * math.sin(math.pi * x / w) ** 1.0) for x in range(0, w + 1, 10)]
    line(im, pts, WOOD_D, 3.2, ink=1.4)
    cols = [ROSE, GOLD, SKY, CREAM, RED, MINT]
    n = 12
    for i in range(n):
        x = 22 + i * (w - 44) / (n - 1)
        y = 18 + 30 * math.sin(math.pi * x / w)
        poly(im, [(x - 17, y), (x + 17, y), (x, y + 62)], cols[i % len(cols)], ink=2.2)
        if i % 2:
            star(im, x, y + 20, 7, CREAM, ink=1.2)
    return finish(im, w, h, 41)


def ball():
    w = h = 250
    im = canvas(w, h)
    ellipse(im, (10, 10, w - 10, h - 10), CREAM, ink=3)
    # coloured gores
    for i, c in enumerate((ROSE, SKY, GOLD, MINT, ROSE, SKY)):
        a0 = -90 + i * 60
        pts = [(w / 2, h / 2)] + [(w / 2 + (w / 2 - 12) * math.cos(math.radians(a0 + t)), h / 2 + (h / 2 - 12) * math.sin(math.radians(a0 + t))) for t in range(0, 61, 6)]
        poly(im, pts, c, ink=0, outline=False)
    d = ImageDraw.Draw(im)
    for i in range(6):
        a = math.radians(-90 + i * 60)
        d.line(s([(w / 2, h / 2), (w / 2 + (w / 2 - 10) * math.cos(a), h / 2 + (h / 2 - 10) * math.sin(a))]), fill=INK + (255,), width=int(2.2 * SS))
    d.ellipse(((10) * SS, 10 * SS, (w - 10) * SS, (h - 10) * SS), outline=INK + (255,), width=int(3 * SS))
    star(im, w / 2, h / 2, 24, GOLD, ink=2)
    ellipse(im, (50, 44, 100, 96), (255, 255, 255), ink=0)
    return finish(im, w, h, 53)


def hoop():
    w, h = 200, 380
    im = canvas(w, h)
    rrect(im, (w / 2 - 9, 190, w / 2 + 9, h - 38), 4, WOOD, ink=2.4)
    rrect(im, (w / 2 - 54, h - 44, w / 2 + 54, h - 6), 10, RED, ink=2.6)
    star(im, w / 2, h - 25, 11, GOLD, ink=1.4)
    d = ImageDraw.Draw(im)
    for r, c, wd in ((88, INK, 20), (88, GOLD, 13)):
        d.ellipse(((w / 2 - r) * SS, (100 - r) * SS + 0, (w / 2 + r) * SS, (100 + r) * SS), outline=c + (255,), width=int(wd * SS))
    for i in range(10):
        a = math.radians(i * 36)
        x, y = w / 2 + 88 * math.cos(a), 100 + 88 * math.sin(a)
        ellipse(im, (x - 6, y - 6, x + 6, y + 6), (ROSE, SKY, RED, MINT, CREAM)[i % 5], ink=1.6)
    return finish(im, w, h, 61)


def lamp():
    w, h = 92, 400
    im = canvas(w, h)
    rrect(im, (w / 2 - 6, 80, w / 2 + 6, h - 20), 3, INK, ink=0)
    rrect(im, (w / 2 - 26, h - 30, w / 2 + 26, h - 4), 6, GOLD_D, ink=2.4)
    # the lantern
    ellipse(im, (w / 2 - 34, 22, w / 2 + 34, 110), (255, 230, 150), ink=2.6)
    ellipse(im, (w / 2 - 22, 34, w / 2 + 22, 96), (255, 248, 210), ink=0)
    poly(im, [(w / 2 - 30, 24), (w / 2 + 30, 24), (w / 2 + 14, 4), (w / 2 - 14, 4)], RED, ink=2.4)
    for dx in (-18, 0, 18):
        line(im, [(w / 2 + dx, 30), (w / 2 + dx * 1.25, 104)], INK, 1.5)
    return finish(im, w, h, 71)


def pedestal():
    w, h = 220, 236
    im = canvas(w, h)
    rrect(im, (14, 150, w - 14, h - 8), 10, RED, ink=2.8)
    rrect(im, (34, 78, w - 34, 156), 12, GOLD, ink=2.8)
    ellipse(im, (28, 60, w - 28, 104), CREAM, ink=2.8)
    star(im, w / 2, 120, 22, RED, ink=2)
    for x in (44, 80, 116, 152, 176):
        star(im, x, 190, 9, GOLD, ink=1.4)
    return finish(im, w, h, 81)


def popcorn():
    w, h = 130, 96
    im = canvas(w, h)
    rng = np.random.default_rng(5)
    for x, y, r in ((30, 60, 17), (62, 44, 19), (96, 62, 16), (46, 38, 14), (82, 36, 14), (64, 66, 15), (22, 72, 12), (104, 74, 12)):
        ellipse(im, (x - r, y - r, x + r, y + r), CREAM, ink=1.8)
        ellipse(im, (x - r * .3, y - r * .1, x + r * .5, y + r * .55), (252, 214, 120), ink=0)
    return finish(im, w, h, 91)


def ticket():
    w, h = 120, 72
    im = canvas(w, h)
    poly(im, [(8, 14), (112, 6), (116, 58), (12, 66)], RED, ink=2.4)
    for i in range(4):
        ellipse(im, (22 + i * 22, 30, 32 + i * 22, 40), CREAM, ink=1.2)
    return finish(im, w, h, 101)


def streamer():
    w, h = 220, 120
    im = canvas(w, h)
    for i, c in enumerate((ROSE, SKY, GOLD)):
        pts = [(10 + t * 2, 70 + 32 * math.sin(t / 22 + i * 2) - i * 14) for t in range(0, 100, 4)]
        line(im, pts, c, 8, ink=1.6)
    return finish(im, w, h, 111)


def ceiling(w=256, h=384):
    """The big top's roof, seen from below: stripes fanning out from a point above the top, darker up in the roof, glowing round the lamps."""
    S = 2
    im = Image.new('RGB', (w * S, h * S), CREAM)
    d = ImageDraw.Draw(im)
    apex = (w * S / 2, -h * S * 0.55)
    cols = [ROSE, CREAM, SKY, CREAM]
    n = 16
    for i in range(n):
        a0 = math.radians(-90 - 46 + i * 92 / n + 90 - 90)
        pts = [apex]
        for t in (0, 1):
            a = math.radians(48 * (-1 + 2 * (i + t) / n) + 90)
            pts.append((apex[0] + math.cos(a) * h * S * 3, apex[1] + math.sin(a) * h * S * 3))
        d.polygon(pts, fill=cols[i % 4])
    a = np.array(im).astype(float)
    yy, xx = np.mgrid[0:h * S, 0:w * S]
    v = yy / (h * S)
    a *= (0.62 + 0.38 * v)[..., None] * np.array([1.0, 0.97, 1.02])
    glow = np.exp(-(((xx / (w * S) - .5) / .42) ** 2 + ((v - .92) / .5) ** 2))
    a += glow[..., None] * np.array([40, 26, 4])
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    # string lights hang in swags across it
    d = ImageDraw.Draw(out)
    for k, (y0, sag) in enumerate(((.46, .08), (.66, .06), (.84, .05))):
        pts = [(x, (y0 + sag * math.sin(math.pi * x / (w * S))) * h * S) for x in range(0, w * S + 1, 6)]
        d.line(pts, fill=INK, width=2 * S)
        for x in range(20 * S, w * S, 26 * S):
            y = (y0 + sag * math.sin(math.pi * x / (w * S))) * h * S
            d.ellipse((x - 7 * S, y - 7 * S, x + 7 * S, y + 7 * S), fill=(255, 226, 140))
            d.ellipse((x - 3 * S, y - 3 * S, x + 3 * S, y + 3 * S), fill=(255, 250, 220))
    return out.resize((w, h), Image.LANCZOS)


def sand(n=512):
    """The floor's tile: raked sand with sawdust, a few paw-sized tracks, ticket stubs and confetti."""
    rng = np.random.default_rng(9)
    big = n * 2
    base = np.array([236, 204, 148], float)
    im = Image.new('RGB', (big, big), tuple(int(v) for v in base))
    d = ImageDraw.Draw(im)
    # two broad raked bands (the tile is laid so bands run toward the back), a dark and a light
    d.rectangle((big // 2, 0, big, big), fill=tuple(int(v) for v in base * np.array([.9, .88, .84])))

    def wrap(fn):
        for ox in (-big, 0, big):
            for oy in (-big, 0, big):
                fn(ox, oy)
    for i in range(9000):
        x, y = rng.uniform(0, big, 2)
        c = tuple(int(v) for v in np.clip(base * rng.normal(1, .07), 0, 255))
        r = rng.uniform(1.2, 3.4)
        wrap(lambda ox, oy: d.ellipse((x + ox - r, y + oy - r, x + ox + r, y + oy + r), fill=c))
    im = im.filter(ImageFilter.GaussianBlur(1.0))
    d = ImageDraw.Draw(im)
    for i in range(46):
        x, y = rng.uniform(0, big, 2)
        L = rng.uniform(30, 90)
        c = (214, 176, 120)
        wrap(lambda ox, oy: d.line([(x + ox, y + oy), (x + ox + rng.normal(0, 3), y + oy - L)], fill=c, width=3))
    for i in range(34):
        x, y = rng.uniform(0, big, 2)
        col = [ROSE, SKY, GOLD, MINT, RED][i % 5]
        r = rng.uniform(4, 7)
        ang = rng.uniform(0, math.pi)
        wrap(lambda ox, oy: d.polygon([(x + ox + math.cos(ang) * r, y + oy + math.sin(ang) * r * .5), (x + ox - math.cos(ang) * r, y + oy - math.sin(ang) * r * .5), (x + ox + math.sin(ang) * r * .4, y + oy + math.cos(ang) * r * .4)], fill=col))
    for i in range(10):
        x, y = rng.uniform(0, big, 2)
        wrap(lambda ox, oy: d.ellipse((x + ox - 6, y + oy - 3, x + ox + 6, y + oy + 3), outline=(186, 148, 98), width=2))
    return im.resize((n, n), Image.LANCZOS)


def room(taken, w, h):
    cw, ch = -(-w // CELL), -(-h // CELL)
    n = len(taken)
    for y in range(n - ch + 1):
        for x in range(n - cw + 1):
            if not taken[y:y + ch, x:x + cw].any():
                taken[y:y + ch, x:x + cw] = True
                return x * CELL, y * CELL
    raise SystemExit(f'no room in the atlas for {w} by {h}')


def bleed(rgba, n=10):
    from scipy import ndimage as nd
    solid = rgba[..., 3] > 128
    i = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    out = rgba.copy()
    out[..., :3] = rgba[i[0], i[1], :3]
    return out


def main():
    pics = {
        'slat_a': strip(0), 'slat_b': strip(1), 'slat_c': strip(2), 'slat_d': strip(3),
        'pole': pole(), 'balloons': balloons(), 'bunting': bunting(), 'ball': ball(), 'hoop': hoop(),
        'lamp': lamp(), 'pedestal': pedestal(), 'popcorn': popcorn(), 'ticket': ticket(), 'streamer': streamer(),
    }
    arr = {k: np.array(v) for k, v in pics.items()}
    sky = np.dstack([np.array(ceiling()), np.full((384, 256), 255, np.uint8)])
    arr['sky'] = sky
    atlas = np.zeros((ATLAS, ATLAS, 4), np.uint8)
    taken = np.zeros((ATLAS // CELL, ATLAS // CELL), bool)
    cuts = {}
    boxes = {}
    for name in sorted(arr, key=lambda n: -arr[n].shape[0]):
        p = arr[name]
        h, w = p.shape[:2]
        x, y = room(taken, w + PAD * 2, h + PAD * 2)
        block = np.pad(p, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
        if name != 'sky':
            block[:PAD, :, 3] = block[-PAD:, :, 3] = 0
            block[:, :PAD, 3] = block[:, -PAD:, 3] = 0
        atlas[y:y + h + PAD * 2, x:x + w + PAD * 2] = block
        box = (x + PAD, y + PAD, w, h)
        boxes[name] = box
        scale = 1 if name == 'sky' else round(h / 900, 4)
        cuts[name] = {'box': box, 'scale': scale,
                      'edges': [] if name == 'sky' else trace(p[..., 3] > 90, box, 0),
                      'loops': [] if name == 'sky' else trace(p[..., 3] > 90, box, 3)}
    Image.fromarray(bleed(atlas)).save(os.path.join(OUT, 'funfair_atlas.webp'), quality=82, alpha_quality=90, method=6, exact=True)
    sand().save(os.path.join(OUT, 'funfair_sand.webp'), quality=74, method=6)
    with open(os.path.join(HERE, 'funfair_cuts.json'), 'w') as f:
        json.dump({'atlas': ATLAS, 'cuts': cuts}, f)
    sk = boxes['sky']
    print('sky box', sk, 'parts', sorted(n for n in cuts if cuts[n]['loops']))


main()
