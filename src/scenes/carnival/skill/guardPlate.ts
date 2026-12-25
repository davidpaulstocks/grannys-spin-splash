/**
 * Where the boss's guard plate is (pure, unit-tested). Owner, 2026-12-24, on the round shield drawn
 * over the chef's face: "Wouldn't it be better if it was underneath the character and actively
 * deflecting the player's projectiles?" So the plate is held LOW, in front of his belly, between him
 * and the launcher: a wide oval about 70% of his body's width, its top always below the weak point's
 * ring, so his face and the weak point are never covered. While his guard is up it sweeps from side
 * to side in front of him (dwelling a moment at each end) and leans a little toward the line from the
 * launcher to his weak point, lagging behind it (the telegraph); the lean is capped below the sweep,
 * so at one end of every sweep the line to the weak point is clear: a quick lob can always get past
 * within one sweep (`GUARD_PLATE.sweepS`), or the player waits for his guard to drop after an attack.
 * Every number is a share of the boss's own size, so all 25 bosses get one from the same rule.
 */

import type { Plate } from './shieldRules';
import { SHIELD_CLEAR } from './skill.data';

/** The boss as the plate sees it: his centre, his longest side and his picture's height over that side. */
export interface PlateBody {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** The picture's height / its longest side (1 for a tall picture). */
  readonly aspect: number;
  /** His picture's key, for a per-boss override. */
  readonly key?: string;
}

export interface Weak {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** A boss whose belly or width does not fit the rule (looked up by picture key). */
export interface PlateOverride {
  readonly belly?: number;
  readonly halfW?: number;
  readonly halfH?: number;
}

const OVAL_PLATE = {
  /** The plate's middle sits this share of his picture's height down from its top (his belly). */
  belly: 0.62,
  /** Half its width and height, as shares of his size, never under these px. */
  halfW: 0.24,
  halfH: 0.09,
  minHalfW: 40,
  minHalfH: 16,
  /** Its anchor moves this share of the way from his middle toward the weak point's x. */
  weakPull: 0.5,
  /** Its top stays below the weak point by this many weak-point radii and px (clear of the ring and glow). */
  weakRing: 1.6,
  weakGapPx: 6,
  /** It stays this far above the play line, px, unless his own body reaches below the line (a big boss on a wide screen): then it may follow his belly down to `below` px under the line. */
  lineGap: 12,
  /** One sweep there and back, s, and how flat it dwells at each end (1 a plain sine). */
  sweepS: 2.6,
  dwell: 1.35,
  /** The lean toward the aim line: at most this share of its half-width, closing this share a second. */
  followCap: 0.25,
  followRate: 1.6,
  /** The sweep's reach beyond half-width + the lean cap, in half-widths (the gap at its ends). */
  sweepMargin: 0.15,
} as const;

/**
 * The clear shield (`SHIELD_CLEAR`): a heater shield a little taller than wide, held a touch lower and
 * narrower, so it reads as a shield in his hands rather than a flat disc beside him.
 */
const HEATER_SHIELD = {
  ...OVAL_PLATE,
  belly: 0.6,
  halfW: 0.165,
  halfH: 0.19,
  minHalfW: 30,
  minHalfH: 34,
} as const;

export const GUARD_PLATE: Readonly<Record<keyof typeof OVAL_PLATE, number>> = SHIELD_CLEAR
  ? HEATER_SHIELD
  : OVAL_PLATE;

/** Per-boss corrections by picture key (empty while the rule fits them all). */
export const PLATE_OVERRIDES: Readonly<Record<string, PlateOverride>> = {};

/** The plate at rest: its middle, half-width and half-height; null when it cannot fit between his face and the play line. */
export interface PlateAnchor {
  readonly x: number;
  readonly y: number;
  readonly hw: number;
  readonly hh: number;
}

/**
 * Where the plate rests in front of `body` with weak point `w`, kept above the play line `line` (or,
 * where his body reaches below the line, at most `below` px under it: still well above the launcher).
 */
export function plateAnchor(
  body: PlateBody,
  w: Weak,
  line: number,
  below = 0,
  over: PlateOverride = (body.key && PLATE_OVERRIDES[body.key]) || {},
): PlateAnchor | null {
  const G = GUARD_PLATE;
  const h = body.size * Math.max(0.3, Math.min(1, body.aspect));
  let hw = Math.max(G.minHalfW, body.size * (over.halfW ?? G.halfW));
  let hh = Math.max(G.minHalfH, body.size * (over.halfH ?? G.halfH));
  const top = body.y - h / 2;
  const clearY = w.y + w.r * G.weakRing + G.weakGapPx;
  const floor = Math.max(line - G.lineGap, Math.min(top + h, line + below));
  let y = Math.max(top + h * (over.belly ?? G.belly), clearY + hh);
  if (y + hh > floor) {
    // Squeezed between his face and the band: smaller first (the shield keeps its shape, the oval
    // only thins), then no plate at all.
    const fit = Math.max(G.minHalfH, (floor - clearY) / 2);
    if (SHIELD_CLEAR) hw = Math.max(G.minHalfW, hw * (fit / hh));
    hh = fit;
    y = clearY + hh;
    if (y + hh > floor + 0.001) return null;
  }
  return { x: body.x + (w.x - body.x) * G.weakPull, y, hh, hw };
}

/** How far the sweep reaches each way for half-width `hw`. */
export function sweepReach(hw: number): number {
  const G = GUARD_PLATE;
  return hw * (1 + G.followCap + G.sweepMargin);
}

/** The sweep's offset at `t` seconds: a sine flattened at its ends so it dwells there. */
export function sweepAt(t: number, hw: number): number {
  const G = GUARD_PLATE;
  const s = Math.sin((t * Math.PI * 2) / G.sweepS) * G.dwell;
  return sweepReach(hw) * Math.max(-1, Math.min(1, s));
}

/** The x where the line from the launcher's `muzzle` to the weak point `w` crosses height `y`. */
export function lineXAt(muzzle: { x: number; y: number }, w: Weak, y: number): number {
  const dy = w.y - muzzle.y;
  if (Math.abs(dy) < 1e-6) return w.x;
  return muzzle.x + ((w.x - muzzle.x) * (y - muzzle.y)) / dy;
}

/** One frame of the lean: from `prev` toward `want` (both offsets from the anchor), capped for half-width `hw`. */
export function followStep(prev: number, want: number, hw: number, dt: number): number {
  const G = GUARD_PLATE;
  const cap = hw * G.followCap;
  const goal = Math.max(-cap, Math.min(cap, want));
  return prev + (goal - prev) * Math.min(1, G.followRate * dt);
}

/** The plate where it is held at `t` with the lean `follow`. */
export function guardPlate(a: PlateAnchor, t: number, follow: number): Plate {
  return { x: a.x + sweepAt(t, a.hw) + follow, y: a.y, r: a.hw, ry: a.hh };
}

/** Whether the plate stands on the straight line from `muzzle` to the weak point `w`. */
export function blocksLine(p: Plate, muzzle: { x: number; y: number }, w: Weak): boolean {
  const ry = p.ry ?? p.r;
  const k = p.r / ry;
  const dx = w.x - muzzle.x;
  const dy = (w.y - muzzle.y) * k;
  const fx = muzzle.x - p.x;
  const fy = (muzzle.y - p.y) * k;
  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - p.r * p.r;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return false;
  const s = Math.sqrt(disc);
  const t1 = (-b - s) / (2 * a);
  const t2 = (-b + s) / (2 * a);
  return (t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1) || (t1 < 0 && t2 > 1);
}
