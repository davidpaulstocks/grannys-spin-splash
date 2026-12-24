"""Cuts a launcher's card for cut.py (docs/LAUNCHER_PIPELINE.md, step 7): the three-quarter painting on white
made into a cut-out with no white ground, fringe or enclosed paper (matting.py), cropped tight, as
  public/sprites/launchers/<id>/card.webp   400 px wide, at most 32 KB (440 px and 40 KB for classes 5 and 6)
  public/sprites/launchers/<id>/hero.webp   the same picture, longest side at most 1000 px, at most 130 KB,
                                            never grown past the raw's own size
Fixes for the card go in the "card" block of the launcher's fixes.json entry ("open", "keep", "area",
"loose", "shadow", "looked"), with points as shares of the finished card. The card's darkest line is turned
navy first (outline.py), unless that block says "outline": false. Not run on its own.
"""
import os

from PIL import Image

import kit
import matting
import outline

WIDTH = {5: 440, 6: 440}  # the card's width in px by scale class; 400 for classes 1 to 4
CAP_KB = {5: 40, 6: 40}  # the card's cap by scale class; 32 for classes 1 to 4
HERO_SIDE, HERO_KB = 1000, 130


def matte_card(rgb, fx):
    """The card's mask and its tight box (with the named points of fixes.json, a second pass)."""
    st = kit.states()
    solid, _, report = matting.cutout(rgb, "card", fx)
    box = st.box(solid)
    if any(fx.get(k) for k in matting.NAMED):
        x0, y0, x1, y1 = box
        solid, _, report = matting.cutout(rgb, "card", fx, None, lambda x, y: (x0 + x * (x1 - x0), y0 + y * (y1 - y0)))
        box = st.box(solid)
    return solid, box, report


def cut_card(lid, path, fx, scale, public=kit.PUBLIC):
    """Cuts card.webp and hero.webp from one raw card; returns a report for the caller to print."""
    rgb, _ = matting.working(path)
    inked = 0.0
    if fx.get("outline", True):
        rgb, inked = outline.navy(rgb)  # a dark plum or black line becomes the style's navy
    solid, box, report = matte_card(rgb, fx)
    full = Image.fromarray(matting.rgba(rgb, solid)).crop(box)
    w, h = full.size
    width, cap = WIDTH.get(scale, 400), CAP_KB.get(scale, 32)

    def card_at(k):
        cw = max(1, round(width * k))
        return [kit.shrink(full, (cw, max(1, round(h * cw / w))))]

    blobs, q, k = kit.fit_cap(cap, card_at)
    card = card_at(k)[0]
    side = min(HERO_SIDE, max(w, h))  # never grown past the raw

    def hero_size(kk):
        s = side * kk / max(w, h)
        return max(1, round(w * s)), max(1, round(h * s))

    hero_blobs, hq, hk = kit.fit_cap(HERO_KB, lambda kk: [kit.shrink(full, hero_size(kk))])
    folder = os.path.join(public, lid)
    kit.save(os.path.join(folder, "card.webp"), blobs[0])
    kit.save(os.path.join(folder, "hero.webp"), hero_blobs[0])
    report.update(
        {
            "inked": inked,
            "box": box,
            "card": f"{card.width}x{card.height} q{q} {len(blobs[0]) / 1024:.1f} KB",
            "hero": "{}x{} q{} {:.1f} KB".format(*hero_size(hk), hq, len(hero_blobs[0]) / 1024),
            "narrow": k < 1,
            "over": len(blobs[0]) > cap * 1024 or len(hero_blobs[0]) > HERO_KB * 1024,
            "upscaled": width > w,
            "second": [(x, y, px) for _, x, y, px in kit.states().second_opinion(lid, [card], fx)],
        }
    )
    return report
