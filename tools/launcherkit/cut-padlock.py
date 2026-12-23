#!/usr/bin/env python3
"""Cuts the premium padlock of the Carnival's corner cage (docs/PADLOCK_ART.md).

    python3 -I tools/launcherkit/cut-padlock.py [--inbox DIR]

Reads _art_inbox/padlock2/: dull.jpeg, gold.jpeg and open.jpeg (one 2048 canvas: Gold is an edit of Dull, Open an
edit of Gold), pieces.jpeg (six pieces in a 3 by 2 grid) and gems.jpeg (three gems in a row), and writes, with the
launcher kit's white-ground matting (matting.py), registration (register.py) and encoder (kit.py):
  public/sprites/ui/padlock2/dull.webp, gold.webp, open.webp   ONE common canvas (the union of the three, so they lie
                                         exactly over each other pixel for pixel), 320 px tall, at most 22 KB each
  public/sprites/ui/padlock2/piece_1.webp .. piece_6.webp      each piece tight, at the padlock's own scale, 7 KB
  public/sprites/ui/padlock2/gem_1.webp .. gem_3.webp          pink, blue, mint, as wide as a socket's ring, 4 KB
  src/scenes/carnival/goal/padlockArt.data.ts                  the canvas, the sockets, the gem's size and where each
                                         piece starts on the assembled padlock, as shares of the canvas (prettier)
  tools/launcherkit/out/padlock.json                           the same measurements, for padlock-sheet.py
How: the enclosed white inside the shackle loop is opened and the steel highlight on Dull's shackle kept (named
points); Gold and Open are registered onto Dull; the sockets, the keyhole plate and a corner rivet are found by
fitting a circle to their painted rings near where the painter measured them (manifest.json); the pieces are scaled
by the keyhole plate (the plate piece against the plate on the padlock). Then draw the review sheet and look at it:
    python3 -I tools/launcherkit/padlock-sheet.py   (reports/padlock-art.jpg)
"""
import argparse
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import kit  # noqa: E402  (first: it finds numpy and PIL when the tool is run as `python3 -I`)
import matting  # noqa: E402
import register  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from scipy import ndimage as ndi  # noqa: E402

INBOX = os.path.join(kit.ROOT, "_art_inbox/padlock2")
PUBLIC = os.path.join(kit.ROOT, "public/sprites/ui/padlock2")
DATA_TS = os.path.join(kit.ROOT, "src/scenes/carnival/goal/padlockArt.data.ts")
RECORD = os.path.join(kit.OUT, "padlock.json")
HEIGHT, LOCK_KB, PIECE_KB, GEM_KB = 320, 22, 7, 4
LOCKS = ("dull", "gold", "open")
# The painter's measurements on the 2048 canvas (manifest.json), raw px; the circle fits below refine them.
LOOP_SEED, HIGHLIGHT_SEED = (1023, 594), (787, 309)  # the shackle loop's white (opened), Dull's steel highlight (kept)
SOCKETS, SOCKET_R = ((765, 1063), (1023, 1063), (1280, 1063)), (85, 120)  # centres; the radius of a ring's outer line
PLATE, PLATE_R = (1030, 1460), (205, 255)  # the keyhole plate and the radius of its outline
RIVET, RIVET_R = (1484, 900), (40, 70)  # the top-right corner rivet: the rivet piece starts there
REACH = 20  # a fit looks this far from the painter's point, raw px
RING_SAMPLES, EDGE_RUN = 160, 0.04  # points round a fitted circle; how far past it its outer edge is looked for (share)
# The six pieces in pieces.jpeg (2304x1728) in the prompt's order, raw px: the shackle's left and right halves, the
# body's left and right halves (a stylised break), the keyhole plate, a rivet.
PIECE_BOXES = (
    (209, 114, 673, 794), (933, 114, 1394, 794), (1607, 93, 2097, 861),
    (259, 906, 740, 1675), (930, 1075, 1380, 1522), (1666, 1078, 2091, 1502),
)
PLATE_PIECE = 4  # index of the keyhole plate among the pieces: it sets their scale
GEM_FILL = 0.95  # a gem is this share of its socket ring's outer width, so the socket's own line still frames it
SPECK_SHARE = 0.002  # in a sheet, a piece smaller than this share of the sheet is a stray mark


def say(*parts):
    print(" ".join(str(p) for p in parts))


