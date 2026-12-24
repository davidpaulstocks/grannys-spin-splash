#!/usr/bin/env python3
"""Cuts launcher paintings into the game's pictures (docs/LAUNCHER_PIPELINE.md, step 7).

    python3 tools/launcherkit/cut.py <id> [<id> ...] [--only card|rig|ammo|parts]
    python3 tools/launcherkit/cut.py --all [--only ...]
    python3 tools/launcherkit/cut.py --write-data

Reads each launcher's raws from _art_inbox/launchers2/v2/<id>/ (card.jpeg; rig-a, rig-b, rig-c.jpeg;
rig-body, rig-armfar, rig-armnear.jpeg for a giant; or the files its manifest.json names) and the projectile
sheets from _art_inbox/launchers2/v2/_ammo/ (sheet-NN.jpeg, ids in sheets.json), and writes:
  public/sprites/launchers/<id>/card.webp, hero.webp          cardcut.py
  public/sprites/launchers/rig/<id>_a|b|c.webp (and parts)     rigcut.py
  public/sprites/launchers/ammo/<id>.webp                      tools/cut-launcher-ammo.py's code
Then, and on its own with --write-data, it rewrites tools/launcherkit/out/art.json from what is on disk and
src/scenes/carnival/launchers/art/newArt.data.ts for the launchers in passed.json (record.py).
--only takes card, rig, ammo or parts (several with commas; rig also re-cuts a giant's parts, which share
its canvas). --all cuts every launcher folder in the inbox. --inbox DIR reads another inbox.
fixes.json names what the rules get wrong (its "about" line says how). Nothing in _art_inbox is changed.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import kit  # noqa: E402  (first: it finds numpy and PIL when the tool is run as `python3 -I`)
import cardcut  # noqa: E402
import outline  # noqa: E402
import record  # noqa: E402
import rigcut  # noqa: E402

KINDS = ("card", "rig", "ammo", "parts")


def say_card(rep):
    """Prints what the card cut did."""
    print(f"  card {rep['card']}, hero {rep['hero']}")
    if rep.get("inked", 0) > 0.005:
        print(f"    the card's dark line was turned navy ({rep['inked'] * 100:.1f}% of its pixels; \"card\": {{\"outline\": false}} leaves it)")
    print_marks("card", rep, rep["box"])
    for x, y, px in rep["second"]:
        print(f'    look at the card: {px} px at {x}, {y} may be paper ("card": {{"open": [[{x}, {y}]]}}) or paint ("keep")')
    for key, text in (("narrow", "made narrower to fit its cap"), ("over", "STILL OVER ITS CAP"), ("upscaled", "grown: the raw is small")):
        if rep[key]:
            print(f"    ! card {text}")


def print_marks(pic, rep, box):
    """Prints the shadow and loose marks a cut removed, as shares a reviewer can paste into fixes.json."""
    if rep["shadow"]:
        print(f'    {pic}: a ground shadow of {rep["shadow"]} px removed (fixes "shadow": false keeps it)')
    for x, y, px in rep["loose"]:
        sx, sy = rigcut.share((x, y), box)
        tag = "" if pic == "card" else f', "{pic}"'
        print(f"    {pic}: a loose mark of {px} px at {sx}, {sy} removed (fixes \"loose\": [[{sx}, {sy}{tag}]] keeps it)")


def say_rig(rep):
    """Prints what the rig cut did."""
    w, h = rep["size"]
    print(f"  rig {w}x{h} q{rep['quality']}: {', '.join(rep['written']) or 'nothing written'}")
    for name, reg in rep["regs"].items():
        if name == "warn":
            print(f"    ! {reg}")
            continue
        (s, dx, dy), overlap, note = reg
        print(f"    {name} on a: scale {s:.4f}, shift {dx:+d}, {dy:+d} px, ink match {overlap}" + (f"  ! {note}" if note else ""))
    for pic, r in rep["reports"].items():
        print_marks(pic, r, rep["box"])
    for s, x, y, px in rep.get("second", []):
        print(f'    look at frame {s}: {px} px at {x}, {y} may be paper ("open": [[{x}, {y}, "{s}"]]) or paint ("keep")')
    for path in rep["stale"]:
        print(f"    removed {path} (left by an earlier cut)")
    for key, text in (("upscaled", "grown: the raws are small"), ("shrunk", "made smaller to fit its cap"), ("over", "STILL OVER ITS CAP")):
        if rep[key]:
            print(f"    ! rig {text}")


def cut_ammo(ids, inbox):
    """Cuts the projectile sheets holding `ids` (every sheet when `ids` is None) with the ammo cutter's code;
    a cell whose id was not asked for is skipped. Options per id come from fixes.json's "ammo" block."""
    ammo = kit.tool("cut-launcher-ammo")
    ammo.OUT = os.path.join(kit.PUBLIC, "ammo")
    ammo.INK = outline.navy
    os.makedirs(ammo.OUT, exist_ok=True)
    sheets = kit.read_json(os.path.join(inbox, "_ammo", "sheets.json"), {})
    done = set()
    for n in sorted(sheets, key=int):
        rows = [dict(kit.fixes(i).get("ammo", {}), id=i if ids is None or i in ids else "_") for i in sheets[n]]
        if all(r["id"] == "_" for r in rows):
            continue
        path = os.path.join(inbox, "_ammo", f"sheet-{int(n):02d}.jpeg")
        if not os.path.exists(path):
            print(f"  ! ammo sheet {n} is listed but {kit.rel(path)} is not there")
            continue
        print(f"ammo sheet {n}")
        for name, size, q, kb in ammo.cut_sheet(path, rows):
            print(f"  {name}: {size[0]}x{size[1]} q{q} {kb} KB")
            done.add(name)
    for i in sorted(set(ids or []) - done):
        print(f"  ! {i}: no projectile sheet holds it")


