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
  cup    a launcher with no band: how wide its cup, nozzle or muzzle is in frame a, as a share of the
         width: the widest solid run through the seat's column within CUP_DEPTH of the height below it;
         fixes.json "cup" wins
  tips   a two-part rig's arm tip in frames a, b and c, [x, y] each: of the arm's solid pixels (the far arm
         picture at its box, the near arm picture at its box, frame c less the body), the farthest from the
         pivot on the side that faces that frame's seat; the game turns the arm pictures by the angles to them
  swing  which way the arm turns from rest to drawn about the pivot, 1 (clockwise on screen) or -1: the
         shorter way, but when the two tips are within SWING_HALF_TURN of a half turn apart (the arm comes
         straight at the viewer) the way that makes frame c's tip an overshoot past rest; fixes.json "swing"
         1 or -1 forces it (and the turn)
  mode   how the game shows the swing: "tilt" when the far and near tips lie within TILT_WITHIN degrees of
         one straight line through the pivot (the arm swings toward the viewer, as a trebuchet seen from
         behind: it is foreshortened, not turned), else "turn"; fixes.json "swing" "tilt" or "turn" forces it
Not run on its own.
"""
import numpy as np

import kit

SOLID = 128  # alpha above this is the picture
CENTRE = 0.3  # a cup, nozzle or muzzle is looked for within this share of the width either side of the middle
LOWER = 0.2  # a band's shot sits this share of the ties' distance below their midpoint
CUP_DEPTH = 0.06  # the cup's width is read this share of the height below its seat
SWING_HALF_TURN = 25  # degrees: tips this near to opposite each other leave the turn's way to frame c
TILT_WITHIN = 35  # degrees: tips this near to one straight line through the pivot swing toward the viewer
BODY_GROW = 3  # px: the body is grown this much before it is taken out of frame c, so its edge is not read as arm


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


def placed(arm_alpha, box, shape):
    """An arm picture's alpha laid on the common canvas of `shape` at its box ([x0, y0, x1, y1] shares)."""
    h, w = shape
    out = np.zeros(shape, dtype=arm_alpha.dtype)
    x0, y0 = int(round(box[0] * w)), int(round(box[1] * h))
    ah, aw = arm_alpha.shape
    ah, aw = min(ah, h - y0), min(aw, w - x0)
    out[y0 : y0 + ah, x0 : x0 + aw] = arm_alpha[:ah, :aw]
    return out


def arm_tip(arm_alpha, pivot, seat):
    """The arm's tip (see the module's docstring): the solid pixel farthest from `pivot` on `seat`'s side."""
    h, w = arm_alpha.shape
    ys, xs = np.nonzero(arm_alpha > SOLID)
    px, py = pivot[0] * w, pivot[1] * h
    sx, sy = seat[0] * w - px, seat[1] * h - py
    dx, dy = xs - px, ys - py
    d2 = np.where(dx * sx + dy * sy > 0, dx * dx + dy * dy, -1.0)
    if len(d2) == 0 or d2.max() < 0:
        return [clamp(seat[0]), clamp(seat[1])]
    i = int(np.argmax(d2))
    return [clamp(xs[i] / w), clamp(ys[i] / h)]


def arm_in(frame_alpha, body_alpha):
    """Frame c's arm: what of the frame is solid where the body (grown a little) is not."""
    from scipy import ndimage

    body = ndimage.binary_dilation(body_alpha > SOLID, iterations=BODY_GROW)
    return np.where(body, 0, frame_alpha)


def angle_of(pivot, tip, shape):
    """The angle (degrees, clockwise on screen) from `pivot` to `tip` on a canvas of `shape`."""
    h, w = shape
    return float(np.degrees(np.arctan2((tip[1] - pivot[1]) * h, (tip[0] - pivot[0]) * w)))


def mode_of(pivot, tips, shape, fx):
    """How the swing is shown, "tilt" or "turn" (see the module's docstring); fixes.json "swing" wins."""
    named = fx.get("swing")
    if named in ("tilt", "turn"):
        return named
    if named in (1, -1):
        return "turn"
    far, near = (angle_of(pivot, t, shape) for t in tips[:2])
    apart = abs((near - far + 180) % 360 - 180)  # 0 to 180: 180 is one straight line through the pivot
    return "tilt" if apart >= 180 - TILT_WITHIN else "turn"


def swing_of(pivot, tips, shape, fx):
    """The way the arm turns from rest to drawn (see the module's docstring); fixes.json "swing" wins."""
    named = fx.get("swing")
    if named in (1, -1):
        return named
    far, near, c = (angle_of(pivot, t, shape) for t in tips)
    turn = (near - far + 180) % 360 - 180  # the shorter way, -180 to 180
    if abs(abs(turn) - 180) > SWING_HALF_TURN:
        return 1 if turn > 0 else -1
    over = (c - far + 180) % 360 - 180  # frame c past rest: the return travels this way, the pull the other
    return -1 if over > 0 else 1


def cup_of(alpha_a, seat, fx):
    """A bandless launcher's cup width in frame a (see the module's docstring); fixes.json "cup" wins."""
    if fx.get("cup") is not None:
        return clamp(fx["cup"])
    h, w = alpha_a.shape
    x = int(round(seat[0] * (w - 1)))
    y0 = int(round(seat[1] * (h - 1)))
    widest = 0
    for y in range(y0, min(h, y0 + int(round(CUP_DEPTH * h)) + 1)):
        row = alpha_a[y] > SOLID
        if not row[x]:
            continue
        left = x
        while left > 0 and row[left - 1]:
            left -= 1
        right = x
        while right < w - 1 and row[right + 1]:
            right += 1
        widest = max(widest, right - left + 1)
    return clamp(widest / w)

