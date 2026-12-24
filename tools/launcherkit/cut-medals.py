"""Cuts the medal kit (docs/MEDAL_ART.md) from the painter's raws in _art_inbox/medals/ into
public/sprites/ui/medals/ and writes src/scenes/carnival/progress/medalArt.data.ts.

    python3 tools/launcherkit/cut-medals.py [--inbox DIR] [--only discs,frames,pass,stickers]

Raws (tools/launcherkit/medal-prompts.md names them):
  discs-1.jpeg, discs-2.jpeg   round enamel badges in 3 x 2 grids (eleven in all)   -> disc_<id>.webp, 128 px
  frame-<metal>.jpeg           seven medals edited from frame-gold.jpeg             -> frame_<metal>.webp, one canvas 176 px wide
  pass-<rank>.jpeg             six fans of cards edited from pass-3.jpeg            -> pass_<rank>.webp (160 px tall), pass_<rank>_big.webp (360)
  stickers.jpeg                six pictures in a 3 x 2 grid                         -> sticker_<art>.webp, 200 px tall, with a cream die-cut border

Every raw's dark line is made navy first (outline.py). The frames are cut on ONE canvas (the box round all seven,
registered on the gold one), so a disc sits in the same place on each; the passes likewise. Measured for the game:
where a disc's centre sits on a frame and how wide it is (from the gold frame's cream middle), one colour a metal
(the median of its ring), and each pass's shape. Not part of the start-up download: fetched on demand.
"""
import argparse
import os
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import matting  # noqa: E402
import outline  # noqa: E402
import register  # noqa: E402

INBOX = os.path.join(kit.ROOT, "_art_inbox/medals")
PUBLIC = os.path.join(kit.ROOT, "public/sprites/ui/medals")
DATA_TS = os.path.join(kit.ROOT, "src/scenes/carnival/progress/medalArt.data.ts")
RECORD = os.path.join(kit.OUT, "medals.json")

DISCS = (  # sheet, then its cells in reading order ("_" is an empty cell)
    ("discs-1.jpeg", ("splash", "chain", "launcher", "gem", "roll", "rescue")),
    ("discs-2.jpeg", ("stars", "untouchable", "comeback", "sharp", "rich", "_")),
)
METALS = ("bronze", "silver", "gold", "gem", "crown", "star", "blank")
RANKS = (0, 1, 2, 3, 4, 5)
STICKERS = ("stone", "star", "glove", "chain", "broken", "heart")
DISC_PX, DISC_KB = 128, 8
FRAME_W, FRAME_KB = 176, 10
PASS_H, PASS_KB, PASS_BIG_H, PASS_BIG_KB = 160, 10, 360, 28
STICKER_H, STICKER_KB = 200, 10
BORDER = 0.03  # the sticker's cream die-cut border, as a share of its height
CREAM, INK = (245, 242, 232), (31, 33, 56)
BIG_SHARE = 0.2  # a sheet's object is at least this share of its biggest piece; smaller pieces join the nearest


def load(path, like=None):
    """A raw as RGB at the working size with its line navy; registered on `like` (an RGB, same canvas) when given."""
    size = (like.shape[1], like.shape[0]) if like is not None else None
    rgb, _ = matting.working(path, None if like is None else 1.0, size)
    rgb = outline.navy(rgb)[0]
    if like is not None:
        rgb = register.register(like, rgb, False)[0]
    return rgb


def mask_of(rgb, name):
    return matting.cutout(rgb, name, {}, None, None)[0]


def grid_objects(mask, names, cols=3):
    """The sheet's objects as {name: mask}: its big pieces sorted into rows then columns, each small loose piece with
    the big piece nearest it. Cells named "_" must be empty."""
    lab, n = ndi.label(mask, matting.EIGHT)
    idx = np.arange(1, n + 1)
    area = ndi.sum(mask, lab, idx)
    big = [int(i) for i in idx[area >= BIG_SHARE * area.max()]]
    want = [nm for nm in names if nm != "_"]
    if len(big) != len(want):
        sys.exit(f"{len(big)} big pieces where {len(want)} objects were expected")
    cy, cx = np.array(ndi.center_of_mass(mask, lab, idx)).T
    rows = sorted(big, key=lambda i: cy[i - 1])
    ordered = []
    for r in range(0, len(rows), cols):
        ordered += sorted(rows[r : r + cols], key=lambda i: cx[i - 1])
    centres = np.array([[cx[i - 1], cy[i - 1]] for i in ordered])
    owner = {i: k for k, i in enumerate(ordered)}
    for i in idx:
        if int(i) not in owner:
            owner[int(i)] = int(np.argmin(((centres - [cx[i - 1], cy[i - 1]]) ** 2).sum(axis=1)))
    return {nm: np.isin(lab, [i for i, k in owner.items() if k == pos]) for pos, nm in enumerate(want)}


