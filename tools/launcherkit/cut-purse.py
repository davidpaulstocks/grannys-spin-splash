#!/usr/bin/env python3
"""Cuts the gold purse of the Carnival's HUD (docs/PURSE_ART.md).

    python3 -I tools/launcherkit/cut-purse.py [--inbox DIR]

Reads _art_inbox/purse/ (chest-1..5.jpeg: five states of one chest on ONE shared canvas; icon.jpeg; bits.jpeg: a coin
stack, a gold bar and a money bag in a row; gift-closed.jpeg and gift-burst.jpeg: one canvas, one scale) and, with the
launcher kit's white-ground matting, registration and encoder (as cut-padlock.py does for the padlock), writes:
  public/sprites/ui/purse/chest_1..5.webp  ONE common canvas (the union of the five mattes, each state registered onto
                                           state 3), 320 px wide, at most 30 KB each
  chest_icon.webp (96 px wide, 6 KB); coin_stack.webp, gold_bar.webp, money_bag.webp (128 px longest side, 8 KB each)
  gift_closed.webp (256 px wide, 20 KB); gift_lid.webp, gift_base.webp (the burst's two pieces at EXACTLY the closed
                                           present's scale, 14 KB each)
  src/scenes/carnival/purse/purseArt.data.ts   keys, paths and sizes, the chest body's box on the common canvas and
                                           where the lid and the base sit on the closed present (prettier-formatted)
  tools/launcherkit/out/purse.json         the same measurements and more, for purse-sheet.py
The body is where states 1, 2 and 3 agree in colour (the biggest such piece, grown to take its outline); the bits are
the matte's big pieces left to right, a smaller piece (a loose coin) going to the object whose column it lies in; the
burst's pieces are its two big ones, the upper (lid and bow) and the lower (open box and ribbon ends). Then look:
    python3 -I tools/launcherkit/purse-sheet.py   (draws reports/purse-art.jpg)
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

INBOX = os.path.join(kit.ROOT, "_art_inbox/purse")
PUBLIC = os.path.join(kit.ROOT, "public/sprites/ui/purse")
DATA_TS = os.path.join(kit.ROOT, "src/scenes/carnival/purse/purseArt.data.ts")
RECORD = os.path.join(kit.OUT, "purse.json")
STATES, MASTER = (1, 2, 3, 4, 5), 3  # the open, brimming chest is the master: the others are edits of it
CHEST_W, CHEST_KB = 320, 30
ICON_W, ICON_KB = 96, 6
BIT_SIDE, BIT_KB = 128, 8
GIFT_W, GIFT_KB, PIECE_KB = 256, 20, 14
BIG_SHARE = 0.25  # in the bits sheet an object's own piece is at least this share of the biggest piece; the rest are loose
AGREE_TOL, BODY_OPEN, BODY_GROW = 30, 1, 1  # the shared body: no channel differs by more than 30; opened, grown by 1 (more shaves its left corner's tip)
# The painter's boxes (manifest.json), raw px (left, top, right, bottom): guides only, printed next to what the matte found.
PAINTER = {
    "chests": (224, 174, 2079, 1584), "body": (562, 830, 1822, 1583),
    "coins": (119, 563, 733, 1209), "bar": (801, 604, 1503, 1125), "bag": (1576, 523, 2182, 1208),
    "closed": (416, 564, 1631, 1818), "lid": (416, 231, 1631, 891), "base": (297, 862, 1757, 1818),
}
GUIDE_OFF = 12  # a found edge this many raw px from the painter's is worth a warning
LOW_SHARE, SHIFT = 0.3, 4  # the burst's base is laid on the closed present over its lowest 30%, within 4 working px
BITS = (("coin_stack", "coins"), ("gold_bar", "bar"), ("money_bag", "bag"))
FILES = (  # data key, file stem: the order of the data file
    ("chest1", "chest_1"), ("chest2", "chest_2"), ("chest3", "chest_3"), ("chest4", "chest_4"), ("chest5", "chest_5"),
    ("chestIcon", "chest_icon"), ("coinStack", "coin_stack"), ("goldBar", "gold_bar"), ("moneyBag", "money_bag"),
    ("giftClosed", "gift_closed"), ("giftLid", "gift_lid"), ("giftBase", "gift_base"),
)


def raw_box(box, ws):
    """A working-px box as raw px (ints)."""
    return [int(round(float(v) / ws)) for v in box]


def guide(name, box, ws):
    """Says how far a found box is from the painter's (raw px); warns when an edge is off by more than GUIDE_OFF."""
    found = raw_box(box, ws)
    off = [f - p for f, p in zip(found, PAINTER[name])]
    warn = "  <-- CHECK" if max(abs(o) for o in off) > GUIDE_OFF else ""
    print(f"  {name}: box {found} (painter {list(PAINTER[name])}, off {off}){warn}")


