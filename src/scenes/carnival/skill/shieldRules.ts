/**
 * The boss's held shield and the ricochet off it (pure, unit-tested). Owner, 2026-12-24: "put the
 * shield kind of like in between the boss and the shooter so that your shot just like bounces off the
 * shield and flies off stage". While his guard is closed he holds a big plate in front of himself,
 * a little below his weak point (it covers the weak point and his chest, sized from the weak point
 * and his size, never reaching the blaster's band). A quick lob that meets the plate bounces off: its
 * way is mirrored about the plate's face at the point it struck (the face is domed, so it glances off
 * to the side it hit, and a ricochet always rises), then it flies a gentle arc off the side or top
 * of the stage. It is only a picture: it hurts, pays and counts nothing.
 */

export interface Plate {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

export interface Stage {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  /** The play line: the blaster's band starts here and a ricochet never comes down into it. */
  readonly bottom: number;
}

export const SHIELD_HOLD = {
  /** The plate's radius in weak-point radii, at least this share of his size and this many px... */
  perWeak: 1.35,
  minShare: 0.15,
  minPx: 46,
  /** ...and at most this share of his size. */
  maxShare: 0.22,
  /** Its centre sits this many plate radii below the weak point (lower than it, still covering it). */
  drop: 0.25,
  /** It stays this far above the play line, px. */
  lineGap: 12,
  /** The hold-bob: a share of the plate's radius, and its rate in Hz. */
  bob: 0.035,
  bobHz: 1.3,
} as const;

export const RICOCHET = {
  /** The face's lean at its middle and at its rim, radians from facing the shooter. */
  tiltMid: 0.95,
  tiltRim: 1.25,
  /** Within this share of the middle a hit glances off the way the bomb was already going. */
  middle: 0.12,
  /** Every ricochet rises at least this much and goes sideways at least this much (unit direction parts). */
  minLift: 0.3,
  minSide: 0.45,
  /** Speed px/s, the pull down px/s/s, and the longest it may fly, s. */
  speed: 1500,
  gravity: 700,
  maxS: 1.6,
} as const;

/** Where he holds the shield for a weak point `w` on a boss of `size`, kept above the play line `line`. */
export function heldShield(
  w: { x: number; y: number; r: number },
  size: number,
  line: number,
): Plate {
  const H = SHIELD_HOLD;
  const r = Math.min(
    Math.max(w.r * H.perWeak, size * H.minShare, H.minPx),
    Math.max(H.minPx, size * H.maxShare),
  );
  const y = Math.min(w.y + r * H.drop, line - H.lineGap - r);
  return { x: w.x, y, r };
}

/** The hold-bob's vertical offset at `t` seconds for a plate of radius `r`. */
export function holdBob(t: number, r: number): number {
  return Math.sin(t * Math.PI * 2 * SHIELD_HOLD.bobHz) * SHIELD_HOLD.bob * r;
}

/**
 * Where a bomb going from (x0, y0) along the unit way (dx, dy) for `len` px first meets the plate,
 * or null when it misses it (a start already inside meets it where it is).
 */
export function plateContact(
  x0: number,
  y0: number,
  dx: number,
  dy: number,
  len: number,
  p: Plate,
): { x: number; y: number } | null {
  const fx = x0 - p.x;
  const fy = y0 - p.y;
  const c = fx * fx + fy * fy - p.r * p.r;
  if (c <= 0) return { x: x0, y: y0 };
  const b = fx * dx + fy * dy;
  const disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  if (t < 0 || t > len) return null;
  return { x: x0 + dx * t, y: y0 + dy * t };
}

/** The face's outward normal where the bomb struck: it looks at the shooter and leans to the side struck. */
export function faceNormal(
  hitX: number,
  dx: number,
  p: Plate,
): { nx: number; ny: number; side: number } {
  const R = RICOCHET;
  const u = Math.max(-1, Math.min(1, (hitX - p.x) / p.r));
  const side = Math.abs(u) > R.middle ? Math.sign(u) : dx < 0 ? -1 : 1;
  const tilt = R.tiltMid + (R.tiltRim - R.tiltMid) * Math.abs(u);
  return { nx: side * Math.sin(tilt), ny: Math.cos(tilt), side };
}

/** The way out: (dx, dy) mirrored about the face at `hitX`, rising and sideways at least as `RICOCHET` says. */
export function ricochetDir(
  dx: number,
  dy: number,
  hitX: number,
  p: Plate,
): { dx: number; dy: number } {
  const R = RICOCHET;
  const n = faceNormal(hitX, dx, p);
  const d = dx * n.nx + dy * n.ny;
  // Mirrored about the face (only a bomb coming at the face is mirrored).
  const mx = d < 0 ? dx - 2 * d * n.nx : dx;
  const my = d < 0 ? dy - 2 * d * n.ny : dy;
  const len = Math.hypot(mx, my) || 1;
  // To the side struck, rising at least `minLift`, and never steeper than `minSide` allows.
  let ox = n.side * Math.abs(mx / len);
  let oy = my / len;
  if (oy > -R.minLift) {
    oy = -R.minLift;
    ox = n.side * Math.sqrt(1 - oy * oy);
  }
  if (Math.abs(ox) < R.minSide) {
    ox = n.side * R.minSide;
    oy = -Math.sqrt(1 - ox * ox);
  }
  return { dx: ox, dy: oy };
}

/** Where a ricochet that left (x, y) along (dx, dy) is `t` seconds later. */
export function ricochetAt(
  x: number,
  y: number,
  dx: number,
  dy: number,
  t: number,
): { x: number; y: number } {
  const R = RICOCHET;
  return { x: x + dx * R.speed * t, y: y + dy * R.speed * t + 0.5 * R.gravity * t * t };
}

/** When it is off the stage (past a side or the top), s; null if it would come down to the play line first or fly too long. */
export function ricochetExit(
  x: number,
  y: number,
  dx: number,
  dy: number,
  s: Stage,
  margin = 40,
): number | null {
  const step = 1 / 120;
  for (let t = step; t <= RICOCHET.maxS; t += step) {
    const q = ricochetAt(x, y, dx, dy, t);
    if (q.y >= s.bottom) return null;
    if (q.x < s.left - margin || q.x > s.right + margin || q.y < s.top - margin) return t;
  }
  return null;
}

/** The whole bounce: where it leaves the plate, its way out (turned to the nearer side if the struck side cannot clear the stage) and how long it flies. */
export function ricochet(
  hit: { x: number; y: number },
  dx: number,
  dy: number,
  p: Plate,
  s: Stage,
): { x: number; y: number; dx: number; dy: number; flyS: number } {
  const out = ricochetDir(dx, dy, hit.x, p);
  const t = ricochetExit(hit.x, hit.y, out.dx, out.dy, s);
  if (t !== null) return { ...hit, ...out, flyS: t };
  const mirrored = { dx: -out.dx, dy: out.dy };
  const t2 = ricochetExit(hit.x, hit.y, mirrored.dx, mirrored.dy, s);
  return { ...hit, ...(t2 !== null ? mirrored : out), flyS: t2 ?? RICOCHET.maxS };
}
