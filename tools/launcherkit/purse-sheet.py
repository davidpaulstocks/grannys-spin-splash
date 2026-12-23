#!/usr/bin/env python3
"""Draws the review sheet of the gold purse cut by cut-purse.py (docs/PURSE_ART.md).

    python3 -I tools/launcherkit/purse-sheet.py [--out reports/purse-art.jpg]

Reads public/sprites/ui/purse/ and the measurements in tools/launcherkit/out/purse.json and draws, on dark navy
(#1F2138) and on mid-grey: the five chest states side by side at their real cut size, with the recorded body box in
magenta (it must hug the body in every state); states 1, 2, 4 and 5 laid half-transparent over state 3 (the body must
not double: only what is above the rim and beside it may); the five again at 70 px tall; the icon at 96 and 48 px; the
three bits; the closed present; and the lid and base laid at their recorded offsets, with the closed present ghosted
under them and then over them (the box must not double). Look for white fringes, a missing loose coin, a piece cut in
half, bodies that do not line up and a lid or base that is misplaced.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import kit  # noqa: E402  (first: it finds numpy and PIL when the tool is run as `python3 -I`)
from PIL import Image, ImageDraw  # noqa: E402

PUBLIC = os.path.join(kit.ROOT, "public/sprites/ui/purse")
OUT = os.path.join(kit.ROOT, "reports/purse-art.jpg")
GROUNDS = ((0x1F, 0x21, 0x38), (0x80, 0x80, 0x80))
SMALL, ICON_SMALL, GAP, LABEL = 70, 48, 24, 22
GHOST = 0.35  # the closed present's strength when it is laid under or over the burst's two pieces
MAGENTA = (255, 0, 255, 255)


def load(name):
    return Image.open(os.path.join(PUBLIC, name + ".webp")).convert("RGBA")


def fit_height(im, height):
    return im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)


def faint(im, share):
    """`im` with its alpha scaled by `share`."""
    out = im.copy()
    out.putalpha(out.getchannel("A").point(lambda a: round(a * share)))
    return out


def strip(ground, items, title):
    """One strip: the pictures as they are, side by side on `ground`, each labelled under it."""
    height = max(im.height for _, im in items)
    width = sum(im.width for _, im in items) + GAP * (len(items) + 1)
    out = Image.new("RGBA", (width, height + LABEL * 2 + GAP), ground + (255,))
    draw = ImageDraw.Draw(out)
    ink = (245, 242, 232) if sum(ground) < 300 else (31, 33, 56)
    draw.text((GAP, 4), title, fill=ink)
    x = GAP
    for name, im in items:
        out.alpha_composite(im, (x, LABEL + GAP // 2))
        draw.text((x, LABEL + GAP // 2 + height + 4), name, fill=ink)
        x += im.width + GAP
    return out


def with_body(im, body):
    """`im` with the recorded body box drawn over it as a thin magenta rectangle."""
    out = im.copy()
    ImageDraw.Draw(out).rectangle(body, outline=MAGENTA, width=1)
    return out


def blend_over(master, other):
    """`other` half-transparent over `master` (on clear): what is the same in both stays as strong as it was."""
    out = master.copy()
    out.alpha_composite(faint(other, 0.5))
    return out


def burst_view(closed, lid, base, rec, ghost_on_top):
    """The lid and the base at their recorded offsets, with the closed present at GHOST strength under them or over them."""
    (lx, ly), (bx, by) = rec["gift"]["lidAt"], rec["gift"]["baseAt"]
    placed = [(0, 0, closed), (lx, ly, lid), (bx, by, base)]
    x0, y0 = min(p[0] for p in placed), min(p[1] for p in placed)
    x1, y1 = max(p[0] + p[2].width for p in placed), max(p[1] + p[2].height for p in placed)
    out = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
    ghost = faint(closed, GHOST)
    if not ghost_on_top:
        out.alpha_composite(ghost, (-x0, -y0))
    out.alpha_composite(base, (bx - x0, by - y0))
    out.alpha_composite(lid, (lx - x0, ly - y0))
    if ghost_on_top:
        out.alpha_composite(ghost, (-x0, -y0))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", default=OUT)
    args = ap.parse_args()
    rec = kit.read_json(os.path.join(kit.OUT, "purse.json"), None)
    if rec is None:
        sys.exit("run tools/launcherkit/cut-purse.py first")
    chests = [load(f"chest_{i}") for i in range(1, 6)]
    body = tuple(rec["chest"]["body"]["px"])
    icon = load("chest_icon")
    bits = [load(n) for n in ("coin_stack", "gold_bar", "money_bag")]
    closed, lid, base = load("gift_closed"), load("gift_lid"), load("gift_base")
    big = [(f"chest {i} (body box in magenta)", with_body(im, body)) for i, im in enumerate(chests, start=1)]
    blends = [(f"chest {i} over chest 3: the body must not double", blend_over(chests[2], chests[i - 1])) for i in (1, 2, 4, 5)]
    small = [(f"chest {i}", fit_height(im, SMALL)) for i, im in enumerate(chests, start=1)]
    things = [
        (f"icon {icon.width}x{icon.height}", icon),
        (f"icon at {ICON_SMALL} wide", icon.resize((ICON_SMALL, round(icon.height * ICON_SMALL / icon.width)), Image.LANCZOS)),
        *[(n, im) for n, im in zip(("coin stack", "gold bar", "money bag"), bits)],
        ("closed present", closed),
        ("lid + base, closed present ghosted under", burst_view(closed, lid, base, rec, False)),
        ("lid + base, closed present ghosted over", burst_view(closed, lid, base, rec, True)),
    ]
    strips = []
    for ground in GROUNDS:
        hexa = f"#{ground[0]:02X}{ground[1]:02X}{ground[2]:02X}"
        strips.append(strip(ground, big, f"chest states at their cut size on {hexa}"))
        if ground == GROUNDS[0]:
            strips.append(strip(ground, blends, "states 1, 2, 4, 5 at half strength over state 3"))
        strips.append(strip(ground, small, f"the five at {SMALL} px tall on {hexa}"))
        strips.append(strip(ground, things, f"the icon, the bits and the present at their cut size on {hexa}"))
    sheet = Image.new("RGB", (max(s.width for s in strips), sum(s.height for s in strips)), (255, 255, 255))
    y = 0
    for s in strips:
        bg = Image.new("RGBA", (sheet.width, s.height), s.getpixel((0, 0)))
        bg.alpha_composite(s)
        sheet.paste(bg.convert("RGB"), (0, y))
        y += s.height
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    sheet.save(args.out, quality=88)
    print(f"wrote {kit.rel(args.out)} ({sheet.width}x{sheet.height})")


if __name__ == "__main__":
    main()