def put(files, stem, im, size, cap):
    """Keeps `im` in `files`, shrunk to `size` and encoded under `cap` KB (quality gives way before size does); returns
    the scale it had to be shrunk to (1 when it fits at the wanted size)."""
    blobs, q, k = kit.fit_cap(cap, lambda s: [kit.shrink(im, (max(1, round(size[0] * s)), max(1, round(size[1] * s))))])
    used = (round(size[0] * k), round(size[1] * k))
    files[stem] = (blobs[0], used)
    print(f"  {stem}.webp {used[0]}x{used[1]} q{q} {len(blobs[0]) / 1024:.1f} KB" + ("" if k == 1 else f"  <-- SHRUNK to {k:.2f}"))
    return k


def overlap(a, b, top):
    """How well two masks lie on each other from row `top` down: what both cover over what either covers."""
    a, b = a[top:], b[top:]
    return float((a & b).sum() / max(1, (a | b).sum()))


def crop_of(rgb, mask, box=None):
    """The painting as RGBA (no white fringe) cropped to `box` (default: the tight box of `mask`); what `mask` leaves
    out of the crop (a neighbour) is made clear."""
    x0, y0, x1, y1 = box or kit.states().box(mask)
    crop = matting.rgba(rgb, mask)[y0:y1, x0:x1].copy()
    crop[~mask[y0:y1, x0:x1], 3] = 0
    return Image.fromarray(crop)


def chest_states(inbox):
    """The five chest states at the working size, registered onto state 3, with their masks: (rgb, masks, ws, regs)."""
    base, ws = matting.working(os.path.join(inbox, f"chest-{MASTER}.jpeg"))
    size = (base.shape[1], base.shape[0])
    rgb, regs, masks, like = {MASTER: base}, {}, {}, None
    for i in STATES:
        if i != MASTER:
            raw, _ = matting.working(os.path.join(inbox, f"chest-{i}.jpeg"), ws, size)
            rgb[i], *regs[i] = register.register(base, raw, True)
    for i in (MASTER, *[s for s in STATES if s != MASTER]):
        masks[i], found, rep = matting.cutout(rgb[i], f"chest{i}", {}, like, None)
        like = like or found
        if rep["shadow"] or rep["loose"]:
            print(f"  chest {i}: matte took out a shadow of {rep['shadow']} px and {len(rep['loose'])} loose marks")
    return rgb, masks, ws, regs


def chest_body(rgb, masks):
    """The chest's body on the working canvas (x0, y0, x1, y1): the biggest piece where states 1, 2 and 3 agree in
    colour (below the rim: above it the lid, the glow and the coins differ), grown to take its outline."""
    base = rgb[MASTER].astype(int)
    same = masks[1] & masks[2] & masks[3]
    for i in (1, 2):
        same &= np.abs(rgb[i].astype(int) - base).max(axis=2) <= AGREE_TOL
    core = ndi.binary_opening(same, iterations=BODY_OPEN)
    lab, n = ndi.label(core)
    body = lab == 1 + int(np.argmax(ndi.sum(core, lab, np.arange(1, n + 1))))
    return kit.states().box(ndi.binary_dilation(body, iterations=BODY_GROW) & masks[1])


def cut_chests(inbox, files):
    """Cuts the five states onto one canvas; returns the record's chest block."""
    rgb, masks, ws, regs = chest_states(inbox)
    boxes = [kit.states().box(masks[i]) for i in STATES]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    w, h = x1 - x0, y1 - y0
    k = CHEST_W / w
    full = {i: crop_of(rgb[i], masks[i], (x0, y0, x1, y1)) for i in STATES}
    blobs, q, kk = kit.fit_cap(CHEST_KB, lambda s: [kit.shrink(full[i], (round(w * k * s), round(h * k * s))) for i in STATES])
    canvas = (int(round(w * k * kk)), int(round(h * k * kk)))
    for i, blob in zip(STATES, blobs):
        files[f"chest_{i}"] = (blob, canvas)
        print(f"  chest_{i}.webp {canvas[0]}x{canvas[1]} q{q} {len(blob) / 1024:.1f} KB", "reg", regs.get(i, "-"))
    guide("chests", (x0, y0, x1, y1), ws)
    body = chest_body(rgb, masks)
    guide("body", body, ws)
    px = [int(round((body[0] - x0) * canvas[0] / w)), int(round((body[1] - y0) * canvas[1] / h)),
          int(round((body[2] - x0) * canvas[0] / w)), int(round((body[3] - y0) * canvas[1] / h))]
    share = [round(float(body[0] - x0) / w, 4), round(float(body[1] - y0) / h, 4),
             round(float(body[2] - x0) / w, 4), round(float(body[3] - y0) / h, 4)]
    return {
        "canvas": {"width": canvas[0], "height": canvas[1]},
        "body": {"px": px, "share": share},
        "raw": {"box": raw_box((x0, y0, x1, y1), ws), "body": raw_box(body, ws)},
        "registration": {f"chest_{i}": {"scale": r[0][0], "dx": r[0][1], "dy": r[0][2], "overlap": r[1]} for i, r in regs.items()},
    }


