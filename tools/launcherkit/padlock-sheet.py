#!/usr/bin/env python3
"""Draws the review sheet of the premium padlock cut by cut-padlock.py (docs/PADLOCK_ART.md).

    python3 -I tools/launcherkit/padlock-sheet.py [--out reports/padlock-art.jpg]

Reads public/sprites/ui/padlock2/ and the measurements in tools/launcherkit/out/padlock.json and draws, on dark
navy (#1F2138) and on mid-grey: Dull, Gold and Open, the six pieces laid where they start (on a faint Open) and
pushed apart, and the gems in their sockets on Dull and on Gold, at 320 px tall; then each of those and the fill
as the game shows it (Gold cropped from the bottom over Dull, a gem set at each milestone) at 70 px tall. Look for
white fringes, an unopened shackle loop, a lost highlight, gems that miss their sockets, and how it reads small.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import kit  # noqa: E402  (first: it finds numpy and PIL when the tool is run as `python3 -I`)
from PIL import Image, ImageDraw  # noqa: E402

PUBLIC = os.path.join(kit.ROOT, "public/sprites/ui/padlock2")
OUT = os.path.join(kit.ROOT, "reports/padlock-art.jpg")
GROUNDS = ((0x1F, 0x21, 0x38), (0x80, 0x80, 0x80))
BIG, SMALL, GAP, LABEL = 320, 70, 24, 22
PUSH = 0.28  # the pushed-apart pieces move this share of their distance from the canvas's middle outward
FILLS = (0.0, 1 / 3, 2 / 3, 1.0)  # the fill shown small: empty, one third, two thirds, full (gems 0, 1, 2, 3)


def load(name):
    return Image.open(os.path.join(PUBLIC, name + ".webp")).convert("RGBA")


def paste_centred(base, im, cx, cy):
    """Lays `im` over `base` with its middle at (cx, cy)."""
    base.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))


def with_gems(lock, rec, gems, count):
    """The padlock picture with the first `count` gems set in their sockets."""
    out = lock.copy()
    w, h = out.size
    side = round(rec["gem"] * h)
    for i in range(count):
        sx, sy = rec["sockets"][i]
        paste_centred(out, gems[i].resize((side, side), Image.LANCZOS), sx * w, sy * h)
    return out


def pieces_view(open_lock, rec, pieces, push):
    """The six pieces at their start points (pushed `push` of the way outward), over a faint Open."""
    w, h = open_lock.size
    pad = round(w * 0.6)
    out = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    ghost = open_lock.copy()
    ghost.putalpha(ghost.getchannel("A").point(lambda a: a * 0.22))
    out.alpha_composite(ghost, (pad, pad))
    for im, p in zip(pieces, rec["pieces"]):
        sx, sy = p["start"]
        dx, dy = (sx - 0.5) * push, (sy - 0.5) * push
        size = (max(1, round(p["w"] * w)), max(1, round(p["h"] * h)))
        paste_centred(out, im.resize(size, Image.LANCZOS), pad + (sx + dx) * w, pad + (sy + dy) * h)
    return out.crop((round(pad * 0.4), round(pad * 0.4), out.width - round(pad * 0.4), out.height - round(pad * 0.4)))


def filled(dull, gold, share):
    """Gold cropped from the bottom over Dull, `share` of the way up (as LockFill draws it)."""
    out = dull.copy()
    w, h = out.size
    cut = round(h * (1 - share))
    if share > 0:
        out.alpha_composite(gold.crop((0, cut, w, h)), (0, cut))
    return out


def fit_height(im, height):
    return im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)


def row(ground, items, height, title):
    """One strip: each picture scaled to `height` on `ground`, labelled."""
    ims = [fit_height(im, height) for _, im in items]
    width = sum(im.width for im in ims) + GAP * (len(ims) + 1)
    strip = Image.new("RGBA", (width, height + LABEL * 2 + GAP), ground + (255,))
    draw = ImageDraw.Draw(strip)
    ink = (245, 242, 232) if sum(ground) < 300 else (31, 33, 56)
    draw.text((GAP, 4), title, fill=ink)
    x = GAP
    for (name, _), im in zip(items, ims):
        strip.alpha_composite(im, (x, LABEL + GAP // 2))
        draw.text((x, LABEL + GAP // 2 + height + 4), name, fill=ink)
        x += im.width + GAP
    return strip


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", default=OUT)
    args = ap.parse_args()
    rec = kit.read_json(os.path.join(kit.OUT, "padlock.json"), None)
    if rec is None:
        sys.exit("run tools/launcherkit/cut-padlock.py first")
    dull, gold, opened = load("dull"), load("gold"), load("open")
    pieces = [load(f"piece_{i}") for i in range(1, 7)]
    gems = [load(f"gem_{i}") for i in range(1, 4)]
    big = [
        ("dull", dull),
        ("gold", gold),
        ("open", opened),
        ("pieces where they start", pieces_view(opened, rec, pieces, 0)),
        ("pieces pushed apart", pieces_view(opened, rec, pieces, PUSH)),
        ("gems on dull", with_gems(dull, rec, gems, 3)),
        ("gems on gold", with_gems(gold, rec, gems, 3)),
    ]
    small = [(n, im) for n, im in big if not n.startswith("pieces")]
    small += [
        (f"fill {round(s * 3)}/3", with_gems(filled(dull, gold, s), rec, gems, round(s * 3))) for s in FILLS
    ]
    strips = []
    for ground in GROUNDS:
        strips.append(row(ground, big, BIG, f"320 px tall on #{ground[0]:02X}{ground[1]:02X}{ground[2]:02X}"))
        strips.append(row(ground, small, SMALL, "70 px tall: the three, the gems set, the fill with its gems"))
    sheet = Image.new("RGB", (max(s.width for s in strips), sum(s.height for s in strips)), (255, 255, 255))
    y = 0
    for s in strips:
        bg = Image.new("RGBA", (sheet.width, s.height), s.getpixel((0, 0)))
        bg.alpha_composite(s)
        sheet.paste(bg.convert("RGB"), (0, y))
        y += s.height
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    sheet.save(args.out, quality=90)
    print(f"wrote {kit.rel(args.out)} ({sheet.width}x{sheet.height})")


if __name__ == "__main__":
    main()
