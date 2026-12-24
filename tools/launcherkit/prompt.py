#!/usr/bin/env python3
"""Prints the exact prompt for one view of one launcher (docs/LAUNCHER_PIPELINE.md).

    python3 tools/launcherkit/prompt.py <id> card|rig|b|c|body|armfar|armnear|cardedit
    python3 tools/launcherkit/prompt.py ammo <id> <id> ... (up to six: one projectile sheet)
    python3 tools/launcherkit/prompt.py list            (every id with a spec, and its status)

The words come from tools/launcherkit/specs.json (the design) and the catalogue (engine and scale
class); the painter pastes the result and does not reword it.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CATALOG = os.path.join(ROOT, "src/scenes/carnival/launchers/catalog.data.ts")

STYLE = (
    "one thick, even, dark navy outline; big flat areas of bright candy colour with soft "
    "watercolour shading; chunky rounded toy-plastic shapes; one soft highlight on each surface"
)
SIZE = {
    1: "It is a small toy that fits in two hands.",
    2: "It is a toy held in two hands.",
    3: "It stands on the floor on its own stand, as big as an armchair.",
    4: "It stands on its own wheels, as big as a car.",
    5: "It is an enormous machine, as tall as a house.",
    6: "It is a colossal machine, as tall as a tower.",
}
GRANNY = {
    5: " One tiny old granny in a pink dress, with white curly hair and glasses, stands at its controls, about a tenth of its height, to show how big it is.",
    6: " One tiny old granny in a pink dress, with white curly hair and glasses, stands at its controls, about a twentieth of its height, to show how big it is.",
}
HANDS_NOTE = " Use the second attached picture only for the look of the hands and for the viewing angle, never for the toy."
HANDS = {
    1: "Two small cartoon hands come in from the bottom edge and hold it, painted in the same flat cartoon style with a thick outline, with pink floral cuffs and one gold bangle, exactly like the hands in the second attached picture; the hands are small, at most a third of the picture's height." + HANDS_NOTE,
    2: "Two small cartoon hands come in from the bottom edge and hold it, painted in the same flat cartoon style with a thick outline, with pink floral cuffs and one gold bangle, exactly like the hands in the second attached picture; the hands are small, at most a third of the picture's height." + HANDS_NOTE,
    3: "Two small cartoon hands with pink floral cuffs and one gold bangle, like the hands in the second attached picture, grip it at the very bottom of the picture; the hands take at most a quarter of the picture's height." + HANDS_NOTE,
    4: "It stands on its own wheels; two small cartoon hands with pink floral cuffs and one gold bangle, like the hands in the second attached picture, rest on its push handles at the bottom edge of the picture; the hands take at most a seventh of the picture's height." + HANDS_NOTE,
    5: "There are no hands and no people anywhere in the picture.",
    6: "There are no hands and no people anywhere in the picture.",
}
VIEW = (
    "Now it is seen from directly behind and a little above, upright in the middle of the picture, "
    "pointing straight up the picture, away from the viewer."
)
NEVER = "No text, no ground shadow, no sparkles, no motion lines, no thin lines."
OUTLINE = (
    "THE OUTLINE: one bold, even, DARK NAVY BLUE outline all round every part, the same navy everywhere, "
    "never brown and never a darker shade of the part's own colour."
)
# What the painters added by hand to nearly every prompt (2026-12-24): said once, for every launcher.
CHUNKY = (
    "Every spring, rod, rope, wire, string and handle is thick and chunky, with the same bold dark navy outline: "
    "nothing is drawn as a thin line or a thin wire."
)
NOT_WHITE = (
    "Anything white (an animal, a tummy, a dial, a pin, a cloud) is shaded soft pale blue-grey, so that no part "
    "of the toy is pure white."
)
FRIENDLY = (
    "Any animal or face on it is friendly and smiling, with big round eyes; nothing about it is scary: no sharp "
    "teeth, claws, spines or spikes (soft rounded bumps instead)."
)
STAND_GRIPS = (
    " Its two hand grips are short, fat, round knobs that stick straight out sideways, one to the left and one to "
    "the right, from the back corners of its base, like the side handles of a bicycle pump; nothing hangs down "
    "like a pistol grip."
)
FOREARMS = " The two forearms rise from the BOTTOM edge of the picture, never from its sides."
PUMP_GRIPS = (
    " Its two grips are short, fat, round knobs that stick straight out sideways from its body, like the side "
    "handles of a bicycle pump; nothing hangs down under it like a pistol grip."
)
EMPTY = (
    "The first picture shows it loaded, with its shot and whatever is pulled back to throw it; none of that is "
    "painted here. It is EMPTY and at rest: there is no rubber band, no string, no rope between its tips, no loop "
    "or knot of rubber left round its tips, no pouch, no balloon and no projectile anywhere in the picture."
)
# A machine whose own net or sling is the thing that throws (no band is drawn in code): the net stays, empty.
EMPTY_OWN_POUCH = (
    "The first picture shows it loaded and pulled back; here it is EMPTY and at rest: its own net or sling is "
    "painted, hanging slack as described, and there is no ball, no balloon and no projectile anywhere in the picture."
)
REST_HANDLE = (
    " At rest its pull handle (its knob, ring or bar) sits close in behind the body on a short piece of rod: the "
    "handle's lower edge is no lower than four fifths of the way down the picture, with clear white space below it."
)
ROOM_ABOVE = " Leave clear white space above it, about a fifth of the picture's height: it will throw its cup upward."
KEEP = (
    "Keep everything else exactly as it is: the same toy, {hands}the same colours, the same position "
    "and the same size on the same pure white background. Do not add any rubber band, string, rope, "
    "pouch, balloon or projectile. No motion lines."
)


def catalog():
    """id -> (order, name, engine, scale) from the catalogue's table."""
    text = open(CATALOG, encoding="utf-8").read()
    table = re.search(r"CATALOG_TABLE = `(.*?)`", text, re.S).group(1)
    rows = {}
    for n, line in enumerate([l for l in table.split("\n") if l.strip()], 1):
        cols = [c.strip() for c in line.split("|")]
        engine, scale = cols[2].split()
        rows[cols[0]] = (n, cols[1], engine, int(scale))
    return rows


