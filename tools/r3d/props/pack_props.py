"""Packs the renders of `garden_props.py` into the diorama's two atlases and writes where each prop lies.

Usage: python3 tools/r3d/props/pack_props.py <renders dir> public/r3d/diorama src/r3d/diorama/propsAtlas.data.ts
`garden_cover.webp` holds the bush and the tree creatures hide behind (a Phaser picture each); `garden_props.webp`
holds the rest, read by the stage's one shader. Each is cropped to its ink and given a 3 px clear margin.
"""
import json
import os
import sys

import random
import zlib

from PIL import Image, ImageDraw

SRC, OUT, DATA = sys.argv[1:4]
PAD = 3
COVER = {'bush': ('bush_a', 560), 'tree': ('tree', 440)}
PROPS = {'bush_b': 520, 'bush_c': 380, 'hedge': 640, 'stones': 240, 'birdbath': 220, 'barrow': 300, 'fartrees': 640}


INK = (18, 34, 58)
LEAFY = {'bush_a', 'bush_b', 'bush_c', 'hedge', 'tree', 'fartrees'}


def flecks(im, name):
    """The painted Garden's small leaf marks: a few short ink arcs scattered over the leaves, in their own scale."""
    d = ImageDraw.Draw(im)
    rng = random.Random(zlib.crc32(name.encode()))
    a = im.getchannel('A')
    r = max(5, im.width // 70)
    n = im.width * im.height // (r * r * 38)
    top = 0 if name != 'tree' else 0
    for _ in range(n):
        x, y = rng.randrange(im.width), rng.randrange(top, im.height)
        if a.getpixel((x, y)) < 250:
            continue
        r2 = r * rng.uniform(0.7, 1.2)
        d.arc((x - r2, y - r2, x + r2, y + r2), 195, 345, fill=INK + (255,), width=max(2, r // 3))


def prep(name, width):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    h = round(im.height * width / im.width)
    im = im.resize((width, h), Image.LANCZOS)
    if name in LEAFY:
        if name == 'tree':
            # Leaves only: the trunk's wood keeps its own grain.
            crown = im.crop((0, 0, im.width, int(im.height * 0.62)))
            flecks(crown, name)
            im.paste(crown, (0, 0))
        else:
            flecks(im, name)
    # Clear pixels carry the ink's colour, so scaling and mip-mapping leave no pale halo.
    clear = Image.new('RGBA', im.size, INK + (0,))
    clear.alpha_composite(im)
    return clear


def shelf(items, width):
    """Rows left to right; returns the sheet and each box [x, y, w, h]."""
    x = y = row = 0
    boxes = {}
    for key, im in items:
        if x + im.width + PAD > width:
            x, y, row = 0, y + row + PAD, 0
        boxes[key] = [x, y, im.width, im.height]
        x += im.width + PAD
        row = max(row, im.height)
    sheet = Image.new('RGBA', (width, y + row + PAD), (0, 0, 0, 0))
    for key, im in items:
        b = boxes[key]
        sheet.alpha_composite(im, (b[0], b[1]))
    return sheet, boxes


def save(sheet, name):
    # A clear pixel keeps its colour near the ink, so the soft edge of the scaling shows no halo.
    path = os.path.join(OUT, name)
    sheet.save(path, 'WEBP', quality=88, alpha_quality=92, method=6, exact=True)
    print(name, sheet.size, os.path.getsize(path) // 1024, 'KB')


cover, cb = shelf([(k, prep(n, w)) for k, (n, w) in COVER.items()], 1024)
save(cover, 'garden_cover.webp')
props, pb = shelf([(k, prep(k, w)) for k, w in PROPS.items()], 1024)
save(props, 'garden_props.webp')
with open(DATA, 'w') as f:
    f.write('/** Where each hand-modelled prop lies in its atlas, px (written by tools/r3d/props/pack_props.py: do not edit). */\n\n')
    f.write(f'export const COVER_BOXES: Record<string, readonly number[]> = {json.dumps(cb)};\n')
    f.write(f'export const PROP_BOXES: Record<string, readonly number[]> = {json.dumps(pb)};\n')
    f.write(f'export const PROPS_SIZE = {{ w: {props.width}, h: {props.height} }} as const;\n')
