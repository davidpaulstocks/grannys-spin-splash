/**
 * The rules of the Show (docs/DRY_SPELL_PLAN.md section 2), pure so they are unit-tested: how big
 * each act's band is, how the wetness (the life bar and the colour of the picture) moves, what
 * completing an act does, the gentle floor and the easing for a player who keeps drying out, and
 * how many stars a show earned. Every number is a named constant, taken from the plan.
 */

import { GIGS_PER_VENUE, gigFor, type GigDef } from '../../entities/world/gigs.data';
import type { WorldDef } from '../../entities/world/world.types';

/** A show is three acts, and its stars are the acts completed. */
export const ACT_COUNT = 3;
/** The first act never has more than this many musicians. */
export const FIRST_ACT_MAX = 4;
/** The second act is this share of the full band, rounded. */
export const SECOND_ACT_SHARE = 0.6;

/** The wetness a show starts with, and its ceiling. */
export const WETNESS_START = 0.5;
export const WETNESS_MAX = 1;
/** Wetness per second per unit of mean charge above one half. */
export const GAIN = 0.25;
/** Wetness lost per second per unit of mean charge below one half, before the heat. */
export const DRAIN = 0.3;
/** The sun gets hotter the longer an act takes: heat is 1 + actSeconds / this. */
export const HEAT_RAMP_S = 40;
/** The mean charge at which wetness neither rises nor falls. */
export const NEUTRAL_CHARGE = 0.5;
/** Completing an act adds this much wetness. */
export const ACT_WETNESS_BONUS = 0.25;
/** In a player's first show wetness cannot fall below this during the first FLOOR_ACTS acts. */
export const FIRST_SHOW_FLOOR = 0.15;
export const FLOOR_ACTS = 2;
/** Drying out this many times running in one place eases the next try... */
export const DRIED_OUT_STREAK_FOR_EASING = 2;
/** ...by scaling the drain by this. */
export const EASED_DRAIN_SCALE = 0.7;
/** Wetness under this makes the meter pulse Heat Orange. */
export const LOW_WETNESS = 0.25;

/** The splash wave after an act: the picture pulses and coins are paid, then the next act walks on. */
export const WAVE_MS = 1500;
/** Musicians already on stage slide to their new places within this long. */
export const SLIDE_MS = 500;
/** Splash Frenzy at the end of the third act. */
export const FINALE_FRENZY_MS = 8000;
/** An act's bonus is this many pay ticks of a full-speed band, times the groove and the blaster. */
export const ACT_BONUS_TICKS = 6;

/** The sizes of the three acts for a full band of `n`: [min(4, n), round(n * 0.6), n], never shrinking. */
export function actSizes(n: number): readonly [number, number, number] {
  const full = Math.max(1, Math.floor(n));
  const first = Math.min(FIRST_ACT_MAX, full);
  const second = Math.min(full, Math.max(first, Math.round(full * SECOND_ACT_SHARE)));
  return [first, second, full];
}

/** The full band of a place: its last gig's band on the ladder, as the Grand Concert seats it. */
export function fullBand(world: WorldDef): number {
  return gigFor(world, GIGS_PER_VENUE - 1).band;
}

/**
 * The ladder gig whose wind-down and hold an act of `count` musicians borrows: the first gig that
 * seats at least that many (the last when none does). Returned with no feature spinner, moving
 * targets or deck roll: the show keeps its wall plain.
 */
export function gigForBand(world: WorldDef, count: number): GigDef {
  let chosen = gigFor(world, GIGS_PER_VENUE - 1);
  for (let index = 0; index < GIGS_PER_VENUE; index++) {
    const gig = gigFor(world, index);
    if (gig.band >= count) {
      chosen = gig;
      break;
    }
  }
  return { ...chosen, band: count, feature: false, moving: 0, roll: false, fill: 1 };
}

/** How hot the sun is `actSeconds` into an act: 1 at the start, 2 after HEAT_RAMP_S seconds. */
export function heat(actSeconds: number): number {
  return 1 + Math.max(0, actSeconds) / HEAT_RAMP_S;
}

