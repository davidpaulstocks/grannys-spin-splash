/** Pure rules of the sling: a pull back sets the shot's angle and power; assisted by line (no Phaser, unit-tested). */

import { ASSIST_BASE_PX, ASSIST_BONUS_PX, ASSIST_PULL, ASSIST_TOUCH_SCALE } from '../power.data';
import { CTL } from './controls.data';
import { PRIZE_CAPTURE, gapTo, goldFirst, prizeAt, type AimEntry } from './aimRules';
import { logicalFor } from '../touchfix/touchfixRules';
import { easyAngle } from '../easyaim/easyRules';
import { view } from '../../../utils/view';
import { shapedAngle, type PullLimits } from './pullMap';
import { pullLength } from '../touchfix/pullLength';
import { fingerNearAbove } from '../touchfix/fingerWiden';
import { feel, snapExtraAt } from '../pullfeel/depthFeelHook';
import { FREEAIM, LINE_ENTRY_MIN } from '../freeaim/freeaim.data';
import { freeAimOn, kindNow, pullWeight, snapPadFor, widenFor } from '../freeaim/freeaimRules';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export interface Pull {
  /** The pull is long enough to be a shot (else a release cancels). */
  readonly active: boolean;
  /** The direction the water goes: opposite the drag, radians. */
  readonly angle: number;
  /** 0 to 1. */
  readonly power: number;
  /** The drag's length, capped at the full pull. */
  readonly length: number;
  /** length / full pull, 0 to 1. */
  readonly fraction: number;
  /** The full pull, logical px (the pouch and its limit ring are drawn to it). */
  readonly full: number;
}

/** The line the sling's last preview drew (read by the dev checks). */
export interface SlingPlanReadout {
  readonly angle: number;
  readonly fixed: boolean;
  readonly hit: string | null;
  readonly power: number;
  readonly dist: number;
}

/** The pull from a press at `anchor` dragged to `pt`; `forgiving` widens the power window; `limits` default to the fixed ones. */
export function pullFrom(
  anchor: Pt,
  pt: Pt,
  forgiving = false,
  limits: PullLimits = { minPx: CTL.minPullPx, fullPx: CTL.maxPullPx },
): Pull {
  const dx = anchor.x - pt.x;
  const dy = anchor.y - pt.y;
  const len = pullLength(dx, dy, limits);
  const length = Math.min(len, limits.fullPx);
  const lin = Math.max(0, (length - limits.minPx) / (limits.fullPx - limits.minPx));
  const raw = limits.curve ? Math.pow(lin, limits.curve) : lin;
  const power = forgiving
    ? Math.max(feel()?.forgivingFloor ?? CTL.forgivingFloor, Math.min(1, raw / (feel()?.forgivingFullAt ?? CTL.forgivingFullAt)))
    : raw;
  return {
    active: len >= limits.minPx,
    angle: limits.easy
      ? easyAngle(dx, -dy, limits.fullPx, view.portrait, logicalFor(1))
      : shapedAngle(dx, limits.angleFullPx ?? limits.fullPx),
    power,
    length,
    fraction: length / limits.fullPx,
    full: limits.fullPx,
  };
}

/**
 * How far a pulled bomb lands, px from the muzzle: fine control near (a curve of the pull, so half
 * a pull lands about a third of the way), the shortest at the lightest pull and `maxRange` only at a
 * full one (`maxRange` is the way up to the top of the screen).
 */
export function rangeFor(
  power: number,
  maxRange: number,
  curve: number = CTL.rangeCurve,
  minPx: number = CTL.rangeMinPx,
): number {
  const p = Math.max(0, Math.min(1, power));
  const lo = Math.min(Math.max(CTL.rangeMinPx, minPx), maxRange);
  return lo + (maxRange - lo) * Math.pow(p, curve);
}

/**
 * The shortest a pulled bomb may fly along `angle` from `origin`: far enough to land
 * `CTL.minLandAbovePx` above the play line `lineY`, so even a little flick reaches the creatures
 * and never bursts in the launcher's own band, where nothing can be hit (Poki phone playtest,
 * 2026-12-23: short flicks burst beside the launcher and players left without a splash). A shot
 * aimed sideways or down keeps the plain shortest range.
 */
