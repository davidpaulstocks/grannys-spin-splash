"""Shared basics of the launcher kit (docs/LAUNCHER_PIPELINE.md, steps 7 and 8): where things live, the
catalogue, a launcher's raw pictures and manifest, the fixes file, the old cutters loaded as modules, and the
WebP encoder that keeps a picture under its cap. Not run on its own: cut.py and identity-sheet.py import it.
"""
import functools
import importlib.util
import io
import json
import os
import site
import sys

# The raws are downloads, so the tools may be run as `python3 -I`; numpy then has to be found by hand.
# Every tool of the kit imports this module before numpy, scipy or PIL.
if site.getusersitepackages() not in sys.path:
    site.addsitedir(site.getusersitepackages())

from PIL import Image  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
INBOX = os.path.join(ROOT, "_art_inbox/launchers2/v2")
PUBLIC = os.path.join(ROOT, "public/sprites/launchers")
OUT = os.path.join(HERE, "out")
ART_JSON = os.path.join(OUT, "art.json")  # everything measured about every launcher cut (record.py)
PARTS_JSON = os.path.join(OUT, "parts.json")  # where each arm picture lies on its rig canvas (rigcut.py)
FIXES = os.path.join(HERE, "fixes.json")
PASSED = os.path.join(HERE, "passed.json")
DATA_TS = os.path.join(ROOT, "src/scenes/carnival/launchers/art/newArt.data.ts")
BAND_ENGINES = ("sling", "wrist", "crossbow", "ballista")
FRAMES = "abc"
PARTS = ("body", "armfar", "armnear")
# The file a launcher's picture is read from when its manifest does not name one.
DEFAULT_FILES = {
    "card": "card.jpeg",
    "a": "rig-a.jpeg",
    "b": "rig-b.jpeg",
    "c": "rig-c.jpeg",
    "body": "rig-body.jpeg",
    "armfar": "rig-armfar.jpeg",
    "armnear": "rig-armnear.jpeg",
}
# The frame each part was edited from (it is registered onto that frame): manifest "parts": {"armnear":
# {"file": "...", "from": "c"}} overrides it.
PART_FROM = {"body": "a", "armfar": "a", "armnear": "b"}
QUALITIES = (90, 86, 82, 78, 74, 70, 66, 62, 58, 54, 50, 46, 42, 38)  # tried in turn before the size drops
SHRINK = 0.94  # when the lowest quality is still over the cap, the picture is made this much smaller
MIN_SCALE = 0.5  # and never below this share of the wanted size
ALPHA_QUALITY = 60  # libwebp's alpha level count: 60 keeps about fourteen levels on the soft edge


@functools.lru_cache(maxsize=None)
def tool(name):
    """One of the old cutters in tools/ (a script with a hyphen in its name) loaded as a module."""
    path = os.path.join(ROOT, "tools", name + ".py")
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def states():
    """tools/cut-launcher-states.py: the matte, the un-mixing of edges, registration, ties."""
    return tool("cut-launcher-states")


@functools.lru_cache(maxsize=None)
def catalog():
    """id -> (order, name, engine, scale), read from the catalogue's table by prompt.py."""
    if HERE not in sys.path:
        sys.path.insert(0, HERE)
    import prompt

    return prompt.catalog()


def row(lid):
    """(order, name, engine, scale) of one launcher; exits with a message for an id not in the catalogue."""
    r = catalog().get(lid)
    if r is None:
        sys.exit(f"{lid}: not in src/scenes/carnival/launchers/catalog.data.ts")
    return r


def is_band(lid):
    """True when the game ties a band to this launcher: its engine is a sling, wrist, crossbow or ballista, and its
    spec does not say `noBand` (a machine whose own painted part is the tether, such as the Goal Getter's net)."""
    if row(lid)[2] not in BAND_ENGINES:
        return False
    specs = read_json(os.path.join(HERE, "specs.json"), {"launchers": []})["launchers"]
    return not any(s["id"] == lid and s.get("noBand") for s in specs)


