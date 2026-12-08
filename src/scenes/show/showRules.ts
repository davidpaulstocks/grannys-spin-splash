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
export const GAIN = 0.22;
/** Wetness lost per second per unit of mean charge below one half, before the heat. */
export const DRAIN = 0.45;
/** The sun gets hotter the longer an act takes: heat is 1 + actSeconds / this. */
export const HEAT_RAMP_S = 30;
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
/** Splash Frenzy at the end of the Grand Finale, a celebration: longer. */
export const CELEBRATION_FRENZY_MS = 12000;
/** An act's bonus is this many pay ticks of a full-speed band, times the groove and the blaster. */
export const ACT_BONUS_TICKS = 6;

/** How long a musician holds full speed before it starts to wind down, by act, ms (a scramble: it does not stay going). */
export const ACT_HOLD_MS: readonly number[] = [1600, 1300, 1000];
/** How much faster than the venue's base wind-down a musician slows, by act (before the crowd's easing). */
export const ACT_DECAY_SCALE: readonly number[] = [1.7, 2.7, 1.8];
/**
 * One stream can only keep so many musicians going, so a crowd winds down more gently: bands up to
 * this many are at the act's full wind-down, bigger ones are eased by this over their size, never
 * below CROWD_MIN_FACTOR. (Measured with the dev bot: without it the Pirate Ship's second act, 11
 * musicians, and every third act were beyond a steady player.)
 */
export const CROWD_REF = 7;
export const CROWD_MIN_FACTOR = 0.3;

/** The share of an act's wind-down that a band of `count` takes: 1 up to CROWD_REF, then CROWD_REF / count. */
export function crowdFactor(count: number): number {
  return Math.max(CROWD_MIN_FACTOR, Math.min(1, CROWD_REF / Math.max(1, count)));
}

/** An act's progress (0 to 1) rises while the mean charge is above this... */
export const STAR_MIN_MEAN = 0.55;
/** ...at up to this much a second (a full band wins an act in about nine seconds)... */
export const STAR_FILL_PER_S = 0.11;
/** ...and falls by this much a second when the mean charge is below it. */
export const STAR_DRAIN_PER_S = 0.03;
/** The whole band at full speed at once adds this at a stroke, at most once in this many ms. */
export const FULL_BAND_BONUS = 0.35;
export const FULL_BAND_BONUS_GAP_MS = 4000;

/** An act's progress after `dtSeconds` with the band's mean charge `mean`: filling above STAR_MIN_MEAN, draining below. */
export function stepProgress(progress: number, mean: number, dtSeconds: number): number {
  const m = Math.min(1, Math.max(0, mean));
  const rate =
    m > STAR_MIN_MEAN
      ? (STAR_FILL_PER_S * (m - STAR_MIN_MEAN)) / (1 - STAR_MIN_MEAN)
      : -STAR_DRAIN_PER_S;
  return Math.min(1, Math.max(0, progress + rate * dtSeconds));
}

/** Progress after a full band at full speed: the bonus, only when the last one was FULL_BAND_BONUS_GAP_MS or more ago. */
export function withFullBandBonus(
  progress: number,
  msSinceLastBonus: number,
): { readonly progress: number; readonly gained: boolean } {
  if (msSinceLastBonus < FULL_BAND_BONUS_GAP_MS) return { progress, gained: false };
  return { progress: Math.min(1, progress + FULL_BAND_BONUS), gained: true };
}

/** After an Encore the show resumes with this wetness and every musician on stage at this share of full speed. */
export const ENCORE_WETNESS = 0.6;
export const ENCORE_SPEED_SHARE = 0.5;

/** A full-speed instrument's coins on one pay tick (GigScore's table), for sizing what visitors and the chest pay. */
export const FULL_TICK_PAY = 4;
/** What a visitor's thefts and payouts are sized from: this many pay ticks of the full band, as a gig's third star target stands for. */
export const VISITOR_SCALE_TICKS = 25;
/** The chest's coins when every blaster is owned: this many full-band pay ticks of the place. */
export const CHEST_COIN_TICKS = 10;

/** The coins a visitor's payouts are sized from: `VISITOR_SCALE_TICKS` ticks of the full band at the blaster's boost. */
export function visitorScale(band: number, coinBoost: number): number {
  return Math.round(band * FULL_TICK_PAY * VISITOR_SCALE_TICKS * coinBoost);
}

/** The coins the chest holds when there is no blaster left to give: ten full-band pay ticks. */
export function chestCoins(band: number, coinBoost: number): number {
  return Math.round(band * FULL_TICK_PAY * CHEST_COIN_TICKS * coinBoost);
}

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
 * The wall an act of `count` musicians is laid out as: the first ladder gig that seats at least
 * that many (the last when none does), but with the act's own hold and wind-down (ACT_HOLD_MS,
 * ACT_DECAY_SCALE). Returned with no feature spinner, moving
 * targets or deck roll: the show keeps its wall plain.
 */
export function gigForBand(world: WorldDef, count: number, act = 0): GigDef {
  let chosen = gigFor(world, GIGS_PER_VENUE - 1);
  for (let index = 0; index < GIGS_PER_VENUE; index++) {
    const gig = gigFor(world, index);
    if (gig.band >= count) {
      chosen = gig;
      break;
    }
  }
  const at = Math.min(ACT_HOLD_MS.length - 1, Math.max(0, act));
  return {
    ...chosen,
    band: count,
    feature: false,
    moving: 0,
    roll: false,
    fill: 1,
    holdMs: ACT_HOLD_MS[at] ?? chosen.holdMs,
    decayScale: (ACT_DECAY_SCALE[at] ?? 1) * crowdFactor(count),
  };
}

/**
 * Each act opens cool: the sun takes this long to reach its ordinary heat, so a band that starts
 * silent is not dried out before the player has had a chance to play it (measured 2026-12-08:
 * without it an untouched show ended 2.6 s after GO).
 */
export const COOL_START_S = 14;

/** How hot the sun is `actSeconds` into an act: nothing at the start, 1 after COOL_START_S, 2 after a further HEAT_RAMP_S. */
export function heat(actSeconds: number): number {
  const t = Math.max(0, actSeconds);
  return t < COOL_START_S ? t / COOL_START_S : 1 + (t - COOL_START_S) / HEAT_RAMP_S;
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
