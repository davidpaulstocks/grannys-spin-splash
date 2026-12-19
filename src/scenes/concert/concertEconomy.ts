import { GUN_LADDER } from '../../entities/gun/gun.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { PAY_TICK_MS, payFor } from '../game/gigPay';
import { PAY_SCALE } from '../show/payScale';
import {
  FIRST_PLACE_PADLOCK_SHARES,
  PADLOCK_SHARES,
  SEATS_FIRST_PLACES,
  SEATS_STEP_EVERY,
} from './concert.data';
import type { ConcertEconomy } from './concertEconomy.types';
import {
  BLASTER_PLACE_STEP,
  BLASTER_REF_SHARE,
  BLASTER_WAIT_S,
  BLASTER_WAIT_TABLE_S,
  GAP_DISCOUNT_PLACES,
  THIRD_PADLOCK_GAP_DISCOUNT,
  BLASTER_GROWTH_PLACE_CAP,
  FIRST_PLACE_SEAT_WAIT_S,
  LATE_RUNG_DEFICIT,
  PLACE_PACE,
  PRICED_RUNG_BY_PLACE,
  HELPER_FASTEST_MS,
  HELPER_FREED_CAP,
  HELPER_INCOME_SHARE,
  HELPER_MAX_LEVEL,
  HELPER_SLOWEST_MS,
  MAX_SEATS,
  MIDDLING_FULL_SHARE,
  MIDDLING_GROOVE,
  PADLOCK_BONUS_S,
  PASSIVE_SHARE,
  PRICE_DIGITS,
  RUNGS_PER_PLACE,
  SEAT_RUNG_PROGRESS_LATER,
  SEAT_RUNG_PROGRESS_PLACES,
  SEAT_WAIT_EXTRA_STEP_S,
  STACK_CAP,
  SEAT_WAIT_S,
  VARIANT_PRICE_BASIS,
  VARIANT_PRICE_FROM_PLACE,
} from './concertEconomy.data';

const MS_PER_SECOND = 1000;

/** `value` rounded to `digits` significant figures (never below 1). */
function roundPrice(value: number): number {
  if (value < 1) return 1;
  const unit = 10 ** (Math.floor(Math.log10(value)) - PRICE_DIGITS + 1);
  return Math.max(1, Math.round(value / unit) * unit);
}

/** The coin boost of blaster rung `rung` (0 is the starter), clamped to the ladder. */
export function rungBoost(rung: number): number {
  const index = Math.min(GUN_LADDER.length - 1, Math.max(0, Math.floor(rung)));
  return GUN_LADDER[index]?.coinBoost ?? 1;
}

/** The rung a middling player is expected to hold when a place opens (see `PRICED_RUNG_BY_PLACE`). */
export function expectedRung(place: number): number {
  const early = PRICED_RUNG_BY_PLACE[place];
  if (early !== undefined) return early;
  const last = PRICED_RUNG_BY_PLACE.length - 1;
  const base = PRICED_RUNG_BY_PLACE[last] ?? 0;
  return Math.max(base, (place - LATE_RUNG_DEFICIT) * RUNGS_PER_PLACE);
}

/** How many of a place's waits the table's pace scales to: later places run longer, then stay. */
export function placePace(place: number): number {
  const last = PLACE_PACE[PLACE_PACE.length - 1] ?? 1;
  return PLACE_PACE[place] ?? last;
}

/** The place a blaster rung (1 and up) belongs to. */
export function rungPlace(rung: number): number {
  return Math.floor((Math.max(1, rung) - 1) / RUNGS_PER_PLACE);
}

/** Seats a place holds when full: the opening table in `concert.data.ts`, then one more every two places up to `MAX_SEATS`. */
export function seatsForPlace(place: number): number {
  const opening = SEATS_FIRST_PLACES[place];
  if (opening !== undefined) return opening;
  const last = SEATS_FIRST_PLACES[SEATS_FIRST_PLACES.length - 1] ?? MAX_SEATS;
  const extra = Math.floor((place - SEATS_FIRST_PLACES.length) / SEATS_STEP_EVERY) + 1;
  return Math.min(MAX_SEATS, last + extra);
}

/** Coins one musician earns a second for a middling player holding blaster `rung`. */
export function incomePerMusician(rung: number): number {
  const ticks = MS_PER_SECOND / PAY_TICK_MS;
  const average =
    MIDDLING_FULL_SHARE * payFor(SpinnerState.FULL) +
    (1 - MIDDLING_FULL_SHARE) * payFor(SpinnerState.SLOW);
  return average * ticks * MIDDLING_GROOVE * rungBoost(rung) * PAY_SCALE;
}

/** What prices are set against: a musician's nominal income with the variants' expected lift. */
function priceBasis(rung: number, place: number): number {
  return incomePerMusician(rung) * (place >= VARIANT_PRICE_FROM_PLACE ? VARIANT_PRICE_BASIS : 1);
}

/** The helpers' income multiplier: freed bandleaders at the throw speed of `level`. */
export function helperMultiplier(freed: number, level: number): number {
  const speed = HELPER_SLOWEST_MS / helperIntervalMs(level);
  return 1 + Math.min(HELPER_FREED_CAP, Math.max(0, freed)) * HELPER_INCOME_SHARE * speed;
}

