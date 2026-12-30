"""Packs the Workshop's prop renders and draws its back wall and floor, all by code (no scan, no AI picture).

Usage: python3 tools/r3d/props/pack_workshop.py <renders dir> public/r3d/diorama src/r3d/worlds/workshop/workshopAtlas.data.ts
Writes `workshop_props.webp` (the props atlas), `workshop_atlas.webp` (the back wall, in the box the data file names) and
`workshop_floor.webp` (one seamless tile of plank floor), and the data file with where each prop lies.
"""
import json
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT, DATA = sys.argv[1:4]
PAD = 3
INK = (44, 26, 34)
PROPS = {'pegboard': 700, 'shelf': 380, 'workbench': 560, 'crates': 380, 'barrel': 230, 'tyres': 240, 'anvil': 270,
         'toolbox': 230, 'gears': 350, 'lamp': 130, 'sawhorse': 300, 'paintcans': 200, 'ladder': 130, 'window': 300}


def prep(name, width):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    clear = Image.new('RGBA', im.size, INK + (0,))
    clear.alpha_composite(im)
    return clear


def shelf(items, width):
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


def periodic_grain(w, h, rng, freqs):
    """Streaks that run along x and repeat over the tile (integer frequencies only)."""
    xs = np.arange(w)[None, :] / w * 2 * np.pi
    ys = np.arange(h)[:, None]
    out = np.zeros((h, w))
    for f, a in freqs:
        ph = rng.uniform(0, 6.28, size=(h, 1))
        out += a * np.sin(xs * f + ph + ys * 0.35)
    return out


def boards(w, h, count, base, seed, wall):
    rng = np.random.default_rng(seed)
    r = random.Random(seed)
    img = np.zeros((h, w, 3))
    bh = h / count
    grain = periodic_grain(w, h, rng, [(3, 0.03), (7, 0.025), (13, 0.02), (29, 0.014)])
    for i in range(count):
        y0, y1 = int(i * bh), int((i + 1) * bh)
        tone = np.array(base) * r.uniform(0.88, 1.08) * np.array([r.uniform(.96, 1.04), 1, r.uniform(.94, 1.04)])
        img[y0:y1] = tone
        # The seam above each board is dark, its first rows lit.
        img[y0:y0 + 3] *= 0.45
        img[y0 + 3:y0 + 6] *= 1.08
    img *= (1 + grain)[:, :, None]
    im = Image.fromarray(np.clip(img, 0, 255).astype('uint8'), 'RGB')
    d = ImageDraw.Draw(im)
    for i in range(count):
        y0 = int(i * bh)
        # Staggered butt joints.
        for _ in range(1 if not wall else 1):
            x = r.randrange(w // 6, w - w // 6)
            d.line((x, y0 + 3, x, int(y0 + bh)), fill=(52, 34, 30), width=3)
            for ny in (y0 + 14, int(y0 + bh - 14)):
                for nx in (x - 10, x + 10):
                    d.ellipse((nx - 2, ny - 2, nx + 2, ny + 2), fill=(60, 40, 36))
        # A knot now and then.
        if r.random() < 0.45:
            kx, ky = r.randrange(40, w - 40), int(y0 + bh * r.uniform(0.35, 0.65))
            d.ellipse((kx - 9, ky - 5, kx + 9, ky + 5), outline=(96, 62, 42), width=2)
            d.ellipse((kx - 4, ky - 2, kx + 4, ky + 2), fill=(88, 56, 40))
    return im


def floor_tile():
    im = boards(512, 512, 4, (150, 112, 88), 3, False).convert('RGBA')
    d = ImageDraw.Draw(im, 'RGBA')
    r = random.Random(11)
    # Oil stains and sawdust, drawn wrapped so the tile stays seamless.
    for _ in range(1):
        x, y, rad = r.randrange(512), r.randrange(40, 470), r.randrange(30, 56)
        for dx in (-512, 0, 512):
            d.ellipse((x + dx - rad, y - rad * .45, x + dx + rad, y + rad * .45), fill=(96, 70, 62, 34))
    for _ in range(160):
        x, y = r.randrange(512), r.randrange(512)
        d.ellipse((x, y, x + 3, y + 2), fill=(236, 206, 150, 150))
    return im.convert('RGB').filter(ImageFilter.GaussianBlur(0.6))


def wall():
    im = boards(1024, 1024, 16, (206, 166, 118), 5, True)
    # A pale wash high on the left, as lamp light falls, and a dark wainscot rail low down.
    a = np.asarray(im).astype(float)
    yy, xx = np.mgrid[0:1024, 0:1024]
    wash = 1.0 + 0.16 * np.exp(-((xx - 260) ** 2 + (yy - 260) ** 2) / (2 * 340 ** 2))
    a *= wash[:, :, None]
    a[880:] *= 0.8
    a[876:884] = [74, 48, 38]
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGB')


props, boxes = shelf([(k, prep(k, w)) for k, w in PROPS.items()], 1024)
path = os.path.join(OUT, 'workshop_props.webp')
props.save(path, 'WEBP', quality=88, alpha_quality=92, method=6, exact=True)
print('workshop_props.webp', props.size, os.path.getsize(path) // 1024, 'KB')
wall().save(os.path.join(OUT, 'workshop_atlas.webp'), 'WEBP', quality=84, method=6)
floor_tile().save(os.path.join(OUT, 'workshop_floor.webp'), 'WEBP', quality=84, method=6)
for n in ('workshop_atlas.webp', 'workshop_floor.webp'):
    print(n, os.path.getsize(os.path.join(OUT, n)) // 1024, 'KB')
with open(DATA, 'w') as f:
    f.write('/** Where each Workshop prop lies in its atlas, px (written by tools/r3d/props/pack_workshop.py: do not edit). */\n\n')
    f.write(f'export const WORKSHOP_BOXES = {json.dumps(boxes)} as const;\n')
    f.write(f'export const WORKSHOP_PROPS_SIZE = {{ w: {props.width}, h: {props.height} }} as const;\n')