export function minReach(origin: Pt, angle: number, lineY: number): number {
  const up = -Math.sin(angle);
  if (up <= 0.1) return CTL.rangeMinPx;
  return Math.max(
    CTL.rangeMinPx,
    (origin.y - (lineY - fingerNearAbove(feel()?.nearAbovePx ?? CTL.minLandAbovePx))) / up,
  );
}

/**
 * The landing point `land` pulled onto the centre of an entry whose body it touches (or is within
 * `snapPadPx` of): the entry, or null. The nearest centre wins.
 */
export function snapLanding(
  land: Pt,
  entries: readonly AimEntry[],
  keepId?: number,
): AimEntry | null {
  // A prize under the landing beats any creature near it.
  const prize = prizeAt(land.x, land.y, entries, CTL.snapPadPx);
  if (prize) return prize;
  let best: AimEntry | null = null;
  let bestGap = Infinity;
  for (const e of entries) {
    const gap = gapTo(e, land.x, land.y);
    // The one already locked is kept a little further out, so a jittering finger does not flicker.
    const pad = snapPadFor(
      e.id === keepId,
      CTL.snapPadPx + (e.id === keepId ? CTL.snapKeepExtraPx : 0) + snapExtraAt(e.t.y),
    );
    if (gap <= pad && gap < bestGap) {
      bestGap = gap;
      best = e;
    }
  }
  return best;
}

/** How many bolts and how big, from the power. */
export function burstFor(power: number): { spread: number[]; sizeMul: number } {
  const n = CTL.burstMin + Math.round(power * (CTL.burstMax - CTL.burstMin));
  const spread = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * CTL.fanStepRad);
  return { spread, sizeMul: CTL.sizeMin + (CTL.sizeMax - CTL.sizeMin) * power };
}