/** The helpers' throw interval, ms: 1,200 at level 0 down to 400 at the top level. */
export function helperIntervalMs(level: number): number {
  const t = Math.min(1, Math.max(0, level / HELPER_MAX_LEVEL));
  return HELPER_SLOWEST_MS + (HELPER_FASTEST_MS - HELPER_SLOWEST_MS) * t;
}

/**
 * Coins a second the band earns: `seats` musicians, blaster `rung`, helpers, for a player of
 * `skill`. `bandMultiplier` is the band's mean variant multiplier (1 with none; see
 * `averageMultiplier` in variants/variantRules.ts).
 */
export function incomePerSecond(
  seats: number,
  rung: number,
  freed: number,
  helperLevel: number,
  skill: number,
  bandMultiplier = 1,
): number {
  const stack = Math.min(STACK_CAP, helperMultiplier(freed, helperLevel) * bandMultiplier);
  return seats * incomePerMusician(rung) * stack * skill;
}

/** What variants, fronts and guests may add to one musician's pay: their product, never more than `STACK_CAP`. */
export function cappedStack(...factors: number[]): number {
  return Math.min(
    STACK_CAP,
    factors.reduce((a, b) => a * b, 1),
  );
}

/**
 * The live pay weight of one musician: its variant's multiplier, lowered so that with the front's
 * or guest's coin scale their product never passes `STACK_CAP` (groove, blaster and Frenzy are not in it).
 */
export function liveWeight(variantWeight: number, coinScale: number): number {
  return Math.min(variantWeight, STACK_CAP / Math.max(1, coinScale));
}

/** Price of seat number `seat` (2 and up) in `place`: seconds of the nominal band's income, with the blaster expected by then. */
export function seatPrice(place: number, seat: number): number {
  const table = SEAT_WAIT_S[seat - 2];
  const last = SEAT_WAIT_S[SEAT_WAIT_S.length - 1] ?? 0;
  const wait = table ?? last + (seat - 1 - SEAT_WAIT_S.length) * SEAT_WAIT_EXTRA_STEP_S;
  const first = place === 0 ? FIRST_PLACE_SEAT_WAIT_S[seat - 2] : undefined;
  const scaled = first ?? wait * placePace(place);
  const share = place < SEAT_RUNG_PROGRESS_PLACES ? 1 : SEAT_RUNG_PROGRESS_LATER;
  const progress = (share * (seat - 1)) / seatsForPlace(place);
  const rung = expectedRung(place) + Math.round(RUNGS_PER_PLACE * progress);
  const gap = place < GAP_DISCOUNT_PLACES && seat > secondPadlockSeats(place);
  const ease = gap ? 1 - THIRD_PADLOCK_GAP_DISCOUNT : 1;
  return roundPrice(scaled * (seat - 1) * priceBasis(rung, place) * ease);
}

/** The band size at which a place's second padlock comes due (the seats after it are the third padlock's gap). */
function secondPadlockSeats(place: number): number {
  const shares = place === 0 ? FIRST_PLACE_PADLOCK_SHARES : PADLOCK_SHARES;
  return Math.ceil(seatsForPlace(place) * shares[1]);
}

/** The formula's price of blaster rung `rung` before the "never cheaper than the one before" floor. */
function rawBlasterPrice(rung: number): number {
  const place = rungPlace(rung);
  return roundPrice(
    (BLASTER_WAIT_TABLE_S[rung - 1] ?? BLASTER_WAIT_S) *
      (1 + BLASTER_PLACE_STEP * Math.min(place, BLASTER_GROWTH_PLACE_CAP)) *
      BLASTER_REF_SHARE *
      seatsForPlace(place) *
      priceBasis(rung - 1, place),
  );
}

const blasterPrices: number[] = [0];

/** Price of blaster rung `rung` (1 and up): seconds of half the full band's income with the blaster before it, never below the rung before's price. */
export function blasterPrice(rung: number): number {
  for (let r = blasterPrices.length; r <= rung; r++) {
    blasterPrices[r] = Math.max(rawBlasterPrice(r), blasterPrices[r - 1] ?? 0);
  }
  return blasterPrices[rung] ?? 0;
}

/** Coins a second a restored `place` pays while the player is elsewhere. */
export function passiveIncome(place: number): number {
  return PASSIVE_SHARE * seatsForPlace(place) * incomePerMusician(expectedRung(place + 1));
}

/** Bonus a padlock pays (`padlock` 0 to 2) in `place`: seconds of the full band's income. */
export function padlockBonus(place: number, padlock: number): number {
  const seconds = PADLOCK_BONUS_S[padlock] ?? 0;
  return roundPrice(seconds * seatsForPlace(place) * incomePerMusician(expectedRung(place)));
}

/** The index of `placeId` on the journey (the first place for an unknown id). */
function placeIndex(placeId: string): number {
  return Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === placeId),
  );
}

/** The economy as the Concert's scene and buy bar read it. */
export const CONCERT_ECONOMY: ConcertEconomy = {
  seatPrice: (placeId, seat) => seatPrice(placeIndex(placeId), seat),
  // The blaster's own coin boost is applied by the pay clock; the per-place scale is the show's pay scale.
  incomeScale: () => PAY_SCALE,
  blasterPrice,
};
