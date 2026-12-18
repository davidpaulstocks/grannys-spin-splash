import { GUN_LADDER } from '../../entities/gun/gun.data';
import {
  BLASTER_DISCLOSE_SHARE,
  BUS_S,
  CLIMAX_S,
  HELPER_MAX_LEVEL,
  PADLOCK_ACHIEVE_S,
  FRONT_FULL_SHARE,
  MULT_SAMPLE_S,
  PADLOCK_SHARES,
  PLACE_COUNT,
  RAIN_REACH_SHARE,
  SIM_SEED,
  PLAYER_SKILL,
  REACTION_S,
  SIM_STEP_S,
} from './concertEconomy.data';
import {
  PATH_HEAD_START,
  PRIZE_BLASTER_RUNGS,
  PRIZE_BONUS_S,
  PRIZE_CHEST_S,
  RECORD_AVG_MULT,
} from './prizePath.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { padlockMilestones } from './concertRules';
import { isPrizeStep, prizeAt } from './prizePath';
import { FRONT_LENGTH_MS } from './events/weather.data';
import { firstFrontMs, nextFrontGapMs, pickFront } from './events/weatherRules';
import { multiplierOf, rollShiny, rollWet } from './variants/variantRules';
import { averageMultiplier } from './variants/variantRules';
import type { VariantKind } from './variants/variant.data';
import {
  blasterPrice,
  incomePerSecond,
  padlockBonus,
  passiveIncome,
  seatPrice,
  seatsForPlace,
} from './concertEconomy';

/** Which model player to simulate. */
export type PlayerKind = keyof typeof PLAYER_SKILL;

/** What a simulated session produced. */
export interface SimResult {
  /** Seconds at which each purchase was made. */
  readonly purchaseAt: number[];
  /** What each purchase was, in step with `purchaseAt`. */
  readonly purchaseKind: Item[];
  /** Seconds from each purchase (or the start) until the next item was affordable, with the moment it became so. */
  readonly waits: { readonly at: number; readonly wait: number }[];
  /** Seconds at which the first seat became affordable. */
  firstAffordableAt: number;
  /** Seconds at which the first new blaster was bought (Infinity if never). */
  firstBlasterAt: number;
  /** Seconds at which each Gold Record was won (prize 1 first). */
  readonly prizeAt: number[];
  /** Seconds at which each place was restored. */
  readonly restoredAt: number[];
  /** The blaster rung held as each place was restored. */
  readonly rungAtRestore: number[];
  /** The most the bank ever held, as a multiple of the dearest item on the bar. */
  maxBankRatio: number;
  /** Seconds at which that peak happened. */
  maxBankRatioAt: number;
  /** The band's mean variant multiplier, sampled through play (seconds of play, multiplier). */
  readonly multSamples: { readonly at: number; readonly mult: number }[];
  /** The biggest number seen: a price, a bonus, an income or the bank. */
  maxNumber: number;
}

export type Item = 'seat' | 'blaster';
interface Offer {
  readonly kind: Item;
  readonly price: number;
}

/**
 * Plays a whole concert journey as a model player: buys the visible item it can afford (blaster
 * first, then a seat; helpers level up by themselves, one per place freed), breaks each padlock `PADLOCK_ACHIEVE_S` after the
 * band reaches its size, then rides the bus on. Runs until `places` are restored or `maxSeconds`.
 */
