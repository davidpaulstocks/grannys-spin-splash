"""Reads a tools/cast2/contrast-shots.mjs folder: per creature and position, how much of its outline parts from what is behind it.

Per sample: the body mask is where frame A (with it) differs from frame B (without). Outline contrast is measured along the
mask's edge: the colour just inside against the colour just outside (CIE76 delta E and WCAG-style luminance ratio).
`blend` is the share of the outline where delta E is under BLEND_DE (it would not be told apart from the background).

  python3 tools/cast2/contrast.py <dir> [--json out.json] [--sheet out.jpg]
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

BLEND_DE = 14.0
THRESH = 28  # per-channel difference that counts as "the creature"


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lab(rgb):
    r, g, b = lin(rgb[..., 0]), lin(rgb[..., 1]), lin(rgb[..., 2])
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    fx, fy, fz = f(x), f(y), f(z)
    return np.stack([116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)], -1), y


def sample(dirp, m):
    A = np.asarray(Image.open(f"{dirp}/{m['id']}-{m['pos']}-A.png").convert("RGB")).astype(np.int16)
    B = np.asarray(Image.open(f"{dirp}/{m['id']}-{m['pos']}-B.png").convert("RGB")).astype(np.int16)
    d = m['dpr']
    cx, cy, rad = m['sx'] * d, m['sy'] * d, m['size'] * d * 0.95
    H, W = A.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    near = (xx - cx) ** 2 + (yy - cy) ** 2 < (rad * 1.5) ** 2
    diff = (np.abs(A - B).max(-1) > THRESH) & near
    diff = ndi.binary_opening(diff, iterations=1)
    lbl, n = ndi.label(diff)
    if n == 0:
        return None
    sizes = ndi.sum(diff, lbl, range(1, n + 1))
    mask = ndi.binary_fill_holes(lbl == (1 + int(np.argmax(sizes))))
    area = int(mask.sum())
    if area < 150:
        return None
    k = max(2, int(round(d * 2)))
    inner = mask & ~ndi.binary_erosion(mask, iterations=k)
    outer = ndi.binary_dilation(mask, iterations=k) & ~mask
    La, Ya = lab(A.astype(np.float64))
    Lb, Yb = lab(B.astype(np.float64))
    # pair each edge pixel with its nearest outside pixel: compare local means (blurred) so texture does not count
    ins = np.where(inner[..., None], La, 0.0)
    out = np.where(outer[..., None], Lb, 0.0)
    ki = ndi.uniform_filter(inner.astype(float), size=2 * k + 1) + 1e-6
    ko = ndi.uniform_filter(outer.astype(float), size=2 * k + 1) + 1e-6
    mi = np.stack([ndi.uniform_filter(ins[..., c], size=2 * k + 1) for c in range(3)], -1) / ki[..., None]
    mo = np.stack([ndi.uniform_filter(out[..., c], size=2 * k + 1) for c in range(3)], -1) / ko[..., None]
    edge = inner & (ko > 2e-3)
    if edge.sum() < 40:
        return None
    de = np.sqrt(((mi - mo) ** 2).sum(-1))[edge]
    yi = ndi.uniform_filter(np.where(inner, Ya, 0.0), size=2 * k + 1)[edge] / ki[edge]
    yo = ndi.uniform_filter(np.where(outer, Yb, 0.0), size=2 * k + 1)[edge] / ko[edge]
    ratio = (np.maximum(yi, yo) + 0.05) / (np.minimum(yi, yo) + 0.05)
    return dict(
        id=m['id'], pos=m['pos'], area=area,
        bodyL=float(La[mask][:, 0].mean()), bgL=float(Lb[outer][:, 0].mean()),
        edgeDE=float(np.median(de)), blend=float((de < BLEND_DE).mean()),
        ratio=float(np.median(ratio)),
    )


def main():
    dirp = sys.argv[1]
    man = json.load(open(f"{dirp}/manifest.json"))
    rows = [r for r in (sample(dirp, m) for m in man) if r]
    byid = {}
    for r in rows:
        byid.setdefault(r['id'], []).append(r)
    print(f"{'id':16} {'n':>2} {'bodyL':>6} {'bgL':>6} {'edgeDE':>7} {'ratio':>6} {'blend%':>7} {'worst blend%':>13}")
    summary = {}
    for i, rs in byid.items():
        s = dict(n=len(rs), bodyL=np.mean([r['bodyL'] for r in rs]), bgL=np.mean([r['bgL'] for r in rs]),
                 edgeDE=np.mean([r['edgeDE'] for r in rs]), ratio=np.mean([r['ratio'] for r in rs]),
                 blend=np.mean([r['blend'] for r in rs]) * 100, worst=max(r['blend'] for r in rs) * 100)
        summary[i] = s
        print(f"{i:16} {s['n']:>2} {s['bodyL']:6.1f} {s['bgL']:6.1f} {s['edgeDE']:7.1f} {s['ratio']:6.2f} {s['blend']:7.1f} {s['worst']:13.1f}")
    allb = np.mean([r['blend'] for r in rows]) * 100
    print(f"ALL gang+loot: mean blend {allb:.1f}%, mean edge dE {np.mean([r['edgeDE'] for r in rows]):.1f}, mean ratio {np.mean([r['ratio'] for r in rows]):.2f}")
    if '--json' in sys.argv:
        json.dump(dict(rows=rows, summary=summary, mean_blend=allb), open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1, default=float)
    if '--sheet' in sys.argv:
        ids = list(byid)
        cols = 6
        cell = 190
        sheet = Image.new('RGB', (cols * cell, len(ids) * cell), (30, 30, 30))
        d = ImageDraw.Draw(sheet)
        for r, i in enumerate(ids):
            for m in [m for m in man if m['id'] == i]:
                A = Image.open(f"{dirp}/{i}-{m['pos']}-A.png").convert("RGB")
                dd = m['dpr']
                half = int(m['size'] * dd * 0.9)
                cx, cy = int(m['sx'] * dd), int(m['sy'] * dd)
                crop = A.crop((cx - half, cy - half, cx + half, cy + half)).resize((cell, cell))
                sheet.paste(crop, (m['pos'] * cell, r * cell))
            bl = summary.get(i, {}).get('blend', 0)
            d.text((4, r * cell + 4), f"{i} blend {bl:.0f}%", fill=(255, 255, 0))
        sheet.save(sys.argv[sys.argv.index('--sheet') + 1], quality=85)

main()
