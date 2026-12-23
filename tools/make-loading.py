#!/usr/bin/env python3
"""Makes the loading screen's pictures (index.html shows them before any script has loaded).

    npm run loading [-- --only backdrops,granny,wordmark]

backdrops: public/loading/loading_wide.webp (1680x720, 21:9, covered on any screen) and loading_tall.webp
  (900x1600), from the 2K pictures in _art_inbox/loading/ (loading-wide.jpg, loading-tall.jpg; not in git),
  each scaled to its size with the WebP quality lowered until the file is at most MAX_KB. (The default.)
granny: public/loading/granny.webp, the Granny riding the bar: the classic Granny's portrait at 400 px tall
  (the bar shows her at most 130 CSS px tall, 390 px on a 3x phone), so the first download does not carry
  her 767 px portrait, which only the menus show.
wordmark: public/sprites/ui/wordmark.webp re-encoded at WebP quality 80 with the alpha at 80 (checked side by
  side at the loading screen's sizes on 2026-12-23: no visible change; 112 KB to 74 KB). Skipped once the file
  is under WORDMARK_KB, so a second run never re-encodes it again.
"""

import argparse
import io
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_KB = 240
JOBS = (("loading-wide.jpg", "loading_wide.webp", (1680, 720)), ("loading-tall.jpg", "loading_tall.webp", (900, 1600)))
GRANNY = ("public/sprites/grannies/classic/front.webp", "public/loading/granny.webp", 400, 85, 80)
WORDMARK, WORDMARK_KB, WORDMARK_Q, WORDMARK_ALPHA = "public/sprites/ui/wordmark.webp", 90, 80, 80


def write(path, blob):
    """Writes bytes to a new file that then replaces `path`: a second hard link to the old file (this machine
    makes some) is left as it was, instead of being overwritten through."""
    tmp = path + ".part"
    with open(tmp, "wb") as f:
        f.write(blob)
    os.replace(tmp, path)


def webp(im, **options):
    buf = io.BytesIO()
    im.save(buf, "WEBP", method=6, **options)
    return buf.getvalue()


def backdrops():
    out_dir = os.path.join(ROOT, "public", "loading")
    os.makedirs(out_dir, exist_ok=True)
    for src, dst, size in JOBS:
        im = Image.open(os.path.join(ROOT, "_art_inbox", "loading", src)).convert("RGB").resize(size, Image.LANCZOS)
        path = os.path.join(out_dir, dst)
        for quality in range(88, 20, -3):
            blob = webp(im, quality=quality)
            if len(blob) <= MAX_KB * 1024:
                break
        write(path, blob)
        print(f"{dst}: {size[0]}x{size[1]}, quality {quality}, {len(blob) / 1024:.0f} KB")


def granny():
    src, dst, height, quality, alpha = GRANNY
    im = Image.open(os.path.join(ROOT, src)).convert("RGBA")
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    blob = webp(im, quality=quality, alpha_quality=alpha)
    write(os.path.join(ROOT, dst), blob)
    print(f"{dst}: {im.width}x{im.height}, quality {quality}, {len(blob) / 1024:.1f} KB")


def wordmark():
    path = os.path.join(ROOT, WORDMARK)
    if os.path.getsize(path) <= WORDMARK_KB * 1024:
        print(f"{WORDMARK}: already {os.path.getsize(path) / 1024:.1f} KB, left as it is")
        return
    im = Image.open(path).convert("RGBA")
    blob = webp(im, quality=WORDMARK_Q, alpha_quality=WORDMARK_ALPHA)
    write(path, blob)
    print(f"{WORDMARK}: {im.width}x{im.height}, quality {WORDMARK_Q}, {len(blob) / 1024:.1f} KB")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--only", default="backdrops", help="comma-separated: backdrops, granny, wordmark")
    steps = {"backdrops": backdrops, "granny": granny, "wordmark": wordmark}
    for name in ap.parse_args().only.split(","):
        steps[name.strip()]()


if __name__ == "__main__":
    main()
