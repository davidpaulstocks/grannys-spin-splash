"""Cuts the launcher STATE sheets into three frames for each launcher, none with a band or a projectile
(the game draws those itself, so they can stretch: src/scenes/carnival/controls/SlingBand.ts):
  public/sprites/rig/launchers/<id>_a.webp  empty, at rest
  public/sprites/rig/launchers/<id>_b.webp  drawn to full tension
  public/sprites/rig/launchers/<id>_c.webp  just released
Sheets are 3 across, 2 down, on white: <src>/states/sheet-NN-<a|b|c>.jpeg, the ids of each sheet in
<src>/sheets.json (<src> is _art_inbox/launchers unless --src says otherwise). A launcher is cut when all three
of its sheets are there. Its three frames share one canvas: B and C are slid onto A by matching the hands
(which do not move between frames), and the canvas is A's own box plus room for what springs forward or wide,
so swapping frames never moves the hands. Each webp is kept under 35 KB.
No white is left behind: the paper is cut away from the tile's edge inwards, enclosed gaps (inside a ring, a frame,
a bangle) are opened when dark outline bounds them and they are as pale and flat as paper, the same gaps in all
three frames, and edge pixels take the colour of the ink beside them and only as much cover as they are dark, so
no pale fringe shows on a dark background. The finished frames then go through the halo shave of
tools/clean-launcher-whites.py (the cleaner of the single pictures), and its gap rule is printed as a second
opinion ("look at frame b: ..."). tools/launcher-state-fixes.json names what the rules get wrong, with
every x and y a share of the finished frame (read them off a review sheet):
{"<id>": {"open": [[x, y], ...], "keep": [[x, y], ...], "ties": "top" | [lx, ly, rx, ry] | {"a": [...], "b": ...}}}
"open" and "keep" name enclosed patches to cut out or leave (a ring of mist is not ink; a white body is not paper);
a third value, [x, y, "b"], names the patch in that frame only (a gap that closes only when the launcher is drawn);
"area": [[x0, y0, x1, y1], ...] (or with a frame letter as a fifth value) is openwork: every flat white patch
whose middle is in the box is cut out, however small (filigree, the spokes of a gear, the inside of a hook);
"looked": true says the second opinion has been read for this launcher and what it still names is paint;
"ties" says where the band is tied when the tips found are wrong: "top" is one cord from the top of the picture
(a launcher that throws from one cup while something else sticks out beside it), four numbers are the two ties.
Also writes src/scenes/carnival/rig/launcherStates.data.ts (headroom and muzzle of each launcher cut so far)
and launcherStateForks.data.ts (where the band is tied in each frame).
  python3 tools/cut-launcher-states.py [--only id,id] [--sheet contact.jpg] [--src DIR] [--out DIR] [--data-dir DIR]
--sheet writes three review sheets: the name given (green, with the band ties and muzzle marked) and the same
name with -dark and -grey before the extension (plain, for looking for white bits). Look at them every time.
Fast: numpy and scipy throughout, no per-pixel Python (about a second a launcher)."""
import argparse
import importlib.util
import io
import json
import os
import re
import site
import sys

# The sheets are downloads, so this may be run as `python3 -I`; numpy then has to be found by hand.
if site.getusersitepackages() not in sys.path:
    site.addsitedir(site.getusersitepackages())

import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402
from scipy import ndimage  # noqa: E402

# The cleaner the single launcher pictures go through (tools/clean-launcher-whites.py). Here it shaves the last
# light halo off every finished frame, and its gap rule is a second opinion: what it would still open is printed,
# never cut, because it judges one picture alone (a hole in one frame and not the next would flicker) and it takes
# a white dial or a flower on a sleeve for paper. Name the true ones in the fixes file.
_spec = importlib.util.spec_from_file_location(
    "clean_whites", os.path.join(os.path.dirname(os.path.abspath(__file__)), "clean-launcher-whites.py")
)
_clean = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_clean)
SECOND_MIN = 30  # the second opinion speaks of patches at least this many px
SECOND_NEAR = 0.05  # and is silent about one this near a point named in the fixes file (share of the frame)