def specs():
    data = json.load(open(os.path.join(HERE, "specs.json"), encoding="utf-8"))
    return {row["id"]: row for row in data["launchers"]}


def card(s, scale, engine=""):
    people = "no people" if scale < 5 else "no other people"
    grips = PUMP_GRIPS if engine == "pump" and scale <= 2 else ""
    if scale in (3, 4) and "hand grip" in s["object"]:
        grips = STAND_GRIPS
    kid = (
        " It keeps every feature of the child's own drawing in the third attached picture: "
        f"{s['kid']}. But it is now a pull-back launcher: the drawing's trigger and pistol grip are gone."
        if s.get("kid")
        else ""
    )
    return (
        "One toy water-balloon launcher for a children's game, alone in the middle of a pure white "
        "background, the whole object in frame with a clear white margin all round. Painted exactly in "
        f"the style of the attached sheet of toy water blasters: {STYLE}. {SIZE[scale]} "
        f"THE TOY: {s['object']}{kid} HOW IT WORKS: {s['works']} It is shown loaded and ready: {s['loaded']} "
        "(Paint that shot exactly as described: it is not a plain knotted water balloon unless the words say so.)"
        f"{GRANNY.get(scale, '')} It is seen in a three-quarter view from the front and a little above, "
        "aimed up and to the left, with the end that is pulled at the lower right. It must read at once "
        "as a pull-back-and-release launcher and never as a toy gun: no trigger, no pistol grip, no gun "
        f"stock.{grips} {CHUNKY} {NOT_WHITE} {FRIENDLY} {OUTLINE} No hands, {people}. {NEVER}"
    )