def ring(dark, guess, reach, radii):
    """The painted ring nearest `guess` (working px): (cx, cy, r, outer) where the circle of radius r about (cx, cy)
    is darkest on average (the ring's line) and `outer` is where that line's darkness falls to half, outside it."""
    ang = np.linspace(0, 2 * np.pi, RING_SAMPLES, endpoint=False)
    offs = np.arange(-reach, reach + 1)
    dy, dx = np.meshgrid(offs, offs, indexing="ij")
    h, w = dark.shape

    def mean_on(cx, cy, r):
        xs = np.clip(np.rint(cx + r * np.cos(ang)), 0, w - 1).astype(int)
        ys = np.clip(np.rint(cy + r * np.sin(ang)), 0, h - 1).astype(int)
        return dark[ys, xs].mean(axis=-1)

    best = (-1.0, 0.0, 0.0, 0.0)
    for r in np.arange(radii[0], radii[1] + 0.25, 0.5):
        score = mean_on(guess[0] + dx[..., None], guess[1] + dy[..., None], r)
        i = np.unravel_index(int(np.argmax(score)), score.shape)
        if score[i] > best[0]:
            best = (float(score[i]), float(guess[0] + dx[i]), float(guess[1] + dy[i]), float(r))
    peak, cx, cy, r = best
    steps = np.arange(r, r * (1 + EDGE_RUN * 4), 0.25)
    prof = np.array([mean_on(cx, cy, rr) for rr in steps])
    half = (peak + prof[-1]) / 2
    outside = np.nonzero(prof < half)[0]
    return cx, cy, r, float(steps[outside[0]] if len(outside) else steps[-1])


def padlock(inbox):
    """Dull, Gold and Open at the working size, Gold and Open registered onto Dull, with their masks."""
    dull, ws = matting.working(os.path.join(inbox, "dull.jpeg"))
    size = (dull.shape[1], dull.shape[0])
    rgb, regs = {"dull": dull}, {}
    for name, onto in (("gold", "dull"), ("open", "gold")):
        raw, _ = matting.working(os.path.join(inbox, name + ".jpeg"), ws, size)
        rgb[name], *regs[name] = register.register(rgb[onto], raw, True)
    share = lambda p, tag: [p[0] * ws / size[0], p[1] * ws / size[1], tag]  # noqa: E731
    fx = {
        "open": [share(LOOP_SEED, "dull"), share(LOOP_SEED, "gold")],
        "keep": [share(HIGHLIGHT_SEED, "dull"), share(HIGHLIGHT_SEED, "gold")],
    }
    to_px = lambda x, y: (x * size[0], y * size[1])  # noqa: E731
    masks, reports, like = {}, {}, None
    for name in LOCKS:
        masks[name], found, reports[name] = matting.cutout(rgb[name], name, fx, like, to_px)
        like = like or found
    return rgb, masks, ws, regs, reports


def halves(mask, top, bottom):
    """The box centres (x, y) of the left and right halves of the largest piece of `mask` between rows `top` and
    `bottom` (a sliver of the body's edge a row above the seam is left out)."""
    lab, n = ndi.label(mask[top:bottom], matting.EIGHT)
    m = lab == 1 + int(np.argmax(ndi.sum(lab > 0, lab, np.arange(1, n + 1))))
    cols = np.nonzero(m.any(axis=0))[0]
    mid = int((cols[0] + cols[-1] + 1) / 2)
    out = []
    for lo, hi in ((0, mid), (mid, m.shape[1])):
        part = np.zeros_like(m)
        part[:, lo:hi] = m[:, lo:hi]
        x0, y0, x1, y1 = kit.states().box(part)
        out.append(((x0 + x1) / 2, top + (y0 + y1) / 2))
    return out


def pieces_of(path, boxes):
    """The pieces of a sheet on white: [(rgba crop, tight box in working px)] for each raw box, and the scale used."""
    rgb, scale = matting.working(path)
    solid, _, rep = matting.cutout(rgb, "sheet", {}, None, None)
    lab, n = ndi.label(solid, matting.EIGHT)
    idx = np.arange(1, n + 1)
    area = ndi.sum(solid, lab, idx)
    cy, cx = np.array(ndi.center_of_mass(solid, lab, idx)).T if n else (np.array([]), np.array([]))
    full = matting.rgba(rgb, solid)
    out = []
    for bx0, by0, bx1, by1 in boxes:
        inside = (cx >= bx0 * scale) & (cx <= bx1 * scale) & (cy >= by0 * scale) & (cy <= by1 * scale)
        inside &= area >= SPECK_SHARE * solid.size
        if not inside.any():
            sys.exit(f"{kit.rel(path)}: nothing painted in the box {bx0, by0, bx1, by1}")
        pick = idx[inside][np.argmax(area[inside])]
        part = lab == pick
        x0, y0, x1, y1 = kit.states().box(part)
        crop = full[y0:y1, x0:x1].copy()
        crop[~part[y0:y1, x0:x1], 3] = 0
        out.append((Image.fromarray(crop), (x0, y0, x1, y1)))
    return out, scale, rep


