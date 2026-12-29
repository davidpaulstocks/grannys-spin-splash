"""The Funfair's cover and props, drawn by code (no AI, no scan): `python3 tools/r3d/worlds/make_funfair_props.py public/r3d/diorama src/r3d/worlds/funfair/propsAtlas.data.ts`.

Cover (what creatures hide behind): a ticket booth ('bush' slot) and a striped tent stall ('tree' slot).
Props (set dressing on the sand): a crate stack, a toppled drum, a popcorn cart, a row of tent-wall panels far back, a stool.
"""
import math
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from fairdraw import *  # noqa: E402,F403


def booth():
    w, h = 560, 337
    im = canvas(w, h)
    rrect(im, (60, 130, 500, 322), 10, ROSE, ink=3.2)
    for i in range(0, 8):  # cream stripes on the walls
        poly(im, [(60 + i * 55, 130), (60 + i * 55 + 27, 130), (60 + i * 55 + 27, 322), (60 + i * 55, 322)], CREAM, ink=0, outline=False)
    rrect(im, (60, 130, 500, 322), 10, (0, 0, 0), ink=0) if False else None
    ImageDraw.Draw(im).rounded_rectangle((60 * SS, 130 * SS, 500 * SS, 322 * SS), 10 * SS, outline=INK + (255,), width=int(3.2 * SS))
    rrect(im, (130, 170, 430, 270), 8, (60, 40, 70), ink=3)       # the window (dark inside)
    rrect(im, (118, 262, 442, 288), 6, WOOD, ink=3)                 # the counter
    poly(im, [(30, 140), (530, 140), (480, 60), (80, 60)], RED, ink=3.2)   # the roof
    for i in range(6):
        poly(im, [(80 + i * 66, 60), (80 + i * 66 + 33, 60), (30 + i * 83 + 41, 140), (30 + i * 83, 140)], CREAM, ink=0, outline=False)
    ImageDraw.Draw(im).line(s([(30, 140), (530, 140), (480, 60), (80, 60), (30, 140)]), fill=INK + (255,), width=int(3.2 * SS))
    for i in range(9):  # scalloped valance
        ellipse(im, (30 + i * 55.5, 126, 30 + i * 55.5 + 55, 160), GOLD if i % 2 else RED, ink=2.4)
    star(im, 280, 24, 22, GOLD, ink=2.6)
    rrect(im, (262, 36, 298, 62), 4, WOOD, ink=2)
    for x in (150, 280, 410):
        bulb(im, x, 177, 5)
    return finish(im, w, h, 201)


def tent():
    w, h = 440, 506
    im = canvas(w, h)
    cols = [ROSE, CREAM]
    n = 8
    top = (w / 2, 30)
    for i in range(n):
        x0 = 20 + i * (w - 40) / n
        x1 = x0 + (w - 40) / n
        poly(im, [top, (x0, 360), (x1, 360)], cols[i % 2], ink=0, outline=False)
    ImageDraw.Draw(im).line(s([(20, 360), top, (w - 20, 360)]), fill=INK + (255,), width=int(3.4 * SS))
    for i in range(n):  # scalloped hem
        ellipse(im, (20 + i * (w - 40) / n, 340, 20 + (i + 1) * (w - 40) / n, 396), SKY if i % 2 else GOLD, ink=2.6)
    rrect(im, (60, 392, w - 60, 500), 10, ROSE_D, ink=3.2)   # wall
    poly(im, [(w / 2 - 54, 500), (w / 2 + 54, 500), (w / 2 + 40, 408), (w / 2 - 40, 408)], (60, 40, 70), ink=3)  # doorway
    poly(im, [(w / 2 - 54, 500), (w / 2 - 12, 500), (w / 2 - 20, 408), (w / 2 - 40, 408)], RED, ink=2.6)
    poly(im, [(w / 2 + 54, 500), (w / 2 + 12, 500), (w / 2 + 20, 408), (w / 2 + 40, 408)], RED, ink=2.6)
    rrect(im, (w / 2 - 3, 4, w / 2 + 3, 40), 2, WOOD_D, ink=1.6)
    poly(im, [(w / 2 + 3, 4), (w / 2 + 52, 16), (w / 2 + 3, 28)], GOLD, ink=2.2)
    return finish(im, w, h, 211)


def crates():
    w, h = 300, 260
    im = canvas(w, h)

    def crate(x, y, sz, c):
        rrect(im, (x, y, x + sz, y + sz), 6, c, ink=3)
        ImageDraw.Draw(im).line(s([(x + 8, y + 8), (x + sz - 8, y + sz - 8)]), fill=INK + (255,), width=int(2.6 * SS))
        ImageDraw.Draw(im).line(s([(x + sz - 8, y + 8), (x + 8, y + sz - 8)]), fill=INK + (255,), width=int(2.6 * SS))
        ImageDraw.Draw(im).rectangle((x * SS + 3 * SS, y * SS + 3 * SS, (x + sz) * SS - 3 * SS, (y + sz) * SS - 3 * SS), outline=WOOD_D + (255,), width=3 * SS)
    crate(14, 128, 128, WOOD)
    crate(156, 138, 118, (214, 150, 100))
    crate(60, 18, 112, RED)
    star(im, 116, 74, 24, GOLD, ink=2)
    return finish(im, w, h, 221)