def rig(s, scale, engine=""):
    more = f" {s['hands']}" if s.get("hands") else ""
    if scale in (3, 4):
        more += FOREARMS
    if engine in ("pump", "spring", "cannon") and scale <= 4:
        more += REST_HANDLE
    if engine == "spring":
        more += ROOM_ABOVE
    empty = EMPTY_OWN_POUCH if s.get("noBand") else EMPTY
    return (
        "The first attached picture shows a toy launcher. Paint THE SAME toy again: exactly the same "
        "object, with the same parts in the same places, the same colours, the same proportions and the "
        f"same painting style ({STYLE}). {s.get('view', VIEW)} {s['behind']} {empty} {HANDS[scale]}{more} "
        f"{CHUNKY} {NOT_WHITE} {OUTLINE} Pure white background, the whole object in frame with a clear white margin "
        f"all round. {NEVER}"
    )


def edit(change, scale):
    hands = "the same hands in the same place, " if scale <= 4 else ""
    return f"Edit this picture. Change only one thing: {change} " + KEEP.format(hands=hands)


def frame_note(s, scale, frame):
    """What the painters had to add to nearly every frame edit (their notes of 23 and 24 December)."""
    note = " It has moved a long way: the change is plain at a glance."
    if s.get("arm") and frame == "c":
        # A trebuchet's arm leaned out sideways until this was said (the Castle Crasher).
        note += (
            " The arm stays in line with the throw, in the middle of the machine: it does not lean to the left or "
            "to the right."
        )
    if frame == "b" and scale <= 4:
        note += " Whatever is pulled back stays inside the picture, above its bottom edge."
    return note


def part(s, which, scale):
    arm = s.get("arm")
    if not arm:
        sys.exit(f"{s['id']} has no `arm` in its spec: it is not cut in parts")
    hands = "the same hands in the same place, " if scale <= 4 else ""
    if which == "body":
        return (
            f"Edit this picture. Change only one thing: take away the {arm} completely, and paint in the "
            "parts of the machine that were hidden behind it. " + KEEP.format(hands=hands)
        )
    return (
        f"Edit this picture. Keep only the {arm}, exactly where it is, exactly the same size and exactly "
        "as it is painted; erase everything else in the picture to pure white. Do not move, turn or "
        "redraw it. No motion lines."
    )


def ammo(ids, all_specs):
    lines = [f"({n}) {all_specs[i]['ammo']}" for n, i in enumerate(ids, 1)]
    rows = ("Top row, left to right: " if len(lines) > 3 else "Left to right: ") + "; ".join(lines[:3]) + "."
    if len(lines) > 3:
        rows += " Bottom row, left to right: " + "; ".join(lines[3:]) + "."
    grid = "in one row" if len(ids) <= 3 else "in a 3 by 2 grid"
    return (
        f"{len(ids)} small toy water-bomb projectiles for a children's game, {grid} on pure "
        "white, each flying to the right, seen from the side, none touching, each with a clear white "
        "margin. The same painting style as the attached sheets: one thick, even, dark navy outline; "
        "flat bright colour; one soft highlight. The outline is dark navy blue on every one, never brown. Each is shaded so that none is pure white. No faces, "
        f"no text, no motion lines, no splashes, no hands. {rows}"
    )


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__)
    all_specs, cat = specs(), catalog()
    if argv[1] == "list":
        passed = json.load(open(os.path.join(HERE, "passed.json"), encoding="utf-8"))["passed"]
        for i, s in sorted(all_specs.items(), key=lambda kv: cat[kv[0]][0]):
            order, name, engine, scale = cat[i]
            state = "passed" if i in passed else s.get("status", "paint")
            print(f"{order:2d} {i:26s} {engine:9s} S{scale} {state}")
        return
    if argv[1] == "ammo":
        print(ammo(argv[2:], all_specs))
        return
    if len(argv) < 3 or argv[1] not in all_specs:
        sys.exit(__doc__)
    s = all_specs[argv[1]]
    _, _, engine, scale = cat[argv[1]]
    view = argv[2]
    if view == "card":
        print(card(s, scale, engine))
    elif view == "rig":
        print(rig(s, scale, engine))
    elif view == "b":
        print(edit(s["drawn"] + frame_note(s, scale, "b"), scale))
    elif view == "c":
        print(edit(s["released"] + frame_note(s, scale, "c"), scale))
    elif view in ("body", "armfar", "armnear"):
        print(part(s, view, scale))
    elif view == "cardedit":
        print(s["cardEdit"])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
