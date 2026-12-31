/** Depth firing as pure rules (no Phaser, unit-tested): how deep a pull lands, which arc it flies, for how long, how big it looks and where its shadow lies. */

import type { LauncherId } from '../launchers/launcher.types';
import { calmNow, pick } from '../calm/calmRules';
import { CALM_ARCS, CALM_FLIGHT } from '../calm/calm.data';
import {
  ARCS,
  BACK_FROM,
  BACK_SHARE,
  BACK_SPLASH,
  BANDS,
  DEPTH_CURVE,
  FAR_SCALE,
  FLAT_RANGE_MUL,
  FLIGHT_CAP_S,
  type ArcBand,
  type ArcRow,
} from './depthfire.data';
import { feel } from '../pullfeel/depthFeelHook';
import { FAST_ARCS, QUICK_PACE } from '../fastfirst/fastfirst.data';
import { directNow, mixRow, quickPaceOn } from '../fastfirst/fastFirst';

export interface Pt {
  readonly x: number;
  readonly y: number;
}
/** The field's depth on the screen: its near end (the play line) and its far end (the back line). */
export interface DepthSpan {
  readonly nearY: number;
  readonly backY: number;
  /** The sides a throw may not leave by, left and right (none: it may). */
  readonly sides?: readonly [number, number];
}
/** The lawn's near edge and the fence's foot, screen y. */
export interface Lawn {
  readonly nearY: number;
  readonly footY: number;
}

/** The arcs flown now: the world's own, flattened toward the fast first throw while a launcher low on the ladder is in hand. */
const arcs = (): typeof ARCS => {
  const base = pick(ARCS, CALM_ARCS);
  const d = directNow();
  const mixed =
    d <= 0
      ? base
      : {
          lob: mixRow(base.lob, FAST_ARCS.lob, d),
          throw: mixRow(base.throw, FAST_ARCS.throw, d),
          zinger: mixRow(base.zinger, FAST_ARCS.zinger, d),
        };
  if (!quickPaceOn()) return mixed;
  // The time of a throw is never longer than the quick pace (a lob keeps its apex): later blasters no longer crawl.
  const quick = (r: ArcRow): ArcRow => ({
    ...r,
    s: Math.min(r.s, QUICK_PACE.s),
    perU: Math.min(r.perU, QUICK_PACE.perU),
  });
  return { lob: quick(mixed.lob), throw: quick(mixed.throw), zinger: quick(mixed.zinger) };
};

export const unit = (v: number): number => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** The span of a field, its back line at `strikeY` (where on the fence a full pull lands). */
export function spanFor(fieldTop: number, playLineY: number, strikeY = 0): DepthSpan {
  const highest = fieldTop + BACK_SHARE * (playLineY - fieldTop);
  return { nearY: playLineY, backY: Math.max(highest, strikeY) };
}

/** How deep a pull of `power` lands. */
export const depthFor = (power: number): number =>
  Math.pow(unit(power), feel()?.curve ?? DEPTH_CURVE);

/** How deep screen height `y` stands. */
export function depthAt(y: number, s: DepthSpan): number {
  return unit((s.nearY - y) / Math.max(1, s.nearY - s.backY));
}

/** The longest throw from `origin` along `angle`: to the back line, or for a flat line a fixed reach. */
export function backReach(origin: Pt, angle: number, s: DepthSpan): number {
  const deep = Math.max(0, origin.y - s.backY);
  const up = -Math.sin(angle);
  const far = up * FLAT_RANGE_MUL <= 1 ? deep * FLAT_RANGE_MUL : deep / up;
  const out = Math.cos(angle);
  if (!s.sides || Math.abs(out) < 1e-6) return far;
  return Math.min(far, Math.max(0, (s.sides[out > 0 ? 1 : 0] - origin.x) / out));
}

/** The arc of a throw: a tap or click is a throw, a lobber always lobs, a piercer always zings, the rest go by the pull. */
export function bandFor(power: number, tap: boolean, engine: LauncherId): ArcBand {
  if (engine === 'lobber') return 'lob';
  if (engine === 'piercer') return 'zinger';
  if (tap) return 'throw';
  if (power < BANDS.lobBelow) return 'lob';
  return power > BANDS.zingerAbove ? 'zinger' : 'throw';
}

/** Seconds a throw of `band` takes to land at depth `u`. */
export function flightSeconds(band: ArcBand, u: number, first: boolean, boss: boolean): number {
  const row = arcs()[band];
  const most = calmNow() ? CALM_FLIGHT.capS : FLIGHT_CAP_S;
  const cap = Math.min(most.any, boss ? most.boss : Infinity, first ? most.first : Infinity);
  return Math.min(cap, row.s + row.perU * unit(u));
}

/** Depth from the way flown, whatever the angle: what the lead and the bolt's speed both use, so they agree. */
export function depthOfWay(dist: number, originY: number, s: DepthSpan): number {
  const lo = Math.max(0, originY - s.nearY);
  return unit((dist - lo) / Math.max(1, s.nearY - s.backY));
}

/** The arc's height above the straight line at `p` of a way of `dist` px. */
export function liftAt(band: ArcBand, p: number, dist: number): number {
  const q = unit(p);
  return arcs()[band].apex * Math.max(0, dist) * 4 * q * (1 - q);
}

/** Its slope there: px of lift per px flown. */
export function slopeAt(band: ArcBand, p: number): number {
  return p >= 1 ? 0 : arcs()[band].apex * 4 * (1 - 2 * unit(p));
}

/** How big a thing is drawn at depth `u`. */
export const scaleAt = (u: number): number =>
  mix(1, pick(FAR_SCALE, CALM_FLIGHT.farScale), unit(u));

/** Where on the lawn depth `u` is. */
export const lawnY = (u: number, l: Lawn): number => mix(l.nearY, l.footY, unit(u));

/** The splash of a landing, times the launcher's own. */
export function splashMul(band: ArcBand, u: number): number {
  return Math.max(arcs()[band].splash, u >= BACK_FROM ? BACK_SPLASH : 1);
}

/** The previewed arc from `from` to `to`, never above `topY`. */
export function arcPoints(from: Pt, to: Pt, band: ArcBand, pieces: number, topY: number): Pt[] {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  return Array.from({ length: pieces + 1 }, (_, i) => {
    const p = i / pieces;
    const y = mix(from.y, to.y, p);
    return { x: mix(from.x, to.x, p), y: y - keepLift(liftAt(band, p, dist), y, topY) };
  });
}

/** `lift` cut so the bomb stays under `topY`. */
export const keepLift = (lift: number, y: number, topY: number): number =>
  Math.max(0, Math.min(lift, y - topY));

/** The way along the line from `from` at `angle` to the first of `things` it meets within `reach` more than its radius, at most `dist`. */
export function firstMeet(
  from: Pt,
  angle: number,
  dist: number,
  things: readonly { readonly x: number; readonly y: number; readonly r: number }[],
  reach: number,
): number {
  const cx = Math.cos(angle);
  const cy = Math.sin(angle);
  let best = dist;
  for (const t of things) {
    const along = (t.x - from.x) * cx + (t.y - from.y) * cy;
    const off = Math.abs((t.y - from.y) * cx - (t.x - from.x) * cy);
    const r = t.r + reach;
    if (along <= 0 || off >= r) continue;
    best = Math.min(best, Math.max(1, along - Math.sqrt(r * r - off * off)));
  }
  return best;
}
