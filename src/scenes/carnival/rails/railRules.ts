/** The rail spinners' pure rules: where one is on its rail, how its spin rises, decays and pays, and how many a place has. */

import {
  SPINNER_STATE_THRESHOLDS,
  MAX_SPINNER_SPEED,
} from '../../../entities/spinner/spinner.data';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import {
  COUNT_BY_PLACE,
  EDGE_INSET,
  HIT_SPIN,
  LAYOUT_BY_PLACE,
  PAY_BASE,
  PAY_FACTOR,
  RAIL_LAYOUTS,
  RAIL_LAYOUTS_TALL,
  RAIL_MAX,
  RAIL_R,
  SPIN_DECAY_PER_S,
  type RailDef,
} from './rails.data';

export interface Pt {
  x: number;
  y: number;
}
export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}
export interface Zone extends Pt {
  r: number;
}

/** A rail in pixels. */
export type RailPath =
  | { readonly kind: 'line'; readonly a: Pt; readonly b: Pt }
  | { readonly kind: 'oval'; readonly c: Pt; readonly rx: number; readonly ry: number };

/** A rail def placed in the playfield `box` (shrunk by `EDGE_INSET` so discs stay whole). */
export function resolvePath(def: RailDef, box: Box): RailPath {
  const w = box.right - box.left - EDGE_INSET * 2;
  const h = box.bottom - box.top - EDGE_INSET * 2;
  const at = (p: readonly [number, number]): Pt => ({
    x: box.left + EDGE_INSET + p[0] * w,
    y: box.top + EDGE_INSET + p[1] * h,
  });
  if (def.kind === 'line') return { kind: 'line', a: at(def.a), b: at(def.b) };
  return { kind: 'oval', c: at(def.c), rx: def.r[0] * w, ry: def.r[1] * h };
}

/** 0 to 1 and back: a triangle wave of `u` (period 1). */
export function pingPong(u: number): number {
  const f = u - Math.floor(u);
  return 1 - Math.abs(2 * f - 1);
}

/** Where a spinner is on `path` after `progress` passes (a line goes there and back; an oval goes round). */
export function railPoint(path: RailPath, progress: number): Pt {
  if (path.kind === 'line') {
    const t = pingPong(progress / 2);
    return { x: path.a.x + (path.b.x - path.a.x) * t, y: path.a.y + (path.b.y - path.a.y) * t };
  }
  const ang = progress * Math.PI * 2;
  return { x: path.c.x + Math.cos(ang) * path.rx, y: path.c.y + Math.sin(ang) * path.ry };
}

/** Progress after `dtS` seconds: `passS` is the seconds one pass (a lap for an oval) takes; `speedMul` speeds it. */
export function advance(progress: number, dtS: number, passS: number, speedMul: number): number {
  return progress + (dtS / passS) * speedMul;
}

/** The spin after a hit. */
export function spinAfterHit(spin: number): number {
  return Math.min(MAX_SPINNER_SPEED, spin + HIT_SPIN);
}

/** The spin after `dtS` seconds with no hit. */
export function spinAfterDecay(spin: number, dtS: number): number {
  return Math.max(0, spin - SPIN_DECAY_PER_S * dtS);
}

/** Which state a spin is in (the old spinners' thresholds). */
export function stateOf(spin: number): SpinnerState {
  if (spin <= 0) return SpinnerState.STOPPED;
  if (spin < SPINNER_STATE_THRESHOLDS.medium) return SpinnerState.SLOW;
  if (spin < SPINNER_STATE_THRESHOLDS.full) return SpinnerState.MEDIUM;
  return SpinnerState.FULL;
}

/** Gold for one hit that leaves the spin at `spin`: slow x1, medium x2, full x4. */
export function payFor(spin: number): number {
  const s = stateOf(spin);
  const f =
    s === SpinnerState.FULL
      ? PAY_FACTOR.full
      : s === SpinnerState.MEDIUM
        ? PAY_FACTOR.medium
        : PAY_FACTOR.slow;
  return PAY_BASE * f;
}

/** How many rail spinners a place on the journey has (never more than `RAIL_MAX`). */
export function railCount(placeIndex: number): number {
  let n = COUNT_BY_PLACE[0]?.[1] ?? 2;
  for (const [from, count] of COUNT_BY_PLACE) if (placeIndex >= from) n = count;
  return Math.min(RAIL_MAX, n);
}

/** A place's candidate rails (the upright set when the playfield is taller than wide). */
export function layoutFor(placeId: string, placeIndex: number, tall = false): readonly RailDef[] {
  const sets = tall ? RAIL_LAYOUTS_TALL : RAIL_LAYOUTS;
  const i = LAYOUT_BY_PLACE[placeId] ?? Math.max(0, placeIndex) % sets.length;
  return sets[i] ?? sets[0] ?? [];
}

/** True when the playfield is taller than it is wide. */
export function isTall(box: Box): boolean {
  return box.bottom - box.top > box.right - box.left;
}

const SAMPLES = 28;

/** True when a disc riding `path` never comes within a zone (plus the disc's own radius). */
export function pathClear(path: RailPath, zones: readonly Zone[]): boolean {
  for (let i = 0; i <= SAMPLES; i++) {
    // Progress 0 to 1 is a line's whole way across, and an oval's whole lap.
    const q = railPoint(path, i / SAMPLES);
    for (const z of zones) if (Math.hypot(q.x - z.x, q.y - z.y) < z.r + RAIL_R) return false;
  }
  return true;
}

/** The first `count` candidates that are clear of the zones, placed in `box`. */
export function chooseRails(
  defs: readonly RailDef[],
  count: number,
  box: Box,
  zones: readonly Zone[],
): RailPath[] {
  const out: RailPath[] = [];
  for (const d of defs) {
    if (out.length >= count) break;
    const p = resolvePath(d, box);
    if (pathClear(p, zones)) out.push(p);
  }
  return out;
}

/** The slide in: 0 (away) to 1 (in place), moving `dtMs` toward `present`, over `slideMs`. */
export function slide(s: number, dtMs: number, present: boolean, slideMs: number): number {
  const step = dtMs / slideMs;
  return present ? Math.min(1, s + step) : Math.max(0, s - step);
}

/** An ease-out of a 0..1 slide. */
export function easeOut(s: number): number {
  return 1 - (1 - s) * (1 - s);
}

/** How far a slid-out spinner sits off its place, px: toward the nearer side edge of the screen. */
export function slideOffsetX(s: number, x: number, left: number, right: number): number {
  const toLeft = x - left;
  const toRight = right - x;
  const dir = toLeft < toRight ? -1 : 1;
  return dir * (1 - easeOut(s)) * (Math.min(toLeft, toRight) + RAIL_R * 2);
}

/** Picks `count` entries spread evenly through `all` (so the band's strings, brass and drums all show). */
export function spread<T>(all: readonly T[], count: number): T[] {
  if (count >= all.length) return [...all];
  const out: T[] = [];
  for (let i = 0; i < count; i++) out.push(all[Math.floor((i * all.length) / count)] as T);
  return out;
}
