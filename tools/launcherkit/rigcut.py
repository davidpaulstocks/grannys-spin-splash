"""Cuts a launcher's rig for cut.py (docs/LAUNCHER_PIPELINE.md, step 7): frames a, b and c (rest, drawn,
released) registered onto a and cropped to ONE common box (the union of the three), so swapping frames never
moves the hands; and, for a giant, its parts: the body on the same box, each arm on its own tight box with
where that box lies on the common canvas (written to out/parts.json for art.json).
  public/sprites/launchers/rig/<id>_a.webp, _b.webp, _c.webp   480 px tall (600 for class 5, 680 for 6)
  public/sprites/launchers/rig/<id>_body.webp, _armfar.webp, _armnear.webp
Not run on its own.
"""
import os

from PIL import Image

import kit
import matting
import outline
import register

HEIGHT = {5: 600, 6: 680}  # the common canvas's height in px by scale class; 480 for classes 1 to 4
CAP_KB = {5: 60, 6: 60}  # each picture's cap by scale class; 35 for classes 1 to 4


def gather(src, origin, fx, want_parts):
    """The pictures to cut, all moved onto frame a's canvas: ({name: rgb}, order, {name: registration})."""
    ink = (lambda rgb: outline.navy(rgb)[0]) if fx.get("outline", True) else (lambda rgb: rgb)
    a, work = matting.working(src["a"])
    a = ink(a)  # every view's dark line becomes the style's navy (outline.py), whatever hue it came back
    size = (a.shape[1], a.shape[0])
    pics, regs = {"a": a}, {}
    frames = "abc" if "b" in src and "c" in src else "a"
    if frames == "a" and ("b" in src or "c" in src):
        regs["warn"] = "only one of rig b and rig c is there: frame a alone is cut"
    forced = fx.get("register", {})
    for f in frames[1:]:
        rgb, _ = matting.working(src[f], work, size)
        moved, *regs[f] = register.register(a, ink(rgb), True, forced.get(f))
        pics[f] = moved
    parts = []
    if want_parts and any(p in src for p in kit.PARTS):
        if all(p in src for p in kit.PARTS):
            parts = list(kit.PARTS)
        else:
            regs["warn"] = "parts need rig-body, rig-armfar and rig-armnear: none is cut"
    for p in parts:
        base = pics.get(origin[p], a)
        rgb, _ = matting.working(src[p], work, size)
        moved, *regs[p] = register.register(base, ink(rgb), p == "body", forced.get(p))
        pics[p] = moved
    return pics, list(frames) + parts, regs


def masks(pics, order, fx, to_px):
    """The cut-out mask of every picture; b, c and the body follow frame a's enclosed gaps."""
    out, reports, found_a = {}, {}, None
    for p in order:
        like = found_a if p in ("b", "c", "body") else None
        solid, found, rep = matting.cutout(pics[p], p, fx, like, to_px)
        if p == "a":
            found_a = found
        out[p], reports[p] = solid, rep
    return out, reports


def union_box(ms, order):
    """The one box round the frames and arms (the body lies inside frame a)."""
    boxes = [kit.states().box(ms[p]) for p in order if p != "body" and ms[p].any()]
    return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))


def tighten(blob_of, cap_kb):
    """Bytes at the best quality under the cap; at the lowest quality, whatever comes (reported by the caller)."""
    for q in kit.QUALITIES:
        blob = blob_of(q)
        if len(blob) <= cap_kb * 1024:
            return blob, q
    return blob, q


def drop_stale(paths):
    """Removes pictures a previous cut left that this cut does not make (a launcher re-cut with fewer views)."""
    gone = [p for p in paths if os.path.exists(p)]
    for p in gone:
        os.remove(p)
    return [kit.rel(p) for p in gone]


