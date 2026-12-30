/**
 * Pure rules of a boss's missiles (unit-tested): the flight of each one, how long its warning
 * lasts, how an aimed one differs from a harmless one, and how big its hit disc is.
 *
 * Fairness, whatever the boss or the pattern (docs/CARNIVAL_JEOPARDY_DESIGN.md 3.6):
 *  - the warning (leaving the boss to crossing the play line) is never shorter than the world's
 *    tier asks, never under 1.2 s in the first world and never under 0.75 s anywhere, and never
 *    shorter than a plain straight missile's would be;
 *  - every missile leaves from well above the play line, stays above it for the whole warning and
 *    crosses it exactly where the warning says;
 *  - a pattern's hit disc is never smaller than the plain one's and always covers its own line.
 * Only the missile aimed at Granny charges at her hands; the others fall wide, smaller and paler.
 */

import { DECOYS } from '../bossread2/bossClear.data';
import { bossClearOn } from '../bossread2/bossClearOn';
import { MIN_TELEGRAPH_S } from '../jeopardy/jeopardy.data';
import { MOTION, reachFor, strayAt } from './ammoMotion';
import type { AmmoDef, FlightPoint, FlightSpec, MotionId, Pt } from './ammo.types';

/** The plain missile's hit radius, px (what a bolt must come within). */
export const PLAIN_HIT_PX = 38;
/** A straying missile's hit disc grows by this share of its reach. */
export const HIT_PER_REACH = 0.6;
/** The first world's warning is never under this, s. */
export const FIRST_WORLD_WARN_S = 1.2;
/** An aimed missile's charge from the play line to Granny's hands, s. */
export const DIVE_S = 0.3;
/** Granny's hands are this far above the view's bottom edge, px. */
export const HANDS_UP_PX = 120;
/** A harmless missile reaches the floor this far above the bottom edge, px (the old landing line). */
export const FLOOR_UP_PX = 50;
/** A missile always leaves from at least this share of the stage's height above the play line (and this many px). */
export const MIN_DROP = { share: 0.26, px: 130 } as const;
/** The curve's control point never goes above this far under the stage's top, px. */
const CEILING_PX = 30;
/** An aimed missile crosses the line this far to one side of Granny, px (so the charge comes in at an angle). */
const ENTRY = { share: 0.35, min: 36, max: 150 } as const;

export interface StageBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  /** The play line. */
  readonly lineY: number;
  /** The view's bottom edge. */
  readonly bottom: number;
}

/** What the world's tier asks of a missile. */
export interface WarnTier {
  /** Seconds of warning the tier asks for. */
  readonly telegraphS: number;
  /** The world's number on the journey, 1-based. */
  readonly world: number;
}

/** The least warning a missile may give in world `world` under a tier that asks `telegraphS`. */
export function warnFloor(tier: WarnTier): number {
  return Math.max(MIN_TELEGRAPH_S, tier.telegraphS, tier.world <= 1 ? FIRST_WORLD_WARN_S : 0);
}

/** The lowest a missile may leave from: well above the play line. */
export function releaseCeiling(box: StageBox): number {
  return box.lineY - Math.max(MIN_DROP.px, (box.lineY - box.top) * MIN_DROP.share);
}

/** Where Granny's hands are for a view whose bottom edge is `bottom`. */
export const handsPoint = (grannyX: number, bottom: number): Pt => ({
  x: grannyX,
  y: bottom - HANDS_UP_PX,
});