/**
 * How fast wetness changes, per second, with the band's mean charge `mean` (0 to 1): GAIN * (m - 0.5)
 * above one half, DRAIN * (m - 0.5) * heat below it, the drain scaled by `drainScale`.
 */
export function wetnessRate(mean: number, actSeconds: number, drainScale = 1): number {
  const m = Math.min(1, Math.max(0, mean)) - NEUTRAL_CHARGE;
  if (m >= 0) return GAIN * m;
  return DRAIN * drainScale * m * heat(actSeconds);
}

/** What one step of wetness needs to know. */
export interface WetnessStep {
  readonly wetness: number;
  /** The mean charge of the musicians on stage, 0 to 1. */
  readonly mean: number;
  readonly actSeconds: number;
  readonly dtSeconds: number;
  readonly drainScale?: number;
  /** The lowest wetness may fall to (the first-show floor), 0 for none. */
  readonly floor?: number;
}

/** Wetness after `dtSeconds`, kept between the floor and WETNESS_MAX. */
export function stepWetness(step: WetnessStep): number {
  const next =
    step.wetness + wetnessRate(step.mean, step.actSeconds, step.drainScale) * step.dtSeconds;
  return Math.min(WETNESS_MAX, Math.max(step.floor ?? 0, next));
}

/** The wetness floor: FIRST_SHOW_FLOOR in a player's first show during acts 1 and 2 (`actIndex` 0 and 1), else none. */
export function floorFor(firstShow: boolean, actIndex: number): number {
  return firstShow && actIndex < FLOOR_ACTS ? FIRST_SHOW_FLOOR : 0;
}

/** The drain scale for a player who has dried out `streak` times running in this place. */
export function drainScaleFor(streak: number): number {
  return streak >= DRIED_OUT_STREAK_FOR_EASING ? EASED_DRAIN_SCALE : 1;
}

/** The dried-out streak after a show: one more when it dried out, back to none on a win. */
export function nextDryStreak(streak: number, driedOut: boolean): number {
  return driedOut ? streak + 1 : 0;
}

/** Stars are the acts completed, 0 to 3. */
export function starsForActs(actsCompleted: number): number {
  return Math.min(ACT_COUNT, Math.max(0, Math.floor(actsCompleted)));
}

/** What completing an act does. */
export interface ActOutcome {
  readonly actsCompleted: number;
  /** Wetness after the bonus. */
  readonly wetness: number;
  /** True when this was the last act: Splash Frenzy and the finish follow. */
  readonly finale: boolean;
  /** The act that walks on next, or null after the last. */
  readonly nextActIndex: number | null;
}

/** Completing act `actIndex` (0-based) with `wetness`: +0.25, and the next act or the finale. */
export function completeAct(actIndex: number, wetness: number): ActOutcome {
  const finale = actIndex >= ACT_COUNT - 1;
  return {
    actsCompleted: Math.min(ACT_COUNT, actIndex + 1),
    wetness: Math.min(WETNESS_MAX, wetness + ACT_WETNESS_BONUS),
    finale,
    nextActIndex: finale ? null : actIndex + 1,
  };
}

/** The coins an act's splash pays: ACT_BONUS_TICKS ticks of `fullPay` for each of `count` musicians, times the groove and the blaster. */
export function actBonus(
  count: number,
  fullPay: number,
  groove: number,
  coinBoost: number,
): number {
  return Math.round(count * fullPay * ACT_BONUS_TICKS * groove * coinBoost);
}

/** Where the play button goes: the same place when under three stars, else the next place in order (wrapping). */
export function nextPlaceId(placeIds: readonly string[], placeId: string, stars: number): string {
  if (stars < ACT_COUNT) return placeId;
  const at = placeIds.indexOf(placeId);
  if (at < 0) return placeId;
  return placeIds[(at + 1) % placeIds.length] ?? placeId;
}

/** The mean charge, 0 to 1, of musicians whose speeds are given as fractions of full. */
export function meanCharge(charges: readonly number[]): number {
  if (charges.length === 0) return 0;
  let sum = 0;
  for (const c of charges) sum += Math.min(1, Math.max(0, c));
  return sum / charges.length;
}
