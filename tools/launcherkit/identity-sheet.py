#!/usr/bin/env python3
"""Draws the identity sheet a reviewer scores launchers from (docs/LAUNCHER_PIPELINE.md, steps 8 and 9).

    python3 tools/launcherkit/identity-sheet.py <id> [<id> ...] --out reports/launchers/<name>.jpg

For each launcher one block: its card, rig a, rig b, rig c and projectile side by side (card and rig 360 px
tall, the projectile at its own size), its id, name, engine and class under them with each file's size;
then the same five as flat black silhouettes at 96 px on a pale plate, and an "a over b" difference: what
moved between rest and drawn in red over the still parts in grey, with the share of the launcher that
moved (the gate's check 7 asks for a sixth or more). Rig a carries the ties (green dots) and the seat (a
magenta cross) from tools/launcherkit/out/art.json; b and c carry their own ties. Every block is drawn on
dark navy (#1F2138) and again on mid-grey (#808080), so a white fringe shows on one or the other. It reads
the CUT pictures in public/sprites/launchers/ (exactly what ships), never the raws. JPEG quality 88, at most
2400 px wide: blocks are laid left to right and wrap into rows.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import kit  # noqa: E402  (first: it finds numpy and PIL when the tool is run as `python3 -I`)
import numpy as np  # noqa: E402
import record  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from scipy import ndimage as ndi  # noqa: E402

NAVY, GREY, PLATE = (0x1F, 0x21, 0x38), (0x80, 0x80, 0x80), (0xF5, 0xF2, 0xE8)
INK, CLOUD = (0x1F, 0x21, 0x38), (0xF5, 0xF2, 0xE8)
GREEN, MAGENTA, RED, STILL = (40, 220, 90), (255, 0, 200), (230, 30, 40), (150, 150, 160)
TALL, SIL, DIFF = 360, 96, 150  # heights: card and rig, silhouettes, the difference picture
PAD, GAP = 24, 20
MAX_W = 2400
MOVED = 40  # a pixel whose colour changes by more than this (mean over the channels) between a and b moved
FONT = os.path.join(kit.ROOT, "public/fonts/fredoka.woff2")


def font(size, weight="SemiBold"):
    """Fredoka at `size` px (the game's own type), or PIL's default when it cannot be loaded."""
    try:
        f = ImageFont.truetype(FONT, size)
        f.set_variation_by_name(weight)
        return f
    except (OSError, ValueError):
        return ImageFont.load_default()


def picture(path):
    """A cut picture as RGBA, or None when it is not on disk."""
    return Image.open(path).convert("RGBA") if os.path.exists(path) else None


def at_height(im, h):
    """`im` scaled to `h` px tall."""
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)


def marked(im, ties, seat):
    """A rig frame with its ties (green dots) and, when given, the seat (a magenta cross) drawn on."""
    im = im.copy()
    d = ImageDraw.Draw(im)
    w, h = im.size
    r = max(4, round(h * 0.014))
    for x, y in ((ties[0], ties[1]), (ties[2], ties[3])) if ties else ():
        d.ellipse((x * w - r, y * h - r, x * w + r, y * h + r), fill=GREEN, outline=INK, width=2)
    if seat:
        x, y = seat[0] * w, seat[1] * h
        for dx, dy in ((1, 0), (0, 1)):
            d.line((x - 2 * r * dx, y - 2 * r * dy, x + 2 * r * dx, y + 2 * r * dy), fill=INK, width=6)
            d.line((x - 2 * r * dx, y - 2 * r * dy, x + 2 * r * dx, y + 2 * r * dy), fill=MAGENTA, width=3)
    return im


def silhouette(im, h):
    """The picture as a flat black shape `h` px tall."""
    a = np.asarray(at_height(im, h))[:, :, 3] > 128
    out = np.zeros(a.shape + (4,), np.uint8)
    out[a] = (0, 0, 0, 255)
    return Image.fromarray(out)


def moved(a, b):
    """What changed between rest (a) and drawn (b): a picture (red over grey) and the share of a that moved."""
    pa, pb = np.asarray(a).astype(int), np.asarray(b).astype(int)
    sa, sb = pa[:, :, 3] > 128, pb[:, :, 3] > 128
    change = np.abs(pa[:, :, :3] - pb[:, :, :3]).mean(axis=2) > MOVED
    m = ndi.binary_opening((sa ^ sb) | (sa & sb & change), iterations=1)
    out = np.zeros(sa.shape + (4,), np.uint8)
    out[sa | sb] = (*STILL, 255)
    out[m] = (*RED, 255)
    return Image.fromarray(out), float(m.sum() / max(1, sa.sum()))


def placeholder(w, h, text, ground):
    """An empty frame where a picture is missing."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    col = CLOUD if ground == NAVY else INK
    d.rounded_rectangle((2, 2, w - 3, h - 3), radius=16, outline=col, width=2)
    d.text((w / 2, h / 2), text, fill=col, font=font(20, "Regular"), anchor="mm")
    return im


def views(lid):
    """The five cut pictures of a block, [(label, view key, RGBA or None)]."""
    files = record.files_of(lid)
    keys = [("card", "card"), ("rig a", "a"), ("rig b", "b"), ("rig c", "c"), ("projectile", "ammo")]
    return [(label, key, picture(files[key])) for label, key in keys]


def shown(key, im, rec):
    """How a picture is shown: card and rig 360 px tall (a rig with its marks), the projectile as it is."""
    if im is None or key == "ammo":
        return im
    im = at_height(im, TALL)
    if key == "card":
        return im
    ties = rec.get("ties")
    return marked(im, ties[kit.FRAMES.index(key)] if ties else None, rec.get("seat") if key == "a" else None)


def info_line(rec):
    """The sizes and measurements under a block's title."""
    kb = rec.get("kb", {})
    parts = []
    if "card" in kb:
        parts.append(f"card {kb['card']} KB, hero {kb.get('hero', '-')} KB")
    if "a" in kb:
        parts.append("rig " + " / ".join(f"{kb[f]}" for f in kit.FRAMES if f in kb) + " KB")
        parts.append(f"top {rec['top']}  seat {rec['seat'][0]}, {rec['seat'][1]}")
    if "ammo" in kb:
        parts.append(f"projectile {kb['ammo']} KB")
    if rec.get("parts"):
        parts.append("parts: body and two arms")
    return "    ".join(parts) or "nothing cut yet"


def block(lid, ground, art):
    """One launcher's block on one ground."""
    rec = art.get(lid, {})
    order, name, engine, scale = kit.row(lid)
    pics = views(lid)
    show = [shown(key, im, rec) for _, key, im in pics]
    widths = [im.width if im is not None else 220 for im in show]
    w = PAD * 2 + sum(widths) + GAP * (len(show) - 1)
    h = PAD + TALL + 12 + 34 + 26 + 16 + max(SIL, DIFF) + 30 + PAD
    sheet = Image.new("RGB", (max(w, 900), h), ground)
    d = ImageDraw.Draw(sheet)
    text = CLOUD if ground == NAVY else INK
    x = PAD
    for (label, _, _), im, wd in zip(pics, show, widths):
        im = im if im is not None else placeholder(wd, TALL, f"no {label}", ground)
        sheet.paste(im, (x, PAD + (TALL - im.height) // 2), im)
        x += wd + GAP
    y = PAD + TALL + 12
    d.text((PAD, y), f"{lid}  ·  {name}  ·  {engine}, class {scale}  ·  #{order}", fill=text, font=font(28))
    d.text((PAD, y + 36), info_line(rec), fill=text, font=font(18, "Regular"))
    y += 34 + 26 + 16
    plate_w = sheet.width - 2 * PAD
    d.rounded_rectangle((PAD, y - 8, PAD + plate_w, y + max(SIL, DIFF) + 30), radius=16, fill=PLATE)
    x = PAD + 16
    for _, _, im in pics:
        if im is None:
            continue
        s = silhouette(im, SIL)
        sheet.paste(s, (x, y + (DIFF - SIL) // 2), s)
        x += s.width + 16
    a, b = pics[1][2], pics[2][2]
    if a is not None and b is not None:
        pic, share = moved(a, b)
        pic = at_height(pic, DIFF)
        x += 24
        sheet.paste(pic, (x, y), pic)
        d.text((x + pic.width + 12, y + DIFF // 2), f"a over b: {share:.0%} moved", fill=INK, font=font(20), anchor="lm")
    return sheet


def lay_out(blocks):
    """The blocks left to right, wrapping into rows at MAX_W px; a block wider than that is scaled down."""
    blocks = [b if b.width <= MAX_W else at_height(b, round(b.height * MAX_W / b.width)) for b in blocks]
    rows, row, width = [], [], 0
    for b in blocks:
        if row and width + b.width > MAX_W:
            rows.append(row)
            row, width = [], 0
        row.append(b)
        width += b.width
    rows.append(row)
    sheet = Image.new("RGB", (max(sum(b.width for b in r) for r in rows), sum(max(b.height for b in r) for r in rows)), NAVY)
    y = 0
    for r in rows:
        x = 0
        for b in r:
            sheet.paste(b, (x, y))
            x += b.width
        y += max(b.height for b in r)
    return sheet


def main():
    ap = argparse.ArgumentParser(description="Draws the identity sheet of some launchers.")
    ap.add_argument("ids", nargs="+", help="launcher ids")
    ap.add_argument("--out", required=True, help="the JPEG to write, e.g. reports/launchers/batch1.jpg")
    args = ap.parse_args()
    art = kit.read_json(kit.ART_JSON, {})
    blocks = []
    for lid in args.ids:
        kit.row(lid)
        blocks += [block(lid, NAVY, art), block(lid, GREY, art)]
    sheet = lay_out(blocks)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    sheet.save(args.out, quality=88)
    print(f"{args.out}: {sheet.width}x{sheet.height}, {len(args.ids)} launchers")


if __name__ == "__main__":
    main()
