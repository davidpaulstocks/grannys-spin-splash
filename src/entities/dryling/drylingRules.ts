/**
 * The rules of the Dry-lings (pure, unit-tested): which one a place gets, when each comes, how
 * much water soaks it, who it dries and how fast, and how the boss holds the star back.
 */

import { MAP_PLACES } from '../world/mapPlaces.data';
import {
  DRYLING_MIN_PAY,
  SIR_BLOWDRY,
  SMALL_DRYLING,
  SMALL_KINDS,
  type SmallDrylingKind,
} from './dryling.data';

/** A point on the stage. */
export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** A place's position on the journey, 0 for the first place (0 for an unknown id). */
export function placeIndexOf(worldId: string): number {
  return Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === worldId),
  );
}

/** The small Dry-ling of a place: chosen by its position on the journey, so a place always has the same one. */
export function smallDrylingFor(worldId: string): SmallDrylingKind {
  return SMALL_KINDS[placeIndexOf(worldId) % SMALL_KINDS.length] ?? 'sponge';
}

/** Seconds of water that soak Sir Blowdry in a place: 2.5 at the first of the journey to 6 at the last, halved in a first-ever show. */
export function blowdryHealthSeconds(worldId: string, firstShow: boolean): number {
  const last = Math.max(1, MAP_PLACES.length - 1);
  const t = Math.min(1, placeIndexOf(worldId) / last);
  const seconds =
    SIR_BLOWDRY.firstSoakSeconds + (SIR_BLOWDRY.lastSoakSeconds - SIR_BLOWDRY.firstSoakSeconds) * t;
  return firstShow ? seconds * SIR_BLOWDRY.firstShowHealthScale : seconds;
}

/** Whether a place's show has a small Dry-ling at all: from the third place of the journey on. */
export function smallComesTo(worldId: string): boolean {
  return placeIndexOf(worldId) >= SMALL_DRYLING.fromPlace;
}

/** Whether Sir Blowdry comes to a place's show at all: from the second place of the journey on. */
export function bossComesTo(worldId: string): boolean {
  return placeIndexOf(worldId) >= SIR_BLOWDRY.fromPlace;
}

/** Whether the small Dry-ling should arrive now: in act two, 8 s in, never twice. */
export function smallArrives(act: number, actMs: number, alreadyCame: boolean): boolean {
  return act === 1 && !alreadyCame && actMs >= SMALL_DRYLING.arriveActMs;
}

/**
 * Whether Sir Blowdry should arrive now: in act three, 16 s in or as soon as the star is 90% full
 * (whichever is first, so a quick band still meets him), never twice.
 */
export function bossArrives(
  act: number,
  actMs: number,
  progress: number,
  alreadyCame: boolean,
): boolean {
  if (act !== 2 || alreadyCame) return false;
  return actMs >= SIR_BLOWDRY.arriveActMs || progress >= SIR_BLOWDRY.fillCap;
}

/** Whether the small Dry-ling is due at this place's show now (`smallComesTo` and `smallArrives`). */
export function smallDue(worldId: string, act: number, actMs: number, came: boolean): boolean {
  return smallComesTo(worldId) && smallArrives(act, actMs, came);
}

/** Whether Sir Blowdry is due at this place's show now (`bossComesTo` and `bossArrives`). */
export function bossDue(
  worldId: string,
  act: number,
  actMs: number,
  progress: number,
  came: boolean,
): boolean {
  return bossComesTo(worldId) && bossArrives(act, actMs, progress, came);
}

/** The act's star fill with Sir Blowdry in the way: held at 90%. */
export function capProgress(progress: number, bossOut: boolean): number {
  return bossOut ? Math.min(progress, SIR_BLOWDRY.fillCap) : progress;
}

/** The distance between neighbouring instruments: the mean distance of each to its nearest neighbour (0 for fewer than two). */
export function spinnerSpacing(points: readonly Spot[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (const p of points) {
    let nearest = Infinity;
    for (const q of points) {
      if (q === p) continue;
      nearest = Math.min(nearest, Math.hypot(q.x - p.x, q.y - p.y));
    }
    total += nearest;
  }
  return total / points.length;
}

/** How many times as fast the instrument at `at` winds down in Sir Blowdry's warm air (1 outside it). */
export function windScaleAt(at: Spot, boss: Spot, spacing: number): number {
  const reach = SIR_BLOWDRY.reachSpacings * spacing;
  return Math.hypot(at.x - boss.x, at.y - boss.y) <= reach ? SIR_BLOWDRY.windDecayScale : 1;
}

/** The index of the fastest-spinning instrument (the lowest seat on a tie), or -1 when there are none. */
export function fastestIndex(speeds: readonly number[]): number {
  let best = -1;
  let fastest = -Infinity;
  speeds.forEach((s, i) => {
    if (s > fastest) {
      fastest = s;
      best = i;
    }
  });
  return best;
}

/** Health left after `dtSeconds` of a stream landing (`wet`) and `taps` taps this frame. */
export function soakAfter(
  health: number,
  dtSeconds: number,
  wet: boolean,
  tapSeconds: number,
): number {
  return Math.max(0, health - (wet ? dtSeconds : 0) - tapSeconds);
}

/** The coins a soaked Dry-ling pays: `fraction` of the visitor yardstick, never under the visitors' floor. */
export function drylingPay(yardstick: number, fraction: number): number {
  return Math.max(DRYLING_MIN_PAY, Math.round(yardstick * fraction));
}

/**
 * The side of its instrument a small Dry-ling settles on: toward the middle of the stage, so it is
 * never off the edge of the screen.
 */
export function settleSide(instrumentX: number, centreX: number): 1 | -1 {
  return instrumentX <= centreX ? 1 : -1;
}
