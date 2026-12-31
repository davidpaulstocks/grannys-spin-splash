/**
 * The duel's one shield (pure, unit-tested): when it stops a throw, where he holds it, how it flies off and
 * comes back. Unlike the old guard it does not sweep: while it is up it stands on the line from the
 * launcher to his weak point, so "he has his shield up" always means "it will stop this".
 */

import type { DuelState } from '../duel/duelRules';
import { goldUp } from '../duel/duelRules';
import type { PlateAnchor, PlateBody, Weak } from './guardPlate';

export const DUEL_SHIELD = {
  /** Half its height as a share of his size, never smaller than this, px, and its width over its height (the drawn shield's own shape). */
  halfH: 0.231,
  minHalfH: 64,
  aspect: 90 / 104,
  /** Its middle at rest: this share of his height down (his belly), clear of his weak point's ring by this, px. */
  belly: 0.6,
  ringGap: 6,
  /** It stays this far above the launcher and the play line, px; where that leaves no room it rises over his chin, its top at most this share of its height above his weak point. */
  lineGap: 12,
  chin: 0.35,
  /** It keeps up with the line of fire this fast (share a second), this far from his middle (shares of his size). */
  followPerS: 14,
  reach: 0.3,
  /** His picture this far from where he stands (share of his size): he is diving at Granny, and the shield is left out of it. */
  diving: 0.3,
  /** It breathes in his hands: how far, px, and how often. */
  bob: { px: 5, hz: 0.7 },
  /** Bombs of one throw (a fan, a burst) that meet it within this of the first are one hit, s. */
  sameThrowS: 0.25,
  /** Held aside and back, share a second, and how far aside and down, in its own half-sizes. */
  asidePerS: 7,
  aside: { x: 1.5, y: 0.7, rot: 0.9 },
  /** Knocked off: the flight to the floor, s, its height, px, and its turns. */
  toss: { s: 0.55, up: 150, turns: 1.5 },
  /** Lying on the floor: how far from his middle (share of his size), how flat, how it is turned, how big. */
  lie: { side: 0.46, flat: 0.42, rot: 0.35, size: 0.85, upPx: 20, clearPx: 90 },
  /** Back into his hands (or a new one up), s. */
  raiseS: 0.4,
  /** The pieces of a broken one: how long, s, how fast, px/s, the pull, px/s². */
  shards: { count: 5, s: 0.75, speed: [260, 460], up: 260, fall: 1500, spin: 9 },
} as const;

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** Whether a throw that meets the shield is stopped: it is up, not held `aside`, and he is not the gold thing (a lunge is always answerable). */
export function shieldStops(
  s: Pick<DuelState, 'shield' | 'beat' | 'q'>,
  aside: boolean,
  anyHitReturns = false,
): boolean {
  if (!s.shield.up || aside) return false;
  if (s.q?.kind === 'lunge') return !goldUp(s as DuelState);
  // On a page too slow for timing any hit on him answers his throw, so nothing may stand in the way of it.
  return !(anyHitReturns && (s.beat === 'windup' || s.beat === 'flight'));
}

/** Whether he has jumped out of his place (`size` big, drawn at `img`, standing at `at`). */
export const isDiving = (
  img: { x: number; y: number },
  at: { x: number; y: number },
  size: number,
): boolean => Math.hypot(img.x - at.x, img.y - at.y) > size * DUEL_SHIELD.diving;

/** Whether a bomb `sinceS` after the last hit that counted is a new throw. */
export const newThrow = (sinceS: number): boolean => sinceS >= DUEL_SHIELD.sameThrowS;

/**
 * Where he holds it for his body and weak point, above `lineY` (the play line, or the launcher's top on a
 * wide screen, where it would hide the shield). Always somewhere: a shield that is up is always seen.
 */
export function holdAnchor(body: PlateBody, w: Weak, lineY: number): PlateAnchor {
  const D = DUEL_SHIELD;
  const h = body.size * clamp(body.aspect, 0.3, 1);
  const hh = Math.max(D.minHalfH, body.size * D.halfH);
  const rest = Math.max(body.y - h / 2 + h * D.belly, w.y + w.r + D.ringGap + hh);
  const y = Math.max(w.y + hh * (1 - 2 * D.chin), Math.min(rest, lineY - D.lineGap - hh));
  return { x: body.x, y, hw: hh * D.aspect, hh };
}

