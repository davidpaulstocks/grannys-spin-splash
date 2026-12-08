/**
 * What the map sings (pure, so it is unit-tested): as Granny walks near a place she hears its band,
 * so the map is a tour of the music and the next world can be heard before it is played. One band
 * at a time (the nearest place within earshot wins), louder the nearer she is, and how much of it
 * plays says how restored the place is: all of it at three stars, two thirds of the line-up at
 * two, the first four musicians at one, and for the next place to play and the first locked one
 * only a muffled promise (two musicians at the light tier, the band's surfacing filter nearly
 * shut and its harmony unresolved), the locked one quieter still. (The scene piece that drives the
 * orchestra from these rules is `MapBand.ts`: the two names cannot differ only in case.)
 */

import type { Point } from './mapRules';

/** Silent at this distance from a place's point, full at the near one, linear between. */
export const HEAR_FAR_PX = 420;
export const HEAR_NEAR_PX = 140;
/** The band fades out over this long, ms, before the next place's band starts. */
export const BAND_FADE_MS = 400;
/** A restored place plays this many musicians at one star. */
export const ONE_STAR_MUSICIANS = 4;
/** The muffled promise: how many musicians, how hard they are played (below the medium tier: the light part), how shut the filter is, and how quiet the first locked place is. */
export const PROMISE_MUSICIANS = 2;
export const LIGHT_CHARGE = 0.3;
export const PROMISE_FULLNESS = 0.15;
export const LOCKED_QUIETNESS = 0.45;

/** What one place's band should do. */
export interface BandPlan {
  /** How many of the line-up (from the first) play. */
  readonly seats: number;
  /** How hard they are played, 0 to 1 (the conductor reads this as the tier of the part). */
  readonly charge: number;
  /** The surfacing filter, 0 closed to 1 open. */
  readonly fullness: number;
  readonly resolved: boolean;
  /** A share of the full level this place never goes above. */
  readonly quietness: number;
}

/** What the plan depends on. */
export interface PlaceMusicState {
  readonly stars: number;
  /** An open place with no stars: the next to play. */
  readonly open: boolean;
  /** The first place still locked. */
  readonly firstLocked: boolean;
  readonly lineup: number;
}

/** The plan for a place, or null when it makes no sound (a locked place beyond the first). */
export function bandPlan(p: PlaceMusicState): BandPlan | null {
  const whole = { charge: 1, fullness: 1, resolved: true, quietness: 1 } as const;
  if (p.stars >= 3) return { ...whole, seats: p.lineup };
  if (p.stars === 2) return { ...whole, seats: Math.max(1, Math.round((p.lineup * 2) / 3)) };
  if (p.stars === 1) return { ...whole, seats: Math.min(ONE_STAR_MUSICIANS, p.lineup) };
  const promise = {
    seats: Math.min(PROMISE_MUSICIANS, p.lineup),
    charge: LIGHT_CHARGE,
    fullness: PROMISE_FULLNESS,
    resolved: false,
  } as const;
  if (p.open) return { ...promise, quietness: 1 };
  if (p.firstLocked) return { ...promise, quietness: LOCKED_QUIETNESS };
  return null;
}

/** How loud a band is at this distance, 0 to 1: silent at HEAR_FAR_PX, full at HEAR_NEAR_PX. */
export function distanceGain(distance: number): number {
  const t = (HEAR_FAR_PX - distance) / (HEAR_FAR_PX - HEAR_NEAR_PX);
  return Math.min(1, Math.max(0, t));
}

/** A place that may be heard. */
export interface Audible {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly plan: BandPlan;
}

/** The nearest place within earshot and the level it plays at (its distance gain times its quietness), or null. */
export function chooseBand(
  feet: Point,
  places: readonly Audible[],
): { readonly id: string; readonly level: number } | null {
  let best: { id: string; level: number; dist: number } | null = null;
  for (const place of places) {
    const dist = Math.hypot(place.x - feet.x, place.y - feet.y);
    if (dist >= HEAR_FAR_PX) continue;
    if (!best || dist < best.dist) {
      best = { id: place.id, level: distanceGain(dist) * place.plan.quietness, dist };
    }
  }
  return best ? { id: best.id, level: best.level } : null;
}

/** The charge of every seat of a line-up: the first `plan.seats` at the plan's charge, the rest silent. */
export function seatCharges(plan: BandPlan, lineup: number): readonly number[] {
  return Array.from({ length: lineup }, (_, seat) => (seat < plan.seats ? plan.charge : 0));
}

/** The travelling theme cross-fades over this long, ms, in each direction. */
export const TRAVEL_FADE_MS = 600;
/** How far the travelling theme is hushed while the scene is busy with its own sequence (the advance after a show). */
export const TRAVEL_HUSHED = 0.3;
/** The travelling theme is only re-sent when its level has moved this much. */
const TRAVEL_STEP = 0.02;

/** A place's band takes over from the travelling theme once it is heard at this level (distance gain times quietness), and gives back below the lower one (so walking along the edge of earshot does not flicker). The places are close together on the painted map (neighbours are 200 to 350 px apart, and a band is faintly heard from 420 px), so a place takes over only when Granny is within about 200 px of it and leaves when she is some 250 px away. On a map with every place restored the theme is the music mostly off the path and in the corners; for a new player (places beyond the next have no band) it is the music for most of the walk. */
export const PLACE_TAKES_OVER_AT = 0.8;
export const PLACE_GIVES_BACK_BELOW = 0.55;

/** Whether a place's band is the music now: it takes over at one level and keeps it down to a lower one. */
export function placeIsHeard(
  wasHeard: boolean,
  chosen: { readonly level: number } | null,
): boolean {
  if (!chosen) return false;
  return chosen.level >= (wasHeard ? PLACE_GIVES_BACK_BELOW : PLACE_TAKES_OVER_AT);
}

/**
 * How loud the travelling theme is on the map, 0 to 1: full wherever no place's band is the music,
 * gone while one is (a place's band is in another key, so the two are not left to overlap for long: the
 * theme fades over `TRAVEL_FADE_MS` each way). Hushed (not silent) while `enabled` is false.
 */
export function travellingLevel(placeHeard: boolean, enabled: boolean): number {
  if (!enabled) return TRAVEL_HUSHED;
  return placeHeard ? 0 : 1;
}

/** Whether a new travelling level is far enough from the last one sent to be worth sending (the first always is). */
export function travellingChanged(last: number | null, next: number): boolean {
  return last === null || Math.abs(next - last) >= TRAVEL_STEP;
}