def cut_out(rgb, mask, box=None):
    x0, y0, x1, y1 = box or kit.states().box(mask)
    crop = matting.rgba(rgb, mask)[y0:y1, x0:x1].copy()
    crop[~mask[y0:y1, x0:x1], 3] = 0
    return Image.fromarray(crop)


def put(files, stem, im, size, cap):
    """Keeps `im` in `files` at `size` under `cap` KB (quality gives way before size)."""
    blobs, q, k = kit.fit_cap(cap, lambda s: [kit.shrink(im, (max(1, round(size[0] * s)), max(1, round(size[1] * s))))])
    used = (round(size[0] * k), round(size[1] * k))
    files[stem] = (blobs[0], used)
    print(f"  {stem}.webp {used[0]}x{used[1]} q{q} {len(blobs[0]) / 1024:.1f} KB" + ("" if k == 1 else f"  <-- SHRUNK to {k:.2f}"))


def fit(im, side=None, height=None, width=None):
    if side:
        s = side / max(im.size)
    elif height:
        s = height / im.height
    else:
        s = width / im.width
    return max(1, round(im.width * s)), max(1, round(im.height * s))


def cut_discs(inbox, files, m):
    for sheet, names in DISCS:
        rgb = load(os.path.join(inbox, sheet))
        for name, part in grid_objects(mask_of(rgb, sheet), names).items():
            im = cut_out(rgb, part)
            put(files, f"disc_{name}", im, fit(im, side=DISC_PX), DISC_KB)


def aligned(inbox, stems, master):
    """A set of edits of one picture on ONE canvas: ({stem: rgb}, {stem: mask}, the box round them all)."""
    base = load(os.path.join(inbox, master))
    rgbs = {s: base if f == master else load(os.path.join(inbox, f), base) for s, f in stems.items()}
    masks = {s: mask_of(rgb, s) for s, rgb in rgbs.items()}
    boxes = [kit.states().box(mk) for mk in masks.values()]
    box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
    return rgbs, masks, box


def cream_middle(rgb, mask, box):
    """The gold frame's plain cream middle: (centre x, centre y, diameter) as shares of the frame's box width and
    height (the diameter of the box's width): the biggest light, nearly colourless patch inside the medal."""
    x0, y0, x1, y1 = box
    p = rgb[y0:y1, x0:x1].astype(np.int16)
    light = (p.min(axis=2) >= 190) & (p.max(axis=2) - p.min(axis=2) <= 45) & mask[y0:y1, x0:x1]
    lab, n = ndi.label(ndi.binary_opening(light, iterations=3))
    if n == 0:
        sys.exit("frame-gold.jpeg: no cream middle found")
    big = 1 + int(np.argmax(ndi.sum(light, lab, np.arange(1, n + 1))))
    ys, xs = np.nonzero(lab == big)
    w, h = x1 - x0, y1 - y0
    d = 2 * np.sqrt(len(xs) / np.pi)
    return round(float(xs.mean() / w), 3), round(float(ys.mean() / h), 3), round(float(d / w), 3)