def cut_icon(inbox, files):
    """The icon cut tight at ICON_W wide."""
    rgb, _ = matting.working(os.path.join(inbox, "icon.jpeg"))
    mask, _, _ = matting.cutout(rgb, "icon", {}, None, None)
    im = crop_of(rgb, mask)
    put(files, "chest_icon", im, (ICON_W, max(1, round(im.height * ICON_W / im.width))), ICON_KB)


def objects(mask, count):
    """The `count` objects of a sheet, left to right, as masks: its big connected pieces, and every smaller piece (a loose
    coin) in the column of the big piece it lies beside (columns split in the middle of the gaps between big pieces)."""
    lab, n = ndi.label(mask, matting.EIGHT)
    idx = np.arange(1, n + 1)
    area = ndi.sum(mask, lab, idx)
    big = [int(i) for i in idx[area >= BIG_SHARE * area.max()]]
    if len(big) != count:
        sys.exit(f"bits.jpeg: {len(big)} big pieces where {count} objects were expected (areas {sorted(area.astype(int))})")
    span = {i: np.nonzero((lab == i).any(axis=0))[0][[0, -1]] for i in big}
    big.sort(key=lambda i: span[i][0])
    cuts = [(span[a][1] + span[b][0]) / 2 for a, b in zip(big, big[1:])]
    cx = np.array(ndi.center_of_mass(mask, lab, idx))[:, 1]
    column = np.searchsorted(cuts, cx)
    return [np.isin(lab, idx[column == c]) for c in range(count)]


def cut_bits(inbox, files):
    """The coin stack, the gold bar and the money bag, each tight and at BIT_SIDE on its longest side."""
    rgb, ws = matting.working(os.path.join(inbox, "bits.jpeg"))
    mask, _, _ = matting.cutout(rgb, "bits", {}, None, None)
    for (stem, name), part in zip(BITS, objects(mask, len(BITS))):
        guide(name, kit.states().box(part), ws)
        im = crop_of(rgb, part)
        s = BIT_SIDE / max(im.size)
        put(files, stem, im, (max(1, round(im.width * s)), max(1, round(im.height * s))), BIT_KB)


def cut_gift(inbox, files):
    """The closed present at GIFT_W wide, and the burst's lid and base at exactly its scale; returns the record's block."""
    closed, ws = matting.working(os.path.join(inbox, "gift-closed.jpeg"))
    burst, _ = matting.working(os.path.join(inbox, "gift-burst.jpeg"), ws, (closed.shape[1], closed.shape[0]))
    cm, _, _ = matting.cutout(closed, "gift", {}, None, None)
    bm, _, _ = matting.cutout(burst, "burst", {}, None, None)
    lab, n = ndi.label(bm, matting.EIGHT)
    idx = np.arange(1, n + 1)
    area = ndi.sum(bm, lab, idx)
    two = sorted(idx[np.argsort(-area)[:2]], key=lambda i: ndi.center_of_mass(lab == i)[0])
    if n != 2:
        print(f"  gift-burst: {n} pieces, the two big ones are the lid and the base (areas {sorted(area.astype(int))})")
    parts = {"closed": cm, "lid": lab == two[0], "base": lab == two[1]}  # the lid is the upper piece
    boxes = {name: kit.states().box(m) for name, m in parts.items()}
    for name, box in boxes.items():
        guide(name, box, ws)
    cbox = boxes["closed"]
    # The base is the closed present's box, so its lowest rows should lie on the closed present's (shift 0, 0).
    lo = int(cbox[3] - LOW_SHARE * (cbox[3] - cbox[1]))
    fits = {(dx, dy): overlap(np.roll(parts["base"], (dy, dx), (0, 1)), cm, lo) for dx in range(-SHIFT, SHIFT + 1) for dy in range(-SHIFT, SHIFT + 1)}
    best = max(fits, key=fits.get)
    print(f"  the base's lowest {LOW_SHARE:.0%} on the closed present: best shift {best[0]}, {best[1]} px (working), "
          f"overlap {fits[best]:.3f} (no shift: {fits[(0, 0)]:.3f})")
    f = GIFT_W / (cbox[2] - cbox[0])  # px of the cut files per working px: the one factor of all three pictures
    edge = lambda v, o: int(round((v - o) * f))  # noqa: E731  (edges are rounded, so neighbours never gap or overlap)
    size = lambda b: (max(1, edge(b[2], cbox[0]) - edge(b[0], cbox[0])), max(1, edge(b[3], cbox[1]) - edge(b[1], cbox[1])))  # noqa: E731
    at = lambda b: [edge(b[0], cbox[0]), edge(b[1], cbox[1])]  # noqa: E731
    for name, cap in (("closed", GIFT_KB), ("lid", PIECE_KB), ("base", PIECE_KB)):
        if put(files, f"gift_{name}", crop_of(closed if name == "closed" else burst, parts[name]), size(boxes[name]), cap) != 1:
            sys.exit(f"gift_{name}.webp does not fit {cap} KB at full size: the three would no longer share one scale")
    closed_h = size(cbox)[1]
    return {
        "closed": {"width": size(cbox)[0], "height": closed_h},
        "scale": round(float(f * ws), 5),  # cut-file px per raw px: the one factor of all three pictures
        "lidAt": at(boxes["lid"]), "baseAt": at(boxes["base"]),
        "baseBottom": at(boxes["base"])[1] + size(boxes["base"])[1] - closed_h,  # 0: the base keeps the closed bottom line
        "raw": {name: raw_box(box, ws) for name, box in boxes.items()},
    }