def drum():
    w, h = 220, 220
    im = canvas(w, h)
    rrect(im, (28, 70, 192, 200), 14, RED, ink=3.2)
    ellipse(im, (28, 44, 192, 100), CREAM, ink=3.2)
    for i in range(7):
        x = 38 + i * 24
        ImageDraw.Draw(im).line(s([(x, 80), (x + 12 * (1 if i % 2 else -1) + 12, 190)]), fill=GOLD + (255,), width=int(4 * SS))
    for i in range(0, 8):
        ellipse(im, (32 + i * 20, 190, 42 + i * 20, 200), GOLD, ink=1.2)
    line(im, [(70, 28), (96, 52)], WOOD, 9, ink=2)
    line(im, [(130, 28), (110, 52)], WOOD, 9, ink=2)
    return finish(im, w, h, 231)


def cart():
    w, h = 340, 300
    im = canvas(w, h)
    rrect(im, (50, 130, 290, 240), 10, RED, ink=3.2)
    rrect(im, (70, 90, 270, 150), 6, SKY_D if False else (200, 232, 248), ink=3)
    for i in range(6):
        poly(im, [(30 + i * 46, 80), (76 + i * 46, 80), (76 + i * 46, 100), (30 + i * 46, 100)], CREAM if i % 2 else ROSE, ink=1.6)
    poly(im, [(20, 90), (320, 90), (290, 30), (50, 30)], ROSE, ink=3.2)
    for i in range(5):
        poly(im, [(50 + i * 48, 30), (74 + i * 48, 30), (70 + i * 60 - 20 + 20, 90), (44 + i * 60, 90)], CREAM, ink=0, outline=False)
    ImageDraw.Draw(im).line(s([(20, 90), (320, 90), (290, 30), (50, 30), (20, 90)]), fill=INK + (255,), width=int(3.2 * SS))
    for x, y, r in ((130, 120, 14), (160, 112, 16), (200, 120, 14), (235, 116, 13), (95, 118, 12)):
        ellipse(im, (x - r, y - r, x + r, y + r), CREAM, ink=1.6)
    for cx in (96, 244):
        ellipse(im, (cx - 36, 214, cx + 36, 286), WOOD, ink=3.2)
        ellipse(im, (cx - 12, 238, cx + 12, 262), GOLD, ink=2)
    star(im, 170, 190, 18, GOLD, ink=2)
    return finish(im, w, h, 241)


def panels():
    w, h = 640, 138
    im = canvas(w, h)
    for i in range(10):
        c = (ROSE, CREAM)[i % 2]
        poly(im, [(i * 64, 20), (i * 64 + 64, 20), (i * 64 + 64, h - 4), (i * 64, h - 4)], c, ink=2.4)
    for i in range(10):
        ellipse(im, (i * 64 + 2, 4, i * 64 + 62, 56), (GOLD, RED)[i % 2], ink=2.4)
    return finish(im, w, h, 251)


def stool():
    w, h = 240, 190
    im = canvas(w, h)
    for dx in (-62, -20, 20, 62):
        line(im, [(120 + dx * .8, 120), (120 + dx * 1.3, 180)], WOOD_D, 11, ink=2)
    ellipse(im, (30, 70, 210, 140), GOLD, ink=3.2)
    ellipse(im, (30, 52, 210, 118), ROSE, ink=3.2)
    star(im, 120, 84, 20, CREAM, ink=1.8)
    return finish(im, w, h, 261)


def pack(items, size, out, tag):
    atlas = Image.new('RGBA', size, (0, 0, 0, 0))
    boxes = {}
    x = y = row = 0
    for name, im in items:
        if x + im.width > size[0]:
            x, y, row = 0, y + row + 3, 0
        atlas.paste(im, (x, y))
        boxes[name] = (x, y, im.width, im.height)
        x += im.width + 3
        row = max(row, im.height)
    h = y + row
    atlas = atlas.crop((0, 0, size[0], h))
    return atlas, boxes


def bleed(img):
    from scipy import ndimage as nd
    a = np.array(img)
    solid = a[..., 3] > 128
    i = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    a[..., :3] = a[i[0], i[1], :3]
    return Image.fromarray(a)


def main():
    out, ts = sys.argv[1], sys.argv[2]
    cover, cb = pack([('bush', booth()), ('tree', tent())], (1024, 4096), out, 'cover')
    props, pb = pack([('panels', panels()), ('cart', cart()), ('crates', crates()), ('drum', drum()), ('stool', stool())], (1024, 4096), out, 'props')
    bleed(cover).save(os.path.join(out, 'funfair_cover.webp'), quality=82, alpha_quality=90, method=6, exact=True)
    bleed(props).save(os.path.join(out, 'funfair_props.webp'), quality=82, alpha_quality=90, method=6, exact=True)
    fmt = lambda d: '{ ' + ', '.join(f'{k}: [{", ".join(map(str, v))}]' for k, v in d.items()) + ' }'
    with open(ts, 'w') as f:
        f.write('/** Where each of the Funfair\'s covers and props lies in its picture, px (written by tools/r3d/worlds/make_funfair_props.py: do not edit). */\n\n')
        f.write(f'export const FUNFAIR_COVER_BOXES: Record<string, readonly number[]> = {fmt(cb)};\n')
        f.write(f'export const FUNFAIR_PROP_BOXES: Record<string, readonly number[]> = {fmt(pb)};\n')
        f.write(f'export const FUNFAIR_PROPS_SIZE = {{ w: {props.width}, h: {props.height} }} as const;\n')
    print(cb, pb, props.size)


main()