OUT = "public/sprites/rig/launchers"
ART_TS = "src/scenes/carnival/rig/launcherStates.data.ts"
FORKS_TS = "src/scenes/carnival/rig/launcherStateForks.data.ts"
STATES = "abc"
WHITE = 236  # paper: every channel at least this
FRINGE = 214  # the pale halo JPEG leaves round the ink
SPECK = 60  # loose pieces smaller than this many px are dropped
FIXES = "tools/launcher-state-fixes.json"
CORD = 0.03  # a one-cord band's two ties sit this far either side of the cup's middle (share of the width)
# An enclosed white patch is a gap in the launcher (paper showing through) when it is at least GAP_MIN px,
# GAP_RING of the 4 px round it is ink (darker than INK), and it is as pale (GAP_PALE) and flat (GAP_FLAT) as paper.
# A patch under GAP_SMALL px needs more ink round it (GAP_RING_SMALL): a glint in an eye is not a gap.
GAP_MIN, GAP_RING, INK, GAP_PALE, GAP_FLAT = 36, 0.5, 110, 241, 4.2
GAP_SMALL, GAP_RING_SMALL = 100, 0.7
SEED_REACH = 34  # a named point picks the enclosed patch it is on, or the nearest within this many px
AREA_MIN, AREA_FLAT = 6, 6.0  # in a named area a patch this big and this flat is paper (a glint is graded)
EDGE = 2.5  # pixels this near the cut edge are un-mixed from the paper
MAX_KB = 35
# A's height in px, webp quality: the first pair that fits the cap (the last ones are for feathers and scales)
SIZES = ((560, 80), (520, 74), (480, 68), (440, 62), (400, 56), (400, 46), (360, 46), (360, 36))
SLIDE = 10  # B and C are looked for within this many px of A
HANDS_FROM = 0.55  # the hands fill the tile below this share of its height
HEAD_MAX = 0.25  # room above A's top, as a share of A's height, at the most
SIDE_MAX = 0.3  # room beside A, as a share of A's width, at the most
# As tools/launcher-forks.py: a tip is far out AND high, above the hands; the band starts a little inside it.
TOP_SHARE, Y_WEIGHT, INSET, MIN_APART = 0.42, 0.8, 0.035, 0.25
# A frame's tip further than this from frame A's (share of the width) is a misreading: A's is used.
TIP_JUMP = 0.3