/** One frame of holding it: from `x` toward the line of fire `lineX`, kept in front of a body `size` big at `bodyX`. */
export function holdX(
  x: number | null,
  lineX: number,
  bodyX: number,
  size: number,
  dt: number,
): number {
  const reach = size * DUEL_SHIELD.reach;
  const want = clamp(lineX, bodyX - reach, bodyX + reach);
  if (x === null) return want;
  return x + (want - x) * Math.min(1, DUEL_SHIELD.followPerS * dt);
}

/** Its bob at `t` seconds, px. */
export const bobAt = (t: number): number =>
  Math.sin(t * Math.PI * 2 * DUEL_SHIELD.bob.hz) * DUEL_SHIELD.bob.px;

/** Where it comes to lie for a body at `bodyX`, `size` big: on the side with more room, inside the screen, never behind the launcher at `rigX`. */
export function lieAt(
  bodyX: number,
  size: number,
  a: Pick<PlateAnchor, 'hw'>,
  s: { left: number; right: number; floorY: number; rigX: number },
): { x: number; y: number; side: number } {
  const L = DUEL_SHIELD.lie;
  const [lo, hi] = [s.left + a.hw, s.right - a.hw];
  const side = bodyX - s.left > s.right - bodyX ? -1 : 1;
  const x = clamp(bodyX + side * size * L.side, lo, hi);
  const gap = a.hw + L.clearPx;
  const y = s.floorY - L.upPx;
  if (Math.abs(x - s.rigX) >= gap) return { x, y, side };
  // Past the launcher on the side it was going, or, with no room there, on this side of it.
  const past = s.rigX + side * gap;
  const near = s.rigX - side * gap;
  return { x: clamp(past >= lo && past <= hi ? past : near, lo, hi), y, side };
}

export interface ShieldPose {
  readonly x: number;
  readonly y: number;
  readonly rot: number;
  /** Shares of its size as he holds it. */
  readonly sx: number;
  readonly sy: number;
}

/** Knocked off at `from`, `k` (0 to 1) of the way to where it lies. */
export function tossAt(
  k0: number,
  from: { x: number; y: number },
  to: { x: number; y: number; side: number },
): ShieldPose {
  const D = DUEL_SHIELD;
  const k = clamp(k0, 0, 1);
  const flat = k * k * k;
  const size = 1 + (D.lie.size - 1) * k;
  return {
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k * k - Math.sin(k * Math.PI) * D.toss.up,
    rot: to.side * (Math.PI * 2 * D.toss.turns * (1 - k) + D.lie.rot),
    sx: size,
    sy: size * (1 + (D.lie.flat - 1) * flat),
  };
}

/** Coming up into his hands at `to`, `k` of the way: from where it lay, or (null) out of nothing with a pop. */
export function raiseAt(
  k0: number,
  to: { x: number; y: number },
  lay: { x: number; y: number; side: number } | null,
): ShieldPose {
  const k = clamp(k0, 0, 1);
  if (lay) {
    const e = k * k * (3 - 2 * k);
    const L = DUEL_SHIELD.lie;
    const size = L.size + (1 - L.size) * e;
    return {
      x: lay.x + (to.x - lay.x) * e,
      y: lay.y + (to.y - lay.y) * e,
      rot: lay.side * L.rot * (1 - e),
      sx: size,
      sy: size * (L.flat + (1 - L.flat) * Math.min(1, e * 2)),
    };
  }
  // Out past its size and back.
  const s = Math.max(0, 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
  return { ...to, rot: 0, sx: s, sy: s };
}

/** Piece `i` of `n` at `t` seconds after it broke: from its middle, px, its turn and strength (0: gone). */
export function shardAt(
  i: number,
  n: number,
  t: number,
): { dx: number; dy: number; rot: number; alpha: number } {
  const D = DUEL_SHIELD.shards;
  const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2;
  const v = D.speed[i % 2 === 0 ? 1 : 0] as number;
  const k = t / D.s;
  return {
    dx: Math.cos(a) * v * t,
    dy: (Math.sin(a) * v - D.up) * t + (D.fall * t * t) / 2,
    rot: (Math.cos(a) >= 0 ? 1 : -1) * D.spin * t * (0.6 + 0.2 * (i % 3)),
    alpha: k >= 1 ? 0 : k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35,
  };
}