export function simulateConcert(
  kind: PlayerKind,
  maxSeconds: number,
  places = PLACE_COUNT,
): SimResult {
  const skill = PLAYER_SKILL[kind];
  const reaction = REACTION_S[kind];
  const result: SimResult = {
    purchaseAt: [],
    purchaseKind: [],
    waits: [],
    firstAffordableAt: Infinity,
    firstBlasterAt: Infinity,
    prizeAt: [],
    restoredAt: [],
    rungAtRestore: [],
    maxBankRatio: 0,
    maxBankRatioAt: 0,
    multSamples: [],
    maxNumber: 0,
  };
  let bank = 0;
  let place = 0;
  let seats = 1;
  let rung = 0;
  let padlocks = 0;
  /** Padlocks broken across the tour (each is a step on the prize path). */
  let totalPadlocks = 0;
  let reachedAt: number[] = [];
  let busUntil = 0;
  /** Seconds in which the player could buy (the climax and the bus do not count). */
  let playClock = 0;
  let lastPurchasePlay = 0;
  let affordableSince: number | null = null;
  let nextActionAt = 0;
  /** The blaster button is introduced once (half its price held, or the first padlock) and then stays. */
  let blasterShown = false;
  const lastRung = GUN_LADDER.length - 1;
  const rng = seededRandom(SIM_SEED);
  /** Variants by seat in the current place, and whether any shiny has ever been seen. */
  let variants: Record<number, VariantKind> = {};
  let shinySeen = false;
  let purchases = 0;
  /** The next front's start and end, in play seconds, and the one on. */
  let frontAt = firstFrontMs() / 1000;
  let frontEnd = -1;
  let frontKind: string | null = null;
  let firstFront = true;
  let nextSample = 0;
  const give = (seat: number, kind: VariantKind): void => {
    if (multiplierOf(kind) > multiplierOf(variants[seat])) variants[seat] = kind;
    if (kind === 'shiny') shinySeen = true;
  };

  const offers = (): Offer[] => {
    const list: Offer[] = [];
    if (seats < seatsForPlace(place))
      list.push({ kind: 'seat', price: seatPrice(place, seats + 1) });
    if (rung < lastRung) {
      const price = blasterPrice(rung + 1);
      if (bank >= price * BLASTER_DISCLOSE_SHARE) blasterShown = true;
      if (blasterShown) list.push({ kind: 'blaster', price });
    }
    return list;
  };

  for (let t = 0; t < maxSeconds && result.restoredAt.length < places; t += SIM_STEP_S) {
    if (t < busUntil) {
      bank += passiveTotal(result.restoredAt.length) * SIM_STEP_S;
      continue;
    }
    playClock += SIM_STEP_S;
    if (playClock >= frontAt) {
      const kindNow = pickFront(
        { placeIndex: place, playMs: playClock * 1000, first: firstFront, menaceOut: false },
        rng,
      );
      firstFront = false;
      frontKind = kindNow;
      frontEnd = playClock + FRONT_LENGTH_MS[kindNow] / 1000;
      frontAt = playClock + nextFrontGapMs(rng) / 1000;
      for (let seat = 0; seat < seats; seat++) {
        if (kindNow === 'rain' && rng() < RAIN_REACH_SHARE[kind] && rollWet(rng)) give(seat, 'wet');
        if (kindNow === 'rainbow' && rng() < FRONT_FULL_SHARE[kind]) give(seat, 'rainbow');
      }
      if (kindNow === 'goldenHour') give(Math.floor(rng() * seats), 'gold');
    }
    if (playClock >= frontEnd) frontKind = null;
    const bandMult = averageMultiplier(variants, seats) * (frontKind === 'goldenHour' ? 2 : 1);
    if (playClock >= nextSample) {
      result.multSamples.push({ at: playClock, mult: averageMultiplier(variants, seats) });
      nextSample += MULT_SAMPLE_S;
    }
    bank +=
      (incomePerSecond(seats, rung, place, helperLevel(place), skill, bandMult) +
        passiveTotal(place)) *
      SIM_STEP_S;

    for (let i = 0; i < PADLOCK_SHARES.length; i++) {
      const size =
        padlockMilestones(seatsForPlace(place), MAP_PLACES[place]?.id)[i] ?? seatsForPlace(place);
      if (seats >= size && reachedAt[i] === undefined) reachedAt[i] = t;
      if (
        padlocks === i &&
        reachedAt[i] !== undefined &&
        t - (reachedAt[i] ?? 0) >= PADLOCK_ACHIEVE_S
      ) {
        padlocks++;
        totalPadlocks++;
        bank += padlockBonus(place, i);
        const step = totalPadlocks + PATH_HEAD_START;
        const prize = isPrizeStep(step) ? prizeAt(step) : null;
        if (prize) {
          const income = incomePerSecond(seats, rung, place, helperLevel(place), 1);
          const chest = prize.kind === 'coins' || prize.kind === 'golden' ? PRIZE_CHEST_S : 0;
          bank += income * (PRIZE_BONUS_S * RECORD_AVG_MULT + chest);
          if (prize.kind === 'blaster') rung = Math.min(lastRung, rung + PRIZE_BLASTER_RUNGS);
          result.prizeAt.push(t);
        }
        if (i === 0) blasterShown = true;
      }
    }
    if (padlocks >= PADLOCK_SHARES.length) {
      busUntil = t + CLIMAX_S + BUS_S;
      result.restoredAt.push(busUntil);
      result.rungAtRestore.push(rung);
      place++;
      seats = 1;
      variants = {};
      padlocks = 0;
      reachedAt = [];
      continue;
    }

    const list = offers();
    const cheapest = list.reduce((m, o) => Math.min(m, o.price), Infinity);
    const dearest = list.reduce((m, o) => Math.max(m, o.price), 0);
    if (list.length > 0 && bank / dearest > result.maxBankRatio) {
      result.maxBankRatio = bank / dearest;
      result.maxBankRatioAt = t;
    }
    result.maxNumber = Math.max(result.maxNumber, bank, dearest);
    if (affordableSince === null && bank >= cheapest) {
      affordableSince = t;
      result.waits.push({ at: t, wait: playClock - lastPurchasePlay });
      if (result.firstAffordableAt === Infinity) result.firstAffordableAt = t;
    }
    if (affordableSince === null || t < nextActionAt) continue;
    const pick =
      list.find((o) => o.kind === 'blaster' && bank >= o.price) ??
      list.find((o) => o.kind === 'seat' && bank >= o.price);
    if (!pick) continue;
    bank -= pick.price;
    if (pick.kind === 'seat') {
      seats++;
      purchases++;
      if (rollShiny(purchases, shinySeen, rng)) give(seats - 1, 'shiny');
    } else if (pick.kind === 'blaster') {
      rung++;
      if (result.firstBlasterAt === Infinity) result.firstBlasterAt = t;
    }
    result.purchaseAt.push(t);
    result.purchaseKind.push(pick.kind);
    lastPurchasePlay = playClock;
    affordableSince = null;
    nextActionAt = t + reaction;
  }
  return result;

  /** Passive coins a second from the first `restored` places. */
  function passiveTotal(restored: number): number {
    let sum = 0;
    for (let p = 0; p < restored; p++) sum += passiveIncome(p);
    return sum;
  }
}

/** The helper level in the place with index `place`: one step per place freed, up to the cap (no purchase). */
export function helperLevel(place: number): number {
  return Math.min(HELPER_MAX_LEVEL, place);
}

/** A small seeded random source (mulberry32), so the simulation is the same every run. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