def tiles(path):
    """The six tiles of a sheet as RGB arrays."""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    return [
        np.asarray(im.crop((c * w // 3, r * h // 2, (c + 1) * w // 3, (r + 1) * h // 2)))
        for r in range(2)
        for c in range(3)
    ]


def fit(rgb, shape, dx=0, dy=0):
    """`rgb` moved by (dx, dy) on a white tile of `shape` (sheets differ by a pixel or two)."""
    out = np.full((shape[0], shape[1], 3), 255, np.uint8)
    h, w = rgb.shape[:2]
    x0, y0 = max(0, dx), max(0, dy)
    x1, y1 = min(shape[1], w + dx), min(shape[0], h + dy)
    if x1 > x0 and y1 > y0:
        out[y0:y1, x0:x1] = rgb[y0 - dy : y1 - dy, x0 - dx : x1 - dx]
    return out


def slide(a, b):
    """How far `b` must move to sit on `a`, judged on the hands: (dx, dy)."""
    ga = a.astype(np.float32).mean(axis=2)
    gb = b.astype(np.float32).mean(axis=2)
    h, w = ga.shape
    y0 = int(h * HANDS_FROM)
    best = (1e9, 0, 0)
    for dy in range(-SLIDE, SLIDE + 1):
        for dx in range(-SLIDE, SLIDE + 1):
            ya, yb = max(y0, y0 + dy), h + min(0, dy)
            xa, xb = max(0, dx), w + min(0, dx)
            # Every other pixel is plenty to tell one shift from the next.
            e = np.abs(ga[ya:yb:2, xa:xb:2] - gb[ya - dy : yb - dy : 2, xa - dx : xb - dx : 2]).mean()
            if e < best[0]:
                best = (e, dx, dy)
    return best[1], best[2]


def gaps_of(rgb, mn, inner, like, seeds):
    """Which enclosed white patches are gaps: (opened, kept) masks. `like` is frame A's pair: B and C follow it."""
    opened = np.zeros(inner.shape, bool)
    kept = np.zeros(inner.shape, bool)
    lab, n = ndimage.label(inner)
    if n == 0:
        return opened, kept
    area = ndimage.sum(inner, lab, range(1, n + 1))
    named = {}
    for kind in ("open", "keep"):
        for x, y in seeds.get(kind, []):
            i = lab[int(y), int(x)] if 0 <= int(y) < lab.shape[0] and 0 <= int(x) < lab.shape[1] else 0
            if i == 0:
                d, idx = ndimage.distance_transform_edt(lab == 0, return_indices=True)
                if 0 <= int(y) < lab.shape[0] and 0 <= int(x) < lab.shape[1] and d[int(y), int(x)] <= SEED_REACH:
                    i = lab[idx[0][int(y), int(x)], idx[1][int(y), int(x)]]
            if i:
                named[int(i)] = kind == "open"
    ink = rgb.mean(axis=2) < INK
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        pad = tuple(slice(max(0, q.start - 6), q.stop + 6) for q in sl)
        m = lab[pad] == i
        verdict = named.get(i)
        cx, cy = (sl[1].start + sl[1].stop) / 2, (sl[0].start + sl[0].stop) / 2
        if verdict is None and any(x0 <= cx <= x1 and y0 <= cy <= y1 for x0, y0, x1, y1 in seeds.get("area", [])):
            # Openwork named in the fixes file: every patch of paper in it goes, however small or wherever its ink.
            q = mn[pad][m]
            if area[i - 1] >= AREA_MIN and q.mean() >= GAP_PALE and q.std() <= AREA_FLAT:
                verdict = True
        if verdict is None and area[i - 1] < GAP_MIN:
            continue
        if verdict is None and like is not None:
            if like[0][pad][m].mean() >= 0.5:
                verdict = True
            elif like[1][pad][m].mean() >= 0.5:
                verdict = False
        if verdict is None:
            ring = ndimage.binary_dilation(m, iterations=4) & ~m
            core = ndimage.binary_erosion(m, iterations=2)
            q = mn[pad][core if core.sum() >= 10 else m]
            need = GAP_RING_SMALL if area[i - 1] < GAP_SMALL else GAP_RING
            verdict = ink[pad][ring].mean() >= need and q.mean() >= GAP_PALE and q.std() <= GAP_FLAT
        (opened if verdict else kept)[pad][m] = True
    return opened, kept


def matte(rgb, like=None, seeds=None):
    """True where the picture is, False on the paper: the white reached from the tile's edge and the enclosed gaps.
    Also returns the (opened, kept) enclosed patches, for the other frames to follow."""
    mn = rgb.min(axis=2)
    white = mn >= WHITE
    lab, _ = ndimage.label(white)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    paper = np.isin(lab, edge[edge > 0])
    opened, kept = gaps_of(rgb, mn, white & ~paper, like, seeds or {})
    paper |= opened
    paper |= ndimage.binary_dilation(paper) & (mn >= FRINGE)  # the palest fringe belongs to the paper
    solid = ~paper
    lab, n = ndimage.label(solid)
    if n > 1:
        small = np.flatnonzero(ndimage.sum(solid, lab, range(1, n + 1)) < SPECK) + 1
        solid &= ~np.isin(lab, small)
    return solid, (opened, kept)


def unmix(rgb, solid):
    """RGBA of a tile with no white fringe: a pixel near the cut edge takes the colour of the darkest pixel
    beside it and only as much cover as it is dark (it was that ink mixed with paper); the paper beyond takes
    the nearest colour too, so nothing white can be pulled in when the picture is shrunk or filtered."""
    mn = rgb.min(axis=2).astype(np.int64)
    n = mn.size
    key = np.where(solid, mn, 255) * n + np.arange(n).reshape(mn.shape)
    dark = ndimage.minimum_filter(key, size=5)
    near = rgb.reshape(-1, 3)[dark % n]
    band = solid & (ndimage.distance_transform_edt(solid) <= EDGE)
    cover = np.clip((255.0 - mn) / np.maximum(255.0 - dark // n, 24.0), 0, 1)
    alpha = np.where(band, cover, solid.astype(float))
    out = np.where(band[..., None], near, rgb)
    idx = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    out = out[idx[0], idx[1]]
    return np.dstack([out, np.round(alpha * 255).astype(np.uint8)])


def box(mask):
    ys, xs = np.nonzero(mask)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def find_forks(alpha, a_top, a_h):
    """The two band ties of a frame, [lx, ly, rx, ry] as shares of the canvas (see tools/launcher-forks.py)."""
    a = alpha > 128
    lab, n = ndimage.label(a)
    if n > 1:
        a = lab == 1 + int(np.argmax(ndimage.sum(a, lab, range(1, n + 1))))
    h, w = a.shape
    ys, xs = np.nonzero(a[: int(a_top + a_h * TOP_SHARE)])
    li = np.argmin(xs + Y_WEIGHT * ys)
    ri = np.argmin((w - xs) + Y_WEIGHT * ys)
    return [xs[li] / w + INSET, ys[li] / h + INSET, xs[ri] / w - INSET, ys[ri] / h + INSET]


def top_tie(alpha):
    """One tie for a launcher that throws from a single cup or arm: the middle of the top of its largest piece."""
    a = alpha > 128
    lab, n = ndimage.label(a)
    if n > 1:
        a = lab == 1 + int(np.argmax(ndimage.sum(a, lab, range(1, n + 1))))
    h, w = a.shape
    top = int(np.argmax(a.any(axis=1)))
    x = np.nonzero(a[top : top + 24])[1].mean() / w
    return [x - CORD, top / h + INSET, x + CORD, top / h + INSET]


def webp(im, quality, method=4):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=method)
    return buf.getvalue()


def cut(name, a, b, c, fixes):
    """Cuts one launcher from its three tiles; returns its data row and the three frames."""
    shape = a.shape[:2]
    rgbs = [a]
    for t in (b, c):
        dx, dy = slide(a, fit(t, shape))
        rgbs.append(fit(t, shape, dx, dy))

    def mattes(seeds):
        out, like = [], None
        for s, r in zip(STATES, rgbs):
            mine = seeds and {k: [q[:-1] for q in pts if q[-1] in (None, s)] for k, pts in seeds.items()}
            solid, found = matte(r, like, mine)
            like = like or found
            out.append(solid)
        return out

    solids = mattes(None)
    ax0, ay0, ax1, ay1 = box(solids[0])
    aw, ah = ax1 - ax0, ay1 - ay0
    cx = (ax0 + ax1) / 2
    top, half = ay0, aw / 2
    for s in solids[1:]:
        x0, y0, x1, _ = box(s[:ay1])
        top = min(top, y0)
        half = max(half, cx - x0, x1 - cx)
    top = int(max(0, top, ay0 - ah * HEAD_MAX))
    half = int(np.ceil(min(half, aw / 2 * (1 + SIDE_MAX))))
    left = int(round(cx)) - half
    if fixes.get("open") or fixes.get("keep") or fixes.get("area"):
        # The named patches are shares of the frame, which is known only now: cut again with them.
        def px(x, y):
            return left + x * 2 * half, top + y * (ay1 - top)

        seeds = {k: [(*px(x, y), f[0] if f else None) for x, y, *f in fixes.get(k, [])] for k in ("open", "keep")}
        seeds["area"] = [(*px(x0, y0), *px(x1, y1), f[0] if f else None) for x0, y0, x1, y1, *f in fixes.get("area", [])]
        solids = mattes(seeds)
    frames = []
    for rgb, solid in zip(rgbs, solids):
        rgba = unmix(rgb, solid)
        canvas = np.zeros((ay1 - top, 2 * half, 4), np.uint8)
        x0, x1 = max(0, left), min(shape[1], left + 2 * half)
        canvas[:, x0 - left : x1 - left] = rgba[top:ay1, x0:x1]
        frames.append(Image.fromarray(canvas))
    cap = MAX_KB * 1024
    for a_px, quality in SIZES:
        k = a_px / ah
        size = (max(1, round(2 * half * k)), max(1, round((ay1 - top) * k)))
        small = [_clean.clean_rgba(f.resize(size, Image.LANCZOS), no_gaps=True)[0] for f in frames]
        blobs = [webp(f, quality) for f in small]
        # Frames just over the cap get the slow, slightly smaller encoding before the size is given up.
        if cap < max(len(x) for x in blobs) <= cap * 1.04:
            blobs = [x if len(x) <= cap else webp(f, quality, 6) for x, f in zip(blobs, small)]
        if max(len(x) for x in blobs) <= cap:
            break
    for s, blob in zip(STATES, blobs):
        with open(f"{OUT}/{name}_{s}.webp", "wb") as f:
            f.write(blob)
    w, h = size
    a_top, a_h = (ay0 - top) * k, ah * k
    alphas = [np.asarray(f)[:, :, 3] for f in small]
    band = alphas[0][int(a_top) : int(a_top) + 24] > 40
    xs = np.nonzero(band)[1]
    mx = xs.mean() / w if len(xs) else 0.5
    named = fixes.get("ties")
    if named == "top":
        forks = [top_tie(al) for al in alphas]
    elif isinstance(named, list):
        forks = [list(named) for _ in STATES]
    elif isinstance(named, dict):
        forks = [list(named.get(s, named["a"])) for s in STATES]
    else:
        forks = [find_forks(al, a_top, a_h) for al in alphas]
        for f in forks[1:]:  # a tip that jumps across the picture is a misreading
            for i in (0, 2):
                if abs(f[i] - forks[0][i]) > TIP_JUMP:
                    f[i], f[i + 1] = forks[0][i], forks[0][i + 1]
    if named is not None or forks[0][2] - forks[0][0] >= MIN_APART:
        mx = (forks[0][0] + forks[0][2]) / 2
    row = {
        "top": round(a_top / h, 3),
        "x": round(float(mx), 3),
        "forks": [[round(float(v), 3) for v in f] for f in forks],
        "size": size,
        "kb": [round(len(x) / 1024, 1) for x in blobs],
        "second": second_opinion(name, small, fixes),
    }
    return row, small


def second_opinion(name, small, fixes):
    """What the shared cleaner's gap rule would still open in each finished frame: [(state, x, y, px)], x and y
    shares of the frame (a point inside the patch). A patch beside a point the fixes file keeps has been looked at."""
    if name in _clean.NO_GAPS or fixes.get("looked"):
        return []
    seen = [(x, y, f[0] if f else None) for x, y, *f in fixes.get("keep", [])]
    out = []
    for s, im in zip(STATES, small):
        a = np.array(im)
        h, w = a.shape[:2]
        lab, n = ndimage.label(_clean.gap_mask(a, name in _clean.STRICT_ONLY))
        for i in range(1, n + 1):
            pts = np.argwhere(lab == i)
            if len(pts) < SECOND_MIN:
                continue
            y, x = pts[np.argmin(((pts - pts.mean(axis=0)) ** 2).sum(axis=1))]
            x, y = round(x / w, 3), round(y / h, 3)
            if not any(f in (None, s) and abs(x - sx) <= SECOND_NEAR and abs(y - sy) <= SECOND_NEAR for sx, sy, f in seen):
                out.append((s, x, y, len(pts)))
    return out


def read_rows(path, pattern):
    """The rows a data file already holds, so a partial run keeps the launchers cut before."""
    if not os.path.exists(path):
        return []
    return re.findall(pattern, open(path).read(), re.M)


def write_data(rows, order):
    art = {k: (float(t), float(x)) for k, t, x in read_rows(ART_TS, r"^  (\w+): \[([\d.]+), ([\d.]+)\],$")}
    forks = {s: {} for s in STATES}
    state = None
    if os.path.exists(FORKS_TS):
        for line in open(FORKS_TS):
            m = re.match(r"^  ([abc]): \{$", line)
            if m:
                state = m.group(1)
            m = re.match(r"^    (\w+): \[(.*)\],$", line)
            if m and state:
                forks[state][m.group(1)] = [float(v) for v in m.group(2).split(", ")]
    for name, row in rows.items():
        art[name] = (row["top"], row["x"])
        for s, f in zip(STATES, row["forks"]):
            forks[s][name] = f
    names = [n for n in order if n in art]
    with open(ART_TS, "w") as f:
        f.write(
            "/**\n"
            " * Generated by tools/cut-launcher-states.py: the launchers painted as three frames (empty, drawn, released)\n"
            " * with no band and no projectile. [headroom above the rest frame as a share of the picture's height,\n"
            " * the muzzle as a share of its width].\n"
            " */\n"
        )
        f.write("export const LAUNCHER_STATES: Readonly<Record<string, readonly [number, number]>> = {\n")
        for n in names:
            f.write(f"  {n}: [{art[n][0]:g}, {art[n][1]:g}],\n")
        f.write("};\n")
    with open(FORKS_TS, "w") as f:
        f.write(
            "/**\n"
            " * Generated by tools/cut-launcher-states.py: where the band is tied in each frame of a launcher\n"
            " * (a empty, b drawn, c released), [leftX, leftY, rightX, rightY] as shares of the picture.\n"
            " */\n"
        )
        f.write("type Ties = readonly [number, number, number, number];\n\n")
        f.write(
            "export const LAUNCHER_STATE_FORKS: Readonly<\n  Record<'a' | 'b' | 'c', Readonly<Record<string, Ties>>>\n> = {\n"
        )
        for s in STATES:
            f.write(f"  {s}: {{\n")
            for n in names:
                if n in forks[s]:
                    f.write(f"    {n}: [{', '.join(f'{v:g}' for v in forks[s][n])}],\n")
            f.write("  },\n")
        f.write("};\n")
    return names


def contact(path, names, ground=None):
    """A sheet of every launcher in `names`, its three frames side by side. On green the band ties (red, blue)
    and the muzzle (yellow) are marked; on a plain `ground` (dark, grey) nothing is, so white bits show."""
    src = open(FORKS_TS).read()
    art = dict((k, (float(t), float(x))) for k, t, x in read_rows(ART_TS, r"^  (\w+): \[([\d.]+), ([\d.]+)\],$"))
    cell = (250, 300) if ground is None else (240, 320)
    per = 2 if ground is None else 3
    rows = (len(names) + per - 1) // per
    sheet = Image.new("RGB", (per * 3 * cell[0], rows * cell[1]), ground or (104, 150, 92))
    for i, n in enumerate(names):
        for j, s in enumerate(STATES):
            im = Image.open(f"{OUT}/{n}_{s}.webp").convert("RGBA")
            w, h = im.size
            if ground is None:
                d = ImageDraw.Draw(im)
                sect = src.split(f"  {s}: {{")[1].split("  },")[0]
                v = [float(x) for x in re.search(rf"    {n}: \[(.*)\],", sect).group(1).split(", ")]
                for x, y, col in ((v[0], v[1], (255, 0, 0, 255)), (v[2], v[3], (0, 0, 255, 255))):
                    d.ellipse((x * w - 10, y * h - 10, x * w + 10, y * h + 10), fill=col)
                top, mx = art[n]
                my = (top + 0.02 * (1 - top)) * h
                d.ellipse((mx * w - 7, my - 7, mx * w + 7, my + 7), fill=(255, 220, 0, 255))
            im.thumbnail((cell[0] - 6, cell[1] - 6))
            x = ((i % per) * 3 + j) * cell[0] + (cell[0] - im.width) // 2
            y = (i // per) * cell[1] + cell[1] - 3 - im.height
            sheet.paste(im, (x, y), im)
    sheet.save(path, quality=90)


def main():
    global OUT, ART_TS, FORKS_TS
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="_art_inbox/launchers")
    ap.add_argument("--only", default="")
    ap.add_argument("--sheet", default="")
    ap.add_argument("--out", default=OUT, help="where the frames go (default: the live rig folder)")
    ap.add_argument("--fixes", default=FIXES, help="the fixes file (a separate one keeps new art apart from the live set)")
    ap.add_argument("--data-dir", default="", help="write the two data files here instead of src/ (art not wired in)")
    args = ap.parse_args()
    OUT = args.out
    if args.data_dir:
        os.makedirs(args.data_dir, exist_ok=True)
        ART_TS = os.path.join(args.data_dir, os.path.basename(ART_TS))
        FORKS_TS = os.path.join(args.data_dir, os.path.basename(FORKS_TS))
    os.makedirs(OUT, exist_ok=True)
    sheets = json.load(open(f"{args.src}/sheets.json"))
    order = [i for n in sorted(sheets, key=int) for i in sheets[n]]
    only = set(filter(None, args.only.split(",")))
    fixes = json.load(open(args.fixes)) if os.path.exists(args.fixes) else {}
    rows = {}
    for n in sorted(sheets, key=int):
        paths = [f"{args.src}/states/sheet-{int(n):02d}-{s}.jpeg" for s in STATES]
        if not all(os.path.exists(p) for p in paths):
            continue
        a, b, c = (tiles(p) for p in paths)
        for i, name in enumerate(sheets[n]):
            if only and name not in only:
                continue
            rows[name], _ = cut(name, a[i], b[i], c[i], fixes.get(name, {}))
            r = rows[name]
            print(f"{name}: {r['size'][0]}x{r['size'][1]} top {r['top']} muzzle {r['x']} kb {r['kb']}")
            for s, x, y, px in r["second"]:
                print(f'  look at frame {s}: {px} px at {x}, {y} may be paper ("open": [{x}, {y}, "{s}"]) or paint ("keep")')
    names = write_data(rows, order)
    if args.sheet:
        shown = [n for n in names if not only or n in only]
        stem, ext = os.path.splitext(args.sheet)
        contact(args.sheet, shown)
        contact(f"{stem}-dark{ext}", shown, (24, 26, 44))
        contact(f"{stem}-grey{ext}", shown, (128, 128, 128))
    left = [i for i in order if i not in names]
    print(f"{len(rows)} cut now, {len(names)} launchers have frames, {len(left)} still to paint")


if __name__ == "__main__":
    main()