def read_json(path, default):
    """A JSON file, or `default` when it is not there."""
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(path, data):
    """Writes JSON with sorted keys and stable formatting, so a rerun changes nothing that did not change."""
    save(path, (json.dumps(data, indent=2, sort_keys=True) + "\n").encode("utf-8"))


def fixes(lid):
    """The fixes entry of one launcher (see the "about" line of fixes.json); {} when it has none."""
    return read_json(FIXES, {}).get(lid, {})


def passed():
    """The ids that have passed the identity gate (passed.json): only these are shipped to the game."""
    return read_json(PASSED, {"passed": {}}).get("passed", {})


def sources(lid, inbox=INBOX):
    """The raw pictures of a launcher that are on disk, {"card": path, "a": path, ...}, its manifest, and
    the frame each part was edited from. A key the manifest leaves out falls back to DEFAULT_FILES."""
    folder = os.path.join(inbox, lid)
    man = read_json(os.path.join(folder, "manifest.json"), {})
    names, origin = dict(DEFAULT_FILES), dict(PART_FROM)
    if isinstance(man.get("card"), str):
        names["card"] = man["card"]
    for k, v in (man.get("rig") or {}).items():
        if k in FRAMES and isinstance(v, str):
            names[k] = v
    for k, v in (man.get("parts") or {}).items():
        if k in PARTS and isinstance(v, str):
            names[k] = v
        elif k in PARTS and isinstance(v, dict):
            names[k] = v.get("file", names[k])
            origin[k] = v.get("from", origin[k])
    found = {k: os.path.join(folder, n) for k, n in names.items() if os.path.isfile(os.path.join(folder, n))}
    return found, man, origin


def inbox_ids(inbox=INBOX):
    """Every launcher folder in the inbox (not the shared _ammo and _anchors folders)."""
    if not os.path.isdir(inbox):
        return []
    return sorted(d for d in os.listdir(inbox) if not d.startswith(("_", ".")) and os.path.isdir(os.path.join(inbox, d)))


def shrink(im, size):
    """A cut picture at `size`, with the light halo along its edges shaved (tools/clean-launcher-whites.py's
    `clean_rgba`, its gap rule off: the gaps were decided on the raw)."""
    return states()._clean.clean_rgba(im.resize(size, Image.LANCZOS), no_gaps=True)[0]


def encode(im, quality):
    """WebP bytes of an RGBA picture, as the states cutter writes them (method 4: method 6 takes a hundred
    times as long for a few per cent), but with the alpha's soft edge kept to about fourteen levels: solid
    and clear stay exact, an edge moves by at most 11 in 255, and a card is about a third smaller."""
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=4, alpha_quality=ALPHA_QUALITY)
    return buf.getvalue()


def fit_cap(cap_kb, resize):
    """Encodes the pictures `resize(k)` returns (at scale k, 1 being the wanted size; they share one size) at
    the best quality that keeps every one under `cap_kb`; only when the lowest quality is still over is the
    size given up, a step at a time, down to half. Returns (blobs, quality, k); the caller reports a blob
    still over the cap."""
    k = 1.0
    while True:
        ims = resize(k)
        for q in QUALITIES:
            blobs = [encode(im, q) for im in ims]
            if max(len(b) for b in blobs) <= cap_kb * 1024:
                return blobs, q, k
        if k * SHRINK < MIN_SCALE:
            return blobs, q, k
        k *= SHRINK


def save(path, blob):
    """Writes bytes to a new file that then replaces `path` (making its folder): a reader never sees half a
    file, and a second hard link to the old file (this machine makes some) is left as it was."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".part"
    with open(tmp, "wb") as f:
        f.write(blob)
    os.replace(tmp, path)


def rel(path):
    """A path as the repo root sees it (for messages)."""
    return os.path.relpath(path, ROOT)
