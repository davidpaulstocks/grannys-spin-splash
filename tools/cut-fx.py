"""Cuts the painted hit effects (_art_inbox/fx/, 2048 px sheets on pure white; places in tools/fx-sheets.json)
into public/sprites/fx/<id>.webp, one strip of equal cells per effect, and draws reports/fx-art-sheet.jpg.
For each cell: white flooded out from the edges, the paint's pale fringe shaved, a new Ink outline drawn round
every shape so it still reads at 60 px, the painted nozzle cut off, greys levelled so a tint shows its colour,
the core brightened. The impact frame is snapped to the game's three colours. No unedited AI output ships
(docs/R3D_ASSET_LOG.md). Run from the repo root: python3 tools/cut-fx.py [--src folder]"""
import argparse
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument("--src", default="_art_inbox/fx")
ap.add_argument("--out", default="public/sprites/fx")
ap.add_argument("--sheet", default="reports/fx-art-sheet.jpg")
A = ap.parse_args()
INK = (31, 33, 56)
GOLD = (255, 201, 60)
GREY_INK = (38, 38, 38)
SHAVE = 2  # px of the sheet taken off the paint's edge (the pale fringe)
SPECK = 420  # a loose drop smaller than this (sheet px) would be a black dot in the game: it is left out
os.makedirs(A.out, exist_ok=True)


def outside(rgb, white, holes):
    """Where the paper is: near-white joined to the window's edge, or to a hole seed (window px)."""
    pale = Image.fromarray(np.where(rgb.min(axis=2) >= white, 255, 0).astype(np.uint8))
    framed = Image.new("L", (pale.width + 2, pale.height + 2), 255)
    framed.paste(pale, (1, 1))
    for seed in [(0, 0), *holes]:
        if framed.getpixel(seed) == 255:
            ImageDraw.floodfill(framed, seed, 128)
        elif seed != (0, 0):
            print("  hole seed missed white:", seed)
    return np.array(framed)[1:-1, 1:-1] == 128


def grow(mask, px):
    """The mask grown (px > 0) or shaved (px < 0), with a round brush."""
    big = Image.fromarray(np.where(mask, 255, 0).astype(np.uint8))
    blurred = np.array(big.filter(ImageFilter.GaussianBlur(abs(px))), float)
    return blurred > (40 if px > 0 else 215)


def without_specks(shape):
    marks, _ = ndimage.label(shape)
    sizes = np.bincount(marks.ravel())
    sizes[0] = 0
    return sizes[marks] >= SPECK


def shine(rgb, inside, spec, i):
    """White only, on clear: the painted glints and the hot core, laid untinted over a tinted splat."""
    w = spec["window"]
    g = rgb.mean(axis=2)
    yy, xx = np.mgrid[0:w, 0:w]
    r = np.hypot(xx - w / 2, yy - w / 2) / (w * 0.15)
    glint = np.clip((g - 222) / 18, 0, 1)
    glow = np.clip(1.25 - r, 0, 1) * spec["core"][i] * (g > 120)
    out = np.full((w, w, 4), 255.0)
    out[..., 3] = np.maximum(glint, glow) * inside * 255
    return Image.fromarray(out.astype(np.uint8)).resize((spec["cell"], spec["cell"]), Image.LANCZOS)


