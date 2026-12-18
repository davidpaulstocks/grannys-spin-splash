/**
 * The rules of the Show (docs/DRY_SPELL_PLAN.md section 2), pure so they are unit-tested: how big
 * each act's band is, how an act's progress moves, what completing an act does, the gentle
 * floor and the easing for a player who keeps running out of water, and how many stars a show
 * earned. The act's clock (the water bar) is in `showClock.ts`. Every number is a named constant, taken from the plan.
 */

import { GIGS_PER_VENUE, gigFor, type GigDef } from '../../entities/world/gigs.data';
import type { WorldDef } from '../../entities/world/world.types';

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { rampFor } from './journeyRamp';
import { depthFor, movingFor } from './skill/skillRules';

/** A show is three acts, and its stars are the acts completed. */
export const ACT_COUNT = 3;
/** The first act never has more than this many musicians. */
export const FIRST_ACT_MAX = 4;
/** The second act is this share of the full band, rounded. */
export const SECOND_ACT_SHARE = 0.6;

/**
 * The wetness life is gone (2026-12-08): the water bar is the act's clock (`showClock.ts`). In a
 * player's first show, in acts 1 and 2, the bar stops at this share of the act's limit and waits.
 */
export const FIRST_SHOW_FLOOR = 0.15;
export const FLOOR_ACTS = 2;
/** Running out of water this many times running in one place eases the next try (limits get longer). */
export const DRIED_OUT_STREAK_FOR_EASING = 2;

/** The splash wave after an act: the picture pulses and coins are paid, then the next act walks on. */
export const WAVE_MS = 1500;
/** Musicians already on stage slide to their new places within this long. */
export const SLIDE_MS = 500;
/**
 * Splash Frenzy at the end of the third act. It was 8 s; in Poki's third playtest of the show
 * (2026-12-08, build 08e) four of the seven players who won the first show left in the 23 to 27
 * seconds between winning act three and the next show starting, two of them during the Frenzy.
 */
export const FINALE_FRENZY_MS = 3000;
/**
 * The Frenzy length the economy model (prices, the journey simulation) was derived with. The real
 * Frenzy was shortened by a quarter on 2026-12-15 (players left in the climax); the model keeps its
 * number so no price moves, which leaves the model about a second of double pay generous.
 */
export const FRENZY_PAY_MODEL_MS = 4000;
/** Splash Frenzy at the end of the Grand Finale, a celebration: longer. */
export const CELEBRATION_FRENZY_MS = 12000;
/** An act's bonus is this many pay ticks of a full-speed band, times the groove and the blaster. */
export const ACT_BONUS_TICKS = 6;

/** How long a musician holds full speed before it starts to wind down, by act, ms (a scramble: it does not stay going). */
export const ACT_HOLD_MS: readonly number[] = [2000, 1600, 1300];
/** How much faster than the venue's base wind-down a musician slows, by act (before the crowd's easing). */
/* Eased after the same playtest (they were 1.7 / 2.7 / 1.8 with holds of 1.6 / 1.3 / 1.0 s): real newcomers kept one or two instruments going where a driven player kept the band. */
export const ACT_DECAY_SCALE: readonly number[] = [1.2, 1.8, 1.5];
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

/**
 * An act's progress (0 to 1) rises while the mean charge is above this. It was 0.55, with the star
 * draining below it; in Poki's first playtest of the show (2026-12-08, build 08c) nobody finished
 * act two, and two phone players spent 50 and 110 seconds in act one, keeping one or two of four
 * instruments going the whole time, without the star ever filling. So any music now fills the star,
 * in proportion to how much of the band is playing, and the star never drains: the clock is the
 * only thing a player can lose to.
 */
export const STAR_MIN_MEAN = 0.1;
/** ...at up to this much a second (a full band wins an act in about nine seconds). */
export const STAR_FILL_PER_S = 0.11;
/** The whole band at full speed at once adds this at a stroke, at most once in this many ms. */
export const FULL_BAND_BONUS = 0.35;
export const FULL_BAND_BONUS_GAP_MS = 4000;

/** An act's progress after `dtSeconds` with the band's mean charge `mean`: filling above STAR_MIN_MEAN, holding below. */
export function stepProgress(progress: number, mean: number, dtSeconds: number): number {
  const m = Math.min(1, Math.max(0, mean));
  const rate =
    m > STAR_MIN_MEAN ? (STAR_FILL_PER_S * (m - STAR_MIN_MEAN)) / (1 - STAR_MIN_MEAN) : 0;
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

/** After an Encore every musician on stage is at this share of full speed (the clock gets ENCORE_TIME_S). */
export const ENCORE_SPEED_SHARE = 0.5;

/** A full-speed instrument's coins on one pay tick (GigScore's table), for sizing what visitors and the chest pay. */
export const FULL_TICK_PAY = 4;
/** What a visitor's thefts and payouts are sized from: this many pay ticks of the full band, as a gig's third star target stands for. */
export const VISITOR_SCALE_TICKS = 25;
/** The coins a visitor's payouts are sized from: `VISITOR_SCALE_TICKS` ticks of the full band at the blaster's boost. */
export function visitorScale(band: number, coinBoost: number): number {
  return Math.round(band * FULL_TICK_PAY * VISITOR_SCALE_TICKS * coinBoost);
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
    ...movingGig(world, count, act),
    roll: false,
    fill: 1,
    holdMs: ACT_HOLD_MS[at] ?? chosen.holdMs,
    decayScale: (ACT_DECAY_SCALE[at] ?? 1) * crowdFactor(count) * rampFor(world.id).decay,
  };
}

/** The share of the act's limit the bar stops at: FIRST_SHOW_FLOOR in a player's first show during acts 1 and 2 (`actIndex` 0 and 1), else none. */
export function floorFor(firstShow: boolean, actIndex: number): number {
  return firstShow && actIndex < FLOOR_ACTS ? FIRST_SHOW_FLOOR : 0;
}

/** True for a player who has run out of water `streak` times running in this place: the limits are longer. */
export function isEased(streak: number): boolean {
  return streak >= DRIED_OUT_STREAK_FOR_EASING;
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
  /** True when this was the last act: Splash Frenzy and the finish follow. */
  readonly finale: boolean;
  /** The act that walks on next, or null after the last. */
  readonly nextActIndex: number | null;
}

/** Completing act `actIndex` (0-based): the next act or the finale. */
export function completeAct(actIndex: number): ActOutcome {
  const finale = actIndex >= ACT_COUNT - 1;
  return {
    actsCompleted: Math.min(ACT_COUNT, actIndex + 1),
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

/** The moving targets and depth of an act's wall (skill/skillRules.ts): a taste in the Garden, more from the Kitchen on. */
function movingGig(
  world: WorldDef,
  count: number,
  act: number,
): Pick<GigDef, 'moving' | 'movingRange' | 'depth'> {
  const index = MAP_PLACES.findIndex((p) => p.id === world.id);
  const m = movingFor(index, act, count);
  return { moving: m.n, movingRange: m.range, depth: depthFor(index) };
}

/** In a player's first show, seat 1 is already spinning at this speed (medium) before GO, so the first coin lands at once. */
export const FIRST_SHOW_WARM_SPEED = 60;
/** How long that warm spin holds without decaying once GO has come, ms: past the first pay tick. */
export const FIRST_SHOW_WARM_HOLD_MS = 1500;