function wrap(a: number): number {
  let d = a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export interface LineAim {
  readonly angle: number;
  readonly fixed: boolean;
  /** The entry the line was bent toward or already passes through. */
  readonly entry: AimEntry | null;
}

/**
 * Bends a shot line toward the entry it nearly misses (by the line's own distance to it), as the
 * tap's assist does by the point. The very first shot goes dead at the creature nearest the line.
 */
export function assistLine(
  origin: Pt,
  angle: number,
  entries: readonly AimEntry[],
  o: { first: boolean; strength: number; forgiving: boolean },
): LineAim {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  let best: AimEntry | null = null;
  let bestGap = Infinity;
  let bestAny: AimEntry | null = null;
  let bestAnyGap = Infinity;
  for (const e of entries) {
    const along = (e.t.x - origin.x) * ux + (e.t.y - origin.y) * uy;
    if (along < 20) continue;
    // A line through what the player sees counts as well as one through where it will be.
    const gap =
      Math.min(lineGap(e.t, origin, ux, uy), e.seen ? lineGap(e.seen, origin, ux, uy) : Infinity) -
      e.t.r;
    if (gap < bestGap) {
      bestGap = gap;
      best = e;
    }
    if (!e.t.fixed && gap < bestAnyGap) {
      bestAnyGap = gap;
      bestAny = e;
    }
  }
  const toward = (e: AimEntry): number => Math.atan2(e.t.y - origin.y, e.t.x - origin.x);
  // A prize the line runs through (or by) is the target, whatever creature is nearer.
  const prize = goldFirst(entries).find(
    (e) =>
      e.t.prize &&
      (e.t.x - origin.x) * ux + (e.t.y - origin.y) * uy >= 20 &&
      Math.min(lineGap(e.t, origin, ux, uy), e.seen ? lineGap(e.seen, origin, ux, uy) : Infinity) -
        e.t.r * PRIZE_CAPTURE <=
        0,
  );
  if (prize) return { angle: toward(prize), fixed: true, entry: prize };
  if (best && bestGap <= 0) return { angle, fixed: !!best.t.fixed, entry: best };
  if (o.first) {
    const live = bestAny ?? nearestLive(origin, entries);
    if (live) return { angle: toward(live), fixed: false, entry: live };
  }
  if (!best) return { angle, fixed: false, entry: null };
  if (freeAimOn()) return softLine(origin, angle, best, bestGap, o);
  const reach =
    (ASSIST_BASE_PX + ASSIST_BONUS_PX * o.strength) *
    ASSIST_TOUCH_SCALE *
    (o.forgiving ? CTL.forgivingReach : 1);
  if (bestGap > reach) return { angle, fixed: false, entry: null };
  const pull = Math.min(1, ASSIST_PULL * o.strength * (1.15 - bestGap / reach));
  const bent = angle + wrap(toward(best) - angle) * pull;
  return { angle: bent, fixed: !!best.t.fixed && pull > 0.9, entry: best };
}

/** Free aim's line assist: the line turns toward the creature by a smooth weight that falls to nothing a short way off (never the old wide reach). */
function softLine(
  origin: Pt,
  angle: number,
  best: AimEntry,
  gap: number,
  o: { strength: number; forgiving: boolean },
): LineAim {
  const kind = kindNow();
  const w = pullWeight(gap, FREEAIM[kind].line, false, widenFor(o.forgiving, kind), o.strength);
  if (w <= 0) return { angle, fixed: false, entry: null };
  const toward = Math.atan2(best.t.y - origin.y, best.t.x - origin.x);
  // A faint bend is only a nudge: it does not name the creature as the target (no sky climb, no brackets).
  return {
    angle: angle + wrap(toward - angle) * w,
    fixed: !!best.t.fixed && w > 0.9,
    entry: w >= LINE_ENTRY_MIN ? best : null,
  };
}

/** The creature (not a fixture) nearest the origin, ahead or not. */
function nearestLive(origin: Pt, entries: readonly AimEntry[]): AimEntry | null {
  let best: AimEntry | null = null;
  let bestD = Infinity;
  for (const e of entries) {
    if (e.t.fixed) continue;
    const d = Math.hypot(e.t.x - origin.x, e.t.y - origin.y);
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

/** How far a ray from `origin` at `angle` runs before it leaves the box (px). */
export function rayToBox(
  origin: Pt,
  angle: number,
  box: { left: number; top: number; right: number; bottom: number },
): number {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const tx =
    ux > 1e-6 ? (box.right - origin.x) / ux : ux < -1e-6 ? (box.left - origin.x) / ux : Infinity;
  const ty =
    uy > 1e-6 ? (box.bottom - origin.y) / uy : uy < -1e-6 ? (box.top - origin.y) / uy : Infinity;
  return Math.max(0, Math.min(tx, ty));
}

/** A pull this close (radians) to the lit cage is turned onto it however far it would have flown. */
export const CAGE_CONE_RAD = 0.3;

/**
 * A shot line passing within `reach` of the edge of the lit cage is turned all the way onto it (the
 * tap's cage assist, for a line); not when the line already runs through a creature, a prop or the Gong.
 */
export function cagePull(
  origin: Pt,
  angle: number,
  cage: { x: number; y: number; r: number; reach: number; final?: boolean },
  entries: readonly AimEntry[],
): number | null {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const through = (e: { x: number; y: number; r: number }): boolean => {
    const rx = e.x - origin.x;
    const ry = e.y - origin.y;
    return rx * ux + ry * uy > 0 && Math.abs(rx * uy - ry * ux) <= e.r;
  };
  const rx = cage.x - origin.x;
  const ry = cage.y - origin.y;
  const dist = Math.hypot(rx, ry);
  const off = Math.abs(wrap(Math.atan2(ry, rx) - angle));
  // A line passing the cage within its reach, or pointing at it within a generous cone: turned onto it.
  if (!through({ ...cage, r: cage.r + cage.reach }) && !(dist > 0 && off <= CAGE_CONE_RAD))
    return null;
  // The final padlock is the whole show: nothing else on the line may keep a shot from it.
  if (!cage.final && entries.some((e) => through(e.t))) return null;
  return Math.atan2(cage.y - origin.y, cage.x - origin.x);
}

/** The distance from `p` to the line from `origin` along (ux, uy), px. */
function lineGap(p: Pt, origin: Pt, ux: number, uy: number): number {
  return Math.abs((p.x - origin.x) * uy - (p.y - origin.y) * ux);
}
