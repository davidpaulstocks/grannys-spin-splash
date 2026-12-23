"""The measurements the game needs, read from a launcher's cut rig frames (their alpha), for record.py.
Every value is a share (0 to 1) of the common rig canvas; fixes.json overrides any of them.
  top    room above the rest frame's own top
  ties   where a band is tied in frames a, b and c, [leftX, leftY, rightX, rightY]: the two prong or limb
         tips (tools/cut-launcher-states.py's `find_forks`); only for a band engine (sling, wrist, crossbow,
         ballista), None for the others
  seat   where the shot sits at rest, [x, y]: for a band engine the midpoint of frame a's ties lowered by a
         fifth of their distance; for the others the top middle of the cup, nozzle or muzzle, the topmost
         solid part near the centre line (the states cutter's `top_tie`)
  seats  the same, read in each of frames a, b and c (a launcher with no band carries its shot in the cup,
         which moves between the frames; the game blends between them as it does the ties)
  granny where a giant's tiny Granny stands at the controls, [x, y]: never measured, only named in fixes.json
Not run on its own.
"""
import numpy as np

import kit

SOLID = 128  # alpha above this is the picture
CENTRE = 0.3  # a cup, nozzle or muzzle is looked for within this share of the width either side of the middle
LOWER = 0.2  # a band's shot sits this share of the ties' distance below their midpoint


def clamp(v):
    """A share kept between 0 and 1, rounded for the record."""
    return round(min(1.0, max(0.0, float(v))), 3)


def rows_of(alpha):
    """The first and one past the last row that holds solid picture."""
    ys = np.nonzero((alpha > SOLID).any(axis=1))[0]
    return int(ys[0]), int(ys[-1]) + 1


def top_of(alpha_a):
    """The room above the rest frame's own top, as a share of the canvas's height."""
    return clamp(rows_of(alpha_a)[0] / alpha_a.shape[0])


def ties_of(alphas, fx):
    """The band's ties in each frame given (a first). A tip that jumps across the picture from frame a's is a
    misreading, and frame a's is used. fixes.json "ties": one list for every frame, or {"b": [...], ...} for the frames named (the rest are measured)."""
    st = kit.states()
    named = fx.get("ties")
    frames = kit.FRAMES[: len(alphas)]
    if isinstance(named, list):
        found = [list(named) for _ in frames]
    else:
        top, bottom = rows_of(alphas[0])
        found = [st.find_forks(al, top, bottom - top) for al in alphas]
        for f in found[1:]:
            for i in (0, 2):
                if abs(f[i] - found[0][i]) > st.TIP_JUMP:
                    f[i], f[i + 1] = found[0][i], found[0][i + 1]
        if isinstance(named, dict):  # a frame named in fixes.json wins; the others stay as measured
            found = [list(named.get(f, m)) for f, m in zip(frames, found)]
    return [[clamp(v) for v in f] for f in found]


def seat_in(alpha, tie):
    """Where the shot sits in one frame (see the module's docstring): from that frame's ties for a band engine
    (`tie`), else the top middle of the cup, nozzle or muzzle."""
    h, w = alpha.shape
    if tie is not None:
        lx, ly, rx, ry = tie
        d = np.hypot((rx - lx) * w, (ry - ly) * h)
        return [clamp((lx + rx) / 2), clamp((ly + ry) / 2 + LOWER * d / h)]
    middle = alpha.copy()
    middle[:, : int(w * (0.5 - CENTRE))] = 0
    middle[:, int(np.ceil(w * (0.5 + CENTRE))) :] = 0
    left, y, right, _ = kit.states().top_tie(middle)
    return [clamp((left + right) / 2), clamp(y)]


def seats_of(alphas, ties, fx):
    """Where the shot sits in each frame given (a first). fixes.json "seat": [x, y] for every frame, or
    {"a": [x, y], "b": ..., "c": ...} (a frame it leaves out takes frame a's)."""
    named = fx.get("seat")
    frames = kit.FRAMES[: len(alphas)]
    if isinstance(named, list) and named:
        return [[clamp(v) for v in named] for _ in frames]
    if isinstance(named, dict) and named.get("a"):
        return [[clamp(v) for v in named.get(f, named["a"])] for f in frames]
    return [seat_in(al, ties[i] if ties else None) for i, al in enumerate(alphas)]


def seat_of(alpha_a, ties_a, fx):
    """Where the shot sits at rest: frame a's seat (see `seats_of`)."""
    return seats_of([alpha_a], [ties_a] if ties_a is not None else None, fx)[0]


def granny_of(fx):
    """Where a giant's tiny Granny stands, from fixes.json "granny": [x, y]; None when not named."""
    g = fx.get("granny")
    return [clamp(v) for v in g] if isinstance(g, list) and len(g) == 2 else None