def write_data(m):
    """Writes the game's data file and the record from the measurements and formats both with prettier."""
    rows = "\n".join(
        f"  {key}: {{ key: 'purse_{stem}', path: 'sprites/ui/purse/{stem}.webp', "
        f"w: {m['files'][stem + '.webp']['w']}, h: {m['files'][stem + '.webp']['h']} }},"
        for key, stem in FILES
    )
    names = " | ".join(f"'{key}'" for key, _ in FILES)
    text = f"""/** Generated by tools/launcherkit/cut-purse.py from tools/launcherkit/out/purse.json. Do not edit. */

/** The folder of the purse's pictures under public/ (fetched on demand by the HUD's purse). */
export const PURSE_ART_DIR = 'sprites/ui/purse';

/** One cut picture of the purse: its texture key, its path under public/ and its size in px. */
export interface PurseArtFile {{
  readonly key: string;
  readonly path: string;
  readonly w: number;
  readonly h: number;
}}

/** Every picture of the purse: the chest's five states on one canvas, its icon, three bits and the present. */
export const PURSE_ART: Readonly<Record<{names}, PurseArtFile>> = {{
{rows}
}};

/** The chest's body (the same in all five states) on the common chest canvas, px: left, top, right, bottom. */
export const PURSE_CHEST_BODY: readonly [number, number, number, number] = {m['chest']['body']['px']};

/** Where gift_lid.webp's top-left corner sits from gift_closed.webp's top-left corner, px: the lid in the burst. */
export const PURSE_GIFT_LID_AT: readonly [number, number] = {m['gift']['lidAt']};

/** Where gift_base.webp's top-left corner sits from gift_closed.webp's top-left corner, px: the open box in the burst. */
export const PURSE_GIFT_BASE_AT: readonly [number, number] = {m['gift']['baseAt']};
"""
    kit.save(DATA_TS, text.encode("utf-8"))
    kit.write_json(RECORD, m)
    # As `npm run lint` wants them (it checks every file with prettier).
    done = subprocess.run(["npx", "prettier", "--write", DATA_TS, RECORD], cwd=kit.ROOT, capture_output=True, text=True, timeout=180)
    if done.returncode != 0:
        print("  prettier:", (done.stdout + done.stderr).strip())


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--inbox", default=INBOX)
    args = ap.parse_args()
    print(f"cutting {kit.rel(args.inbox)} into {kit.rel(PUBLIC)}")
    files = {}
    chest = cut_chests(args.inbox, files)
    cut_icon(args.inbox, files)
    cut_bits(args.inbox, files)
    gift = cut_gift(args.inbox, files)
    record = {}
    for stem, (blob, (w, h)) in files.items():
        kit.save(os.path.join(PUBLIC, stem + ".webp"), blob)
        record[stem + ".webp"] = {"w": int(w), "h": int(h), "kb": round(len(blob) / 1024, 2)}
    write_data({"files": record, "chest": chest, "gift": gift})
    print(f"wrote {kit.rel(DATA_TS)} and {kit.rel(RECORD)}; now: python3 -I tools/launcherkit/purse-sheet.py")


if __name__ == "__main__":
    main()