def cell(sheet, spec, i):
    w = spec["window"]
    cx, cy = spec["centres"][i]
    box = (cx - w // 2, cy - w // 2, cx - w // 2 + w, cy - w // 2 + w)
    canvas = Image.new("RGB", (w, w), "white")
    canvas.paste(sheet.crop(box))
    rgb = np.array(canvas).astype(float)
    # paper beyond the sheet's edge comes back black from crop
    rgb[: max(0, -box[1])] = 255
    rgb[max(0, w - max(0, box[3] - sheet.height)):] = 255
    rgb[:, : max(0, -box[0])] = 255
    rgb[:, max(0, w - max(0, box[2] - sheet.width)):] = 255
    holes = [(x - box[0], y - box[1]) for x, y in spec.get("holes", [])
             if box[0] < x < box[2] and box[1] < y < box[3]]
    shape = ~outside(rgb, spec.get("white", 236), holes)
    shape = without_specks(shape)
    if spec.get("shine"):
        return shine(rgb, grow(shape, -12), spec, i)
    paint = grow(shape, -SHAVE)
    ring = grow(shape, spec.get("ring", 5))
    if spec.get("grey"):
        g = rgb.mean(axis=2)
        g = np.clip((g - 40) / (232 - 40), 0, 1) ** 0.72 * 255
        glow = spec.get("core", [0] * 9)[i]
        if glow:
            yy, xx = np.mgrid[0:w, 0:w]
            r = np.hypot(xx - w / 2, yy - w / 2) / (w * 0.17)
            g = g + (255 - g) * np.clip(1 - r, 0, 1) * glow * (g > 120)
        rgb = np.repeat(g[..., None], 3, axis=2)
    ink = GREY_INK if spec.get("grey") else INK
    out = np.zeros((w, w, 4))
    out[..., :3] = ink
    out[paint, :3] = rgb[paint]
    out[..., 3] = np.where(ring | paint, 255, 0)
    im = Image.fromarray(out.astype(np.uint8))
    cw, ch = spec["cell"], spec.get("cellH", spec["cell"])
    im = im.resize((cw, cw), Image.LANCZOS)
    top = (cw - ch) // 2
    return im.crop((0, top, cw, top + ch))


def poster(sheet, spec):
    """The impact frame: every pixel weighed toward Ink, white or gold, so the greys of the paint go."""
    n = spec["cell"]
    rgb = np.array(sheet).astype(float)
    source = np.array([(12, 18, 38), (255, 255, 255), (244, 175, 22)], float)
    near = ((rgb[:, :, None] - source) ** 2).sum(axis=3).argmin(axis=2)
    # no gold hair-line where white meets ink: gold only where a neighbourhood is gold
    gold = Image.fromarray(np.where(near == 2, 255, 0).astype(np.uint8)).filter(ImageFilter.MedianFilter(7))
    near = np.where((near == 2) & (np.array(gold) == 0), 0, near)
    flat = np.array([INK, (255, 255, 255), GOLD], np.uint8)[near]
    return Image.fromarray(flat).resize((n, n), Image.LANCZOS)


def save(im, spec):
    path = os.path.join(A.out, spec["id"] + ".webp")
    q = 88
    while True:
        im.save(path, "WEBP", quality=q, alpha_quality=90, method=6)
        if os.path.getsize(path) <= spec["maxKb"] * 1024 or q <= 40:
            break
        q -= 6
    print(spec["id"], im.size, os.path.getsize(path), "bytes, quality", q)


made = {}
for name, specs in json.load(open("tools/fx-sheets.json")).items():
    sheet = Image.open(os.path.join(A.src, name)).convert("RGB")
    for spec in specs:
        if spec.get("poster"):
            im = poster(sheet, spec)
        else:
            cells = [cell(sheet, spec, i) for i in range(len(spec["centres"]))]
            im = Image.new("RGBA", (sum(c.width for c in cells), cells[0].height))
            for i, c in enumerate(cells):
                im.paste(c, (i * c.width, 0))
        save(im, spec)
        made[spec["id"]] = (Image.open(os.path.join(A.out, spec["id"] + ".webp")).convert("RGBA"), spec)


def tint(im, colour):
    a = np.array(im).astype(float)
    a[..., :3] *= np.array(colour) / 255
    return Image.fromarray(a.astype(np.uint8))


def first(id_, i):
    im, spec = made[id_]
    return im.crop((i * spec["cell"], 0, (i + 1) * spec["cell"], im.height))


WATER, SLIME, PINK = (77, 179, 229), (127, 217, 90), (255, 107, 168)
SKY = (110, 215, 255)
# game frames from the combat feel review (one 390 x 844 phone frame out of each strip)
SHOTS = (
    ("garden", "reports/combatfeel-08a-boss-hit-full.jpg", (3, 20, 393, 864)),
    ("kitchen", "reports/combatfeel-10b-kitchen-kill-full.jpg", (948, 20, 1260, 681)),
)


def contact():
    """Every strip as shipped, then tinted, then the mock-ups: 390 x 844 phones at 2x, the splat 60 css px wide."""
    W = Image.new("RGB", (2360, 2560), (120, 150, 110))
    d = ImageDraw.Draw(W)
    y = 30
    for id_ in ("splat", "muzzle"):
        for col in ((255, 255, 255), SKY):
            im = tint(made[id_][0], col)
            W.paste(im, (30, y), im)
            d.text((34, y), id_ + (" as shipped" if col[0] == 255 else " tinted sky"), "white")
            y += 262
    x = 830
    for col in ((255, 255, 255), SKY):
        for id_ in ("spark", "mark"):
            im = tint(made[id_][0], col)
            W.paste(im, (x, 560 if col[0] == 255 else 820), im)
            x += im.width + 10
        x = 830
    for i, id_ in enumerate(("pieces_garden", "pieces_kitchen")):
        im = made[id_][0]
        W.paste(im, (1330 + i * 450, 60), im)
        d.text((1334 + i * 450, 44), id_, "white")
    im = made["impact"][0].convert("RGB")
    W.paste(im, (1800, 220))
    d.text((1800, 206), "impact", "white")
    core = made["splat_core"][0]
    W.paste(core, (1330, 340), core)
    d.text((1334, 320), "splat_core (white, laid over untinted)", "white")
    for k, (place, shot, box) in enumerate(SHOTS):
        bg = Image.open(shot).convert("RGB").crop(box)
        bg = bg.resize((780, round(bg.height * 780 / bg.width)), Image.LANCZOS).convert("RGBA")

        def put(im, cx, cy, wide):
            im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
            bg.alpha_composite(im, (cx - im.width // 2, cy - im.height // 2))

        def splat(i, colour, cx, cy, wide):
            put(tint(first("splat", i), colour), cx, cy, wide)
            if i < 3:
                put(first("splat_core", i), cx, cy, wide)

        for i in range(5):
            splat(i, SKY, 90 + i * 150, 860, 120)
        for i, c in enumerate((SKY, SLIME, PINK)):
            splat(2, c, 170 + i * 220, 1000, 120)
            put(tint(first("mark", i), SKY), 170 + i * 220, 1100, 120)
            put(first("pieces_" + place, i), 180 + i * 200, 470, 104)
        put(tint(first("spark", 0), (255, 235, 150)), 640, 680, 120)
        splat(1, SKY, 330, 660, 256)
        W.paste(bg.convert("RGB").crop((0, 380, 780, 1300)), (30 + k * 800, 1120))
        d.text((34 + k * 800, 1104), f"{place}, 2x phone: frames, tints and marks at 60 css px, one splat at 128", "white")
    W = W.crop((0, 0, 2340, 2060))
    W.save(A.sheet, quality=84)


contact()