def encode_one(im, size, cap):
    """One picture shrunk to `size` and encoded under `cap` KB: (bytes, quality, size used)."""
    blobs, q, k = kit.fit_cap(cap, lambda kk: [kit.shrink(im, (max(1, round(size[0] * kk)), max(1, round(size[1] * kk))))])
    return blobs[0], q, (round(size[0] * k), round(size[1] * k))


def cut(inbox):
    """Cuts every picture and returns the measurements for the data file and the record."""
    rgb, masks, ws, regs, reports = padlock(inbox)
    st = kit.states()
    boxes = [st.box(masks[n]) for n in LOCKS]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    w, h = x1 - x0, y1 - y0
    k = HEIGHT / h
    full = {n: Image.fromarray(matting.rgba(rgb[n], masks[n])).crop((x0, y0, x1, y1)) for n in LOCKS}
    blobs, q, kk = kit.fit_cap(LOCK_KB, lambda s: [kit.shrink(full[n], (round(w * k * s), round(h * k * s))) for n in LOCKS])
    canvas = (int(round(w * k * kk)), int(round(h * k * kk)))
    for n, blob in zip(LOCKS, blobs):
        kit.save(os.path.join(PUBLIC, n + ".webp"), blob)
        say(f"  {n}.webp {canvas[0]}x{canvas[1]} q{q} {len(blob) / 1024:.1f} KB", "reg", regs.get(n, "-"), reports[n])
    to_share = lambda x, y: (round(float(x - x0) / w, 4), round(float(y - y0) / h, 4))  # noqa: E731
    dark = 255.0 - rgb["dull"].astype(float).mean(axis=2)
    fit = lambda p, r: ring(dark, (p[0] * ws, p[1] * ws), round(REACH * ws), (r[0] * ws, r[1] * ws))  # noqa: E731
    sockets = [fit(p, SOCKET_R) for p in SOCKETS]
    plate, rivet = fit(PLATE, PLATE_R), fit(RIVET, RIVET_R)
    for name, painter, got in [*zip(("socket 1", "socket 2", "socket 3"), SOCKETS, sockets), ("plate", PLATE, plate), ("rivet", RIVET, rivet)]:
        say(f"  {name}: centre {got[0] / ws:.0f},{got[1] / ws:.0f} (painter {painter[0]},{painter[1]}), outer width {2 * got[3] / ws:.0f} raw px")
    ring_w = float(np.mean([2 * s[3] for s in sockets]))
    # Where each piece starts: the body is Dull below its top edge, where the middle column turns solid for good
    # (above it the shackle's loop is open); the shackle is Open above that edge (the break follows the open
    # beat); the plate and the rivet are their fitted rings.
    crop = {n: masks[n][y0:y1, x0:x1] for n in ("dull", "open")}
    rows = crop["dull"].any(axis=1)
    middle = np.concatenate([[0], crop["dull"][:, w // 2].astype(np.int8)])
    top = int(np.flatnonzero(np.diff(middle) == 1)[-1])
    starts = halves(crop["open"], 0, top) + halves(crop["dull"], top, int(np.nonzero(rows)[0][-1]) + 1)
    starts = [((sx + x0), (sy + y0)) for sx, sy in starts] + [plate[:2], rivet[:2]]
    sheet, wp, rep = pieces_of(os.path.join(inbox, "pieces.jpeg"), PIECE_BOXES)
    pb = sheet[PLATE_PIECE][1]
    plate_piece_raw = ((pb[2] - pb[0]) + (pb[3] - pb[1])) / 2 / wp
    s_raw = (2 * plate[3] / ws) / plate_piece_raw
    body_w = (sheet[2][1][2] - sheet[2][1][0] + sheet[3][1][2] - sheet[3][1][0]) / wp
    say(f"  pieces: x{s_raw:.3f} to the padlock (the plate; the two body halves side by side would say x{w / ws / body_w:.3f}, but they are a stylised break)", rep)
    pieces = []
    for i, ((im, b), start) in enumerate(zip(sheet, starts), start=1):
        size = (max(1, round((b[2] - b[0]) / wp * s_raw * k * ws)), max(1, round((b[3] - b[1]) / wp * s_raw * k * ws)))
        blob, pq, used = encode_one(im, size, PIECE_KB)
        kit.save(os.path.join(PUBLIC, f"piece_{i}.webp"), blob)
        say(f"  piece_{i}.webp {used[0]}x{used[1]} q{pq} {len(blob) / 1024:.1f} KB")
        pieces.append({"start": to_share(*start), "w": round(float(size[0] / (w * k)), 4), "h": round(size[1] / HEIGHT, 4)})
    gems_sheet, _, grep = pieces_of(os.path.join(inbox, "gems.jpeg"), gem_boxes(os.path.join(inbox, "gems.jpeg")))
    gem_px = ring_w * GEM_FILL * k
    for i, (im, _) in enumerate(gems_sheet, start=1):
        side = gem_px / max(im.size)
        blob, gq, used = encode_one(im, (max(1, round(im.width * side)), max(1, round(im.height * side))), GEM_KB)
        kit.save(os.path.join(PUBLIC, f"gem_{i}.webp"), blob)
        say(f"  gem_{i}.webp {used[0]}x{used[1]} q{gq} {len(blob) / 1024:.1f} KB", grep if i == 1 else "")
    return {
        "canvas": {"width": canvas[0], "height": canvas[1]},
        "sockets": [to_share(s[0], s[1]) for s in sockets],
        "gem": round(float(gem_px / HEIGHT), 4),
        "pieces": pieces,
        "raw": {
            "box": [int(round(float(v) / ws)) for v in (x0, y0, x1, y1)],
            "socketRing": int(round(ring_w / ws)),
            "pieceScale": round(float(s_raw), 4),
            "bodyTop": int(round(float(top + y0) / ws)),
        },
    }


def gem_boxes(path):
    """The three gems of gems.jpeg, left to right: the sheet in thirds (each gem sits in its own third)."""
    w, h = Image.open(path).size
    return tuple((i * w // 3, 0, (i + 1) * w // 3, h) for i in range(3))


def point(p):
    return f"{{ x: {p[0]}, y: {p[1]} }}"


def write_data(m):
    """Writes the game's data file and the record from the measurements and formats both with prettier."""
    sockets = ",\n  ".join(point(s) for s in m["sockets"])
    pieces = ",\n  ".join(f"{{ x: {p['start'][0]}, y: {p['start'][1]}, w: {p['w']}, h: {p['h']} }}" for p in m["pieces"])
    text = f"""/** Generated by tools/launcherkit/cut-padlock.py from _art_inbox/padlock2/ (docs/PADLOCK_ART.md). Do not edit. */

/** A point on the padlock's common canvas, as shares of its width (x) and height (y). */
export interface PadlockPoint {{
  readonly x: number;
  readonly y: number;
}}

/** One piece of the break: where its centre sits on the assembled (open) padlock, and its width and height, as shares of the canvas. */
export interface PadlockPiece extends PadlockPoint {{
  readonly w: number;
  readonly h: number;
}}

/** The one canvas of dull.webp, gold.webp and open.webp, px: the three lie exactly over each other. */
export const PADLOCK_CANVAS = {{ width: {m['canvas']['width']}, height: {m['canvas']['height']} }} as const;

/** The three gem sockets' centres, left to right (gem 1 pink, gem 2 blue, gem 3 mint). */
export const PADLOCK_SOCKETS: readonly PadlockPoint[] = [
  {sockets},
];

/** A gem's width (and height) as a share of the canvas's height: it covers its socket's ring. */
export const PADLOCK_GEM_SHARE = {m['gem']};

/** piece_1 to piece_6: the shackle's left and right halves, the body's left and right halves, the keyhole plate, a corner rivet. */
export const PADLOCK_PIECES: readonly PadlockPiece[] = [
  {pieces},
];
"""
    kit.save(DATA_TS, text.encode("utf-8"))
    kit.write_json(RECORD, m)
    # As `npm run lint` wants them (it checks every file with prettier).
    done = subprocess.run(["npx", "prettier", "--write", DATA_TS, RECORD], cwd=kit.ROOT, capture_output=True, text=True, timeout=180)
    if done.returncode != 0:
        say("  prettier:", (done.stdout + done.stderr).strip())


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--inbox", default=INBOX)
    args = ap.parse_args()
    say(f"cutting {kit.rel(args.inbox)} into {kit.rel(PUBLIC)}")
    m = cut(args.inbox)
    write_data(m)
    say(f"wrote {kit.rel(DATA_TS)} and {kit.rel(RECORD)}; now: python3 -I tools/launcherkit/padlock-sheet.py")


if __name__ == "__main__":
    main()