def cut_rig(lid, src, origin, fx, scale, write_frames=True, write_parts=True, public=kit.PUBLIC):
    """Cuts one launcher's rig from its raws (`src`, see kit.sources); returns a report for the caller to print."""
    st = kit.states()
    pics, order, regs = gather(src, origin, fx, write_parts)
    ms, reps = masks(pics, order, fx, None)
    box = union_box(ms, order)
    if any(fx.get(k) for k in matting.NAMED):
        x0, y0, x1, y1 = box
        ms, reps = masks(pics, order, fx, lambda x, y: (x0 + x * (x1 - x0), y0 + y * (y1 - y0)))
        box = union_box(ms, order)
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    k = HEIGHT.get(scale, 480) / h
    cap = CAP_KB.get(scale, 35)
    full = {p: Image.fromarray(matting.rgba(pics[p], ms[p])).crop(box) for p in order}
    canvas = [p for p in order if p in kit.FRAMES or p == "body"]

    def resize(kk):
        size = (max(1, round(w * k * kk)), max(1, round(h * k * kk)))
        return [kit.shrink(full[p], size) for p in canvas]

    blobs, quality, kk = kit.fit_cap(cap, resize)
    small = dict(zip(canvas, resize(kk)))
    rig = os.path.join(public, "rig")
    report = {
        "regs": regs,
        "reports": reps,
        "quality": quality,
        "box": box,
        "upscaled": k > 1,
        "size": small["a"].size,
        "shrunk": kk < 1,
        "over": max(len(b) for b in blobs) > cap * 1024,
        "stale": [],
        "written": [],
    }
    frames = [p for p in order if p in kit.FRAMES]
    if write_frames:
        for p, blob in zip(canvas, blobs):
            if p in kit.FRAMES:
                kit.save(os.path.join(rig, f"{lid}_{p}.webp"), blob)
                report["written"].append(f"{p} {len(blob) / 1024:.1f} KB")
        if frames == ["a"]:
            report["stale"] += drop_stale([os.path.join(rig, f"{lid}_{f}.webp") for f in "bc"])
        report["second"] = st.second_opinion(lid, [small[f] for f in frames], fx)
    if write_parts:
        report["parts"] = write_part_files(lid, order, ms, full, box, k * kk, blobs, canvas, cap, rig, report)
    return report


def write_part_files(lid, order, ms, full, box, k, blobs, canvas, cap, rig, report):
    """Writes the body (on the common canvas) and each arm (on its own tight box); records where each arm's
    box lies on the canvas in out/parts.json. Removes part pictures left from an earlier cut when there are none."""
    record = kit.read_json(kit.PARTS_JSON, {})
    names = [os.path.join(rig, f"{lid}_{p}.webp") for p in kit.PARTS]
    if "body" not in order:
        report["stale"] += drop_stale(names)
        if record.pop(lid, None) is not None:
            kit.write_json(kit.PARTS_JSON, record)
        return None
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    kit.save(names[0], blobs[canvas.index("body")])
    boxes = {}
    for p, path in zip(("armfar", "armnear"), names[1:]):
        bx0, by0, bx1, by1 = kit.states().box(ms[p][y0:y1, x0:x1])
        size = (max(1, round((bx1 - bx0) * k)), max(1, round((by1 - by0) * k)))
        im = kit.shrink(full[p].crop((bx0, by0, bx1, by1)), size)
        blob, q = tighten(lambda q_: kit.encode(im, q_), cap)
        kit.save(path, blob)
        boxes["armFar" if p == "armfar" else "armNear"] = [round(v, 3) for v in (bx0 / w, by0 / h, bx1 / w, by1 / h)]
        report["written"].append(f"{p} {len(blob) / 1024:.1f} KB at q{q}")
    record[lid] = boxes
    kit.write_json(kit.PARTS_JSON, record)
    return boxes


def share(point, box):
    """A raw-pixel point as shares of the finished picture (for messages a reviewer can paste into fixes.json)."""
    x0, y0, x1, y1 = box
    return round((point[0] - x0) / (x1 - x0), 3), round((point[1] - y0) / (y1 - y0), 3)