def cut_one(lid, kinds, inbox):
    """Cuts one launcher's card and rig (as `kinds` asks) from what its folder holds."""
    if not kinds & {"card", "rig", "parts"}:
        return
    order, name, engine, scale = kit.row(lid)
    src, man, origin = kit.sources(lid, inbox)
    print(f"{lid} ({name}, {engine}, class {scale})")
    if man.get("notes"):
        print(f"  notes: {man['notes']}")
    fx = kit.fixes(lid)
    if "card" in kinds:
        if "card" in src:
            say_card(cardcut.cut_card(lid, src["card"], fx.get("card", {}), scale))
        else:
            print("  no card in the inbox")
    if "rig" in kinds or "parts" in kinds:
        if "a" in src:
            say_rig(rigcut.cut_rig(lid, src, origin, fx, scale, "rig" in kinds, True))
        else:
            print("  no rig-a in the inbox")


def write_data():
    """Rewrites art.json and newArt.data.ts; returns False when something is wrong."""
    art = record.write_art()
    ok, left = record.write_data(art)
    problems = record.check_data()
    print(f"{kit.rel(kit.ART_JSON)}: {len(art)} launchers; {kit.rel(kit.DATA_TS)}: {len(ok)} passed ({', '.join(ok) or 'none yet'})")
    for item in left:
        print(f"  ! passed but left out of the game: {item}")
    for p in problems:
        print(f"  ! {p}")
    return not left and not problems


def main():
    ap = argparse.ArgumentParser(description="Cuts launcher paintings into the game's pictures.")
    ap.add_argument("ids", nargs="*", help="launcher ids")
    ap.add_argument("--all", action="store_true", help="every launcher folder in the inbox")
    ap.add_argument("--only", default=",".join(KINDS), help="card, rig, ammo or parts (comma-separated)")
    ap.add_argument("--write-data", action="store_true", help="only rewrite art.json and the data file")
    ap.add_argument("--inbox", default=kit.INBOX, help="the folder of raws (default: _art_inbox/launchers2/v2)")
    args = ap.parse_args()
    kinds = set(filter(None, args.only.split(",")))
    if kinds - set(KINDS):
        sys.exit(f"--only takes {', '.join(KINDS)}")
    ids = []
    if not args.write_data:
        if not args.ids and not args.all:
            sys.exit(__doc__)
        ids = kit.inbox_ids(args.inbox) if args.all else args.ids
        for lid in ids:
            if lid in kit.catalog():
                cut_one(lid, kinds, args.inbox)
            else:
                print(f"{lid}: not in src/scenes/carnival/launchers/catalog.data.ts, skipped")
        if "ammo" in kinds:
            cut_ammo(None if args.all else set(ids), args.inbox)
    good = write_data()
    art = kit.read_json(kit.ART_JSON, {})
    for lid in ids:
        rec = art.get(lid, {})
        if "seat" in rec:
            print(f"  {lid}: top {rec['top']}, seat {rec['seat']}, ties {rec['ties']}")
    if not good:
        sys.exit(1)


if __name__ == "__main__":
    main()