const bez = (a: number, c: number, b: number, u: number): number =>
  (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * b;

/** The line's point at air share `u`. */
export function linePoint(f: FlightSpec, u: number): Pt {
  return { x: bez(f.from.x, f.via.x, f.entry.x, u), y: bez(f.from.y, f.via.y, f.entry.y, u) };
}

/** The air leg's length, px (sampled). */
export function airLength(from: Pt, via: Pt, entry: Pt): number {
  let len = 0;
  let px = from.x;
  let py = from.y;
  for (let i = 1; i <= 12; i++) {
    const u = i / 12;
    const x = bez(from.x, via.x, entry.x, u);
    const y = bez(from.y, via.y, entry.y, u);
    len += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return len;
}

export interface FlightAsk {
  /** Where the boss's hand is as it leaves. */
  readonly from: Pt;
  /** Where it ends: Granny's hands (aimed) or a floor point wide of her. */
  readonly to: Pt;
  readonly aimed: boolean;
  readonly motion: MotionId;
  readonly amp: number;
  /** The plain missile's speed for this attack and tier, px/s. */
  readonly speed: number;
  readonly tier: WarnTier;
  readonly box: StageBox;
  /** -1 or 1: which way a curve or weave leans first. */
  readonly side: number;
  readonly seed: number;
}

/** Plans one missile's flight. */
export function planFlight(a: FlightAsk): FlightSpec {
  const { box } = a;
  const from = { x: a.from.x, y: Math.min(a.from.y, releaseCeiling(box)) };
  // Two aimed at once come in from opposite sides (each has its own `side`), so their warnings stand apart.
  const entryDx = a.aimed
    ? a.side * Math.min(ENTRY.max, Math.max(ENTRY.min, Math.abs(from.x - a.to.x) * ENTRY.share))
    : (from.x - a.to.x) * 0.25;
  const entry = {
    x: Math.min(box.right - 30, Math.max(box.left + 30, a.to.x + entryDx)),
    y: box.lineY,
  };
  const shape = MOTION[a.motion];
  const drop = box.lineY - from.y;
  const via = {
    x: Math.min(
      box.right - 20,
      Math.max(
        box.left + 20,
        (from.x + entry.x) / 2 + a.side * shape.swing * (box.right - box.left),
      ),
    ),
    y: Math.max(box.top + CEILING_PX, (from.y + entry.y) / 2 - shape.lift * drop),
  };
  const warnS = Math.max(warnFloor(a.tier), airLength(from, via, entry) / Math.max(1, a.speed));
  const fall = Math.hypot(a.to.x - entry.x, a.to.y - entry.y);
  return {
    from,
    via,
    entry,
    to: a.to,
    warnS,
    diveS: a.aimed ? DIVE_S : Math.max(0.25, fall / Math.max(120, a.speed)),
    aimed: a.aimed,
    reachPx: reachFor(a.motion, a.amp, warnS),
    side: a.side,
    seed: a.seed,
  };
}

/** How long a plain straight missile's warning would be for the same throw (what no pattern may undercut). */
export function plainWarnS(from: Pt, entry: Pt, speed: number, tier: WarnTier): number {
  return Math.max(warnFloor(tier), Math.hypot(entry.x - from.x, entry.y - from.y) / speed);
}

/** Where a missile is `t` seconds after leaving. */
export function flightAt(f: FlightSpec, motion: MotionId, t: number): FlightPoint {
  if (t < f.warnS) {
    const u = Math.max(0, t / f.warnS);
    const p = linePoint(f, u);
    const s = strayAt(motion, u, f.reachPx, f.seed);
    // Across the line is sideways on screen: the line runs mostly downward.
    return {
      x: p.x + s.side * f.side,
      y: p.y - s.up,
      lineX: p.x,
      lineY: p.y,
      u,
      dive: 0,
      toLineS: f.warnS - t,
      done: false,
    };
  }
  const d = Math.min(1, (t - f.warnS) / f.diveS);
  // An aimed one hangs a beat and then slams in; a harmless one just falls.
  const k = f.aimed ? 0.12 * d + 0.88 * d * d * d : d;
  const x = f.entry.x + (f.to.x - f.entry.x) * k;
  const y = f.entry.y + (f.to.y - f.entry.y) * k;
  return { x, y, lineX: x, lineY: y, u: 1, dive: d, toLineS: 0, done: d >= 1 };
}

/** How one missile is drawn. */
export interface AmmoLookNow {
  /** Share of the ammo's own size. */
  readonly scale: number;
  readonly alpha: number;
  /** The orange danger glow behind it. */
  readonly halo: boolean;
  /** A trail bit every this many trail beats. */
  readonly trailEvery: number;
}

export const AIMED_LOOK: AmmoLookNow = { scale: 1, alpha: 1, halo: true, trailEvery: 1 };
export const DECOY_LOOK: AmmoLookNow = { scale: 0.66, alpha: 0.7, halo: false, trailEvery: 3 };
/** The same with the clear boss look on: smaller, fainter, nothing trailing. */
export const CLEAR_DECOY_LOOK: AmmoLookNow = {
  scale: DECOYS.scale,
  alpha: DECOYS.alpha,
  halo: false,
  trailEvery: Infinity,
};
/** An aimed missile swells to this as it charges at Granny's hands. */
export const DIVE_GROW = 1.6;

/** The look of an aimed missile or a harmless one. */
export const lookFor = (aimed: boolean): AmmoLookNow =>
  aimed ? AIMED_LOOK : bossClearOn() ? CLEAR_DECOY_LOOK : DECOY_LOOK;

/** A free place in the pool, or none: harmless missiles never fill the air (`DECOYS.cap`), so one that matters is seen coming. */
export function freeSlot<M extends { on: boolean; threat: boolean }>(
  list: readonly M[],
  threat: boolean,
): M | undefined {
  if (!threat && bossClearOn() && list.filter((m) => m.on && !m.threat).length >= DECOYS.cap)
    return undefined;
  return list.find((m) => !m.on);
}

/** The size share of a missile at this point of its flight: a snowball grows on the way, an aimed one swells in the charge. */
export function sizeAt(def: AmmoDef, aimed: boolean, p: FlightPoint): number {
  const grown = def.growFrom + (1 - def.growFrom) * p.u;
  return lookFor(aimed).scale * grown * (aimed ? 1 + (DIVE_GROW - 1) * p.dive * p.dive : 1);
}

/** The hit disc's radius for a flight, px: the plain one's, bigger for a pattern that strays. */
export function hitRadius(f: FlightSpec): number {
  return PLAIN_HIT_PX + HIT_PER_REACH * f.reachPx;
}

/** The picture's turn at age `age` s, travelling along (dx, dy): its spin, its rock and its nose into the wind. */
export function turnAt(def: AmmoDef, age: number, dx: number, dy: number, flip: boolean): number {
  const spin = def.spin * age;
  const rock = def.rock[0] * Math.sin(age * def.rock[1] * Math.PI * 2);
  if (def.facing === null) return spin + rock;
  const travel = Math.atan2(dy, dx);
  // A mirrored picture's nose points the mirrored way.
  return travel - (flip ? Math.PI - def.facing : def.facing) + rock;
}

export interface Tier {
  readonly telegraphS: number;
  readonly speed: number;
}

interface Launchish {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly delayS: number;
}

/**
 * Reads the tier the jeopardy is using from its own planner, without reaching into it: a slow probe
 * comes back at the tier's speed, and a fast one comes back slowed to exactly the tier's warning.
 */
export function probeTier(
  plan: (raw: Launchish[], phase: number, grannyX: number) => Launchish[],
  phase: number,
  grannyX: number,
  lineY: number,
): Tier {
  const above = 1000;
  const probe = (vy: number): Launchish => ({ x: grannyX, y: lineY - above, vx: 0, vy, delayS: 0 });
  const slow = plan([probe(1)], phase, grannyX)[0];
  const fast = plan([probe(1e6)], phase, grannyX)[0];
  const speed = slow ? Math.hypot(slow.vx, slow.vy) : 1;
  const telegraphS = fast && fast.vy > 0 ? above / fast.vy : MIN_TELEGRAPH_S;
  return { telegraphS, speed };
}