def ring_colour(rgb, box, middle):
    """One colour for a metal: the median of the frame's ring, just outside its cream middle."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    cx, cy, r = x0 + middle[0] * w, y0 + middle[1] * h, middle[2] * w / 2
    yy, xx = np.mgrid[0 : rgb.shape[0], 0 : rgb.shape[1]]
    dist = np.hypot(xx - cx, yy - cy)
    ring = rgb[(dist > r * 1.08) & (dist < r * 1.28)]
    ring = ring[ring.max(axis=1) > 110]  # not the navy line
    c = np.median(ring, axis=0).astype(int) if len(ring) else np.array([200, 200, 200])
    return "0x{:02x}{:02x}{:02x}".format(*c)


def cut_frames(inbox, files, m):
    stems = {metal: f"frame-{metal}.jpeg" for metal in METALS}
    rgbs, masks, box = aligned(inbox, stems, "frame-gold.jpeg")
    middle = cream_middle(rgbs["gold"], masks["gold"], box)
    m["disc"] = {"at": [middle[0], middle[1]], "share": middle[2]}
    m["metal"] = {}
    for metal in METALS:
        im = cut_out(rgbs[metal], masks[metal], box)
        put(files, f"frame_{metal}", im, fit(im, width=FRAME_W), FRAME_KB)
        if metal != "blank":
            m["metal"][metal] = ring_colour(rgbs[metal], box, middle)
    print(f"  disc at {m['disc']['at']}, {m['disc']['share']} of the frame's width; metals {m['metal']}")


def cut_passes(inbox, files, m):
    stems = {str(r): f"pass-{r}.jpeg" for r in RANKS}
    rgbs, masks, box = aligned(inbox, stems, "pass-3.jpeg")
    for r in RANKS:
        im = cut_out(rgbs[str(r)], masks[str(r)], box)
        put(files, f"pass_{r}", im, fit(im, height=PASS_H), PASS_KB)
        put(files, f"pass_{r}_big", im, fit(im, height=PASS_BIG_H), PASS_BIG_KB)
    m["passAspect"] = round((box[2] - box[0]) / (box[3] - box[1]), 3)


def die_cut(im):
    """A sticker: the picture on a cream plate that follows its outline, with a thin ink rim (as the baked stickers)."""
    pad = max(2, round(BORDER * im.height))
    rim = max(1, pad // 4)
    big = Image.new("RGBA", (im.width + 2 * (pad + rim), im.height + 2 * (pad + rim)), (0, 0, 0, 0))
    big.alpha_composite(im, (pad + rim, pad + rim))
    solid = np.asarray(big)[..., 3] > 96
    solid = ndi.binary_fill_holes(solid)
    plate = ndi.binary_dilation(solid, iterations=pad)
    edge = ndi.binary_dilation(plate, iterations=rim)
    out = np.zeros((*solid.shape, 4), np.uint8)
    out[edge] = (*INK, 255)
    out[plate] = (*CREAM, 255)
    done = Image.fromarray(out)
    done.alpha_composite(big)
    return done


def cut_stickers(inbox, files, m):
    rgb = load(os.path.join(inbox, "stickers.jpeg"))
    for name, part in grid_objects(mask_of(rgb, "stickers"), STICKERS).items():
        im = die_cut(cut_out(rgb, part))
        put(files, f"sticker_{name}", im, fit(im, height=STICKER_H), STICKER_KB)


def write_data(m):
    """Writes the game's data file and the record, formatted as `npm run lint` wants them."""
    rows = "\n".join(
        f"  {stem}: {{ key: 'medal_{stem}', path: 'sprites/ui/medals/{stem}.webp', w: {v['w']}, h: {v['h']} }},"
        for stem, v in sorted(m["files"].items())
    )
    metals = "\n".join(f"  {k}: {v}," for k, v in m.get("metal", {}).items())
    disc = m.get("disc", {"at": [0.5, 0.6], "share": 0.5})
    text = f"""/** Generated by tools/launcherkit/cut-medals.py from tools/launcherkit/out/medals.json. Do not edit. */

/** The folder of the medal kit's pictures under public/ (docs/MEDAL_ART.md; fetched on demand). */
export const MEDAL_ART_DIR = 'sprites/ui/medals';

/** One cut picture: its texture key, its path under public/ and its size in px. */
export interface MedalArtFile {{
  readonly key: string;
  readonly path: string;
  readonly w: number;
  readonly h: number;
}}

/** Every picture of the kit by file stem: disc_<medal>, frame_<metal>, pass_<rank>, pass_<rank>_big, sticker_<art>. */
export const MEDAL_ART: Readonly<Record<string, MedalArtFile>> = {{
{rows}
}};

/** Where a disc's centre sits on a frame, as shares of the frame's width and height (the same on all seven). */
export const MEDAL_DISC_AT: readonly [number, number] = [{disc['at'][0]}, {disc['at'][1]}];

/** A disc's diameter as a share of the frame's width. */
export const MEDAL_DISC_SHARE = {disc['share']};

/** One colour for each metal (the median of its frame's ring): the promotion ring's tint. */
export const MEDAL_METAL_HEX: Readonly<Record<string, number>> = {{
{metals}
}};

/** A pass picture's width over its height (all six ranks are cut to one canvas). */
export const PASS_ASPECT = {m.get('passAspect', 1)};
"""
    kit.save(DATA_TS, text.encode("utf-8"))
    kit.write_json(RECORD, m)
    done = subprocess.run(["npx", "prettier", "--write", DATA_TS, RECORD], cwd=kit.ROOT, capture_output=True, text=True, timeout=180)
    if done.returncode != 0:
        print("  prettier:", (done.stdout + done.stderr).strip())


KINDS = {"discs": cut_discs, "frames": cut_frames, "pass": cut_passes, "stickers": cut_stickers}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--inbox", default=INBOX)
    ap.add_argument("--only", default=",".join(KINDS), help="discs, frames, pass or stickers (comma-separated)")
    args = ap.parse_args()
    m = kit.read_json(RECORD, {"files": {}})
    files = {}
    for kind in [k.strip() for k in args.only.split(",") if k.strip()]:
        if kind not in KINDS:
            sys.exit(f"unknown kind {kind}: one of {', '.join(KINDS)}")
        print(kind)
        KINDS[kind](args.inbox, files, m)
    os.makedirs(PUBLIC, exist_ok=True)
    for stem, (blob, size) in files.items():
        kit.save(os.path.join(PUBLIC, stem + ".webp"), blob)
        m["files"][stem] = {"w": size[0], "h": size[1], "kb": round(len(blob) / 1024, 1)}
    write_data(m)
    total = sum(v["kb"] for v in m["files"].values())
    print(f"{len(m['files'])} pictures, {total:.0f} KB in all -> {kit.rel(PUBLIC)}; data {kit.rel(DATA_TS)}")


if __name__ == "__main__":
    main()
