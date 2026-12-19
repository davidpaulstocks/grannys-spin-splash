import { GUN_LADDER } from '../../entities/gun/gun.data';
import {
  BLASTER_DISCLOSE_SHARE,
  BLASTER_PAUSE_S,
  BUS_S,
  CLIMAX_S,
  NEWCOMER_CATCH_S,
  NEWCOMER_FIRST_THIRD_S,
  NEWCOMER_PADLOCK_ACHIEVE_S,
  PADLOCK_ACHIEVE_S,
  FRONT_FULL_SHARE,
  MULT_SAMPLE_S,
  PADLOCK_SHARES,
  PLACE_COUNT,
  RAIN_REACH_SHARE,
  SIM_SEED,
  INCOME_WINDOW_S,
  SAVING_WINDOW_S,
  PLAYER_SKILL,
  REACTION_S,
  SIM_STEP_S,
} from './concertEconomy.data';
import {
  achieveWithMercy,
  mercyMultiplier,
  mercyStartMs,
  placeStartGift,
} from './mercy/mercyRules';
import { afterBreakGift, stallBreakS } from './mercy/stallRules';
import { chestCoins } from './chest/placeChest';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { openingSeatsFor, padlockMilestones } from './concertRules';
import { FRONT_LENGTH_MS } from './events/weather.data';
import { firstFrontMs, nextFrontGapMs, pickFront } from './events/weatherRules';
import { averageMultiplier, multiplierOf, rollShiny, rollWet } from './variants/variantRules';
import type { VariantKind } from './variants/variant.data';
import { helperLevel, newcomerTip, seededRandom } from './concertSimUtil';
import { emptyIncome, splitBandIncome } from './concertSimLedger';
import type { Item, Offer, PlayerKind, SimResult } from './concertSim.types';
import {
  blasterPrice,
  helperMultiplier,
  incomePerMusician,
  incomePerSecond,
  padlockBonus,
  passiveIncome,
  seatPrice,
  seatsForPlace,
} from './concertEconomy';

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
    padlockAt: [],
    restoredAt: [],
    rungAtRestore: [],
    maxBankRatio: 0,
    maxBankRatioAt: 0,
    multSamples: [],
    blasterAt: [],
    income: emptyIncome(),
    maxStack: 0,
    maxNumber: 0,
  };
  const ledger = emptyIncome();
  let bank = 0;
  let place = 0;
  let seats = 1;
  let rung = 0;
  let padlocks = 0;
  let reachedAt: number[] = [];
  let busUntil = 0;
  /** Seconds in which the player could buy (the climax and the bus do not count). */
  let playClock = 0;
  let lastPurchasePlay = 0;
  /** The mercy clock's head start in a new place, ms (the wait itself is still counted from the last purchase). */
  let mercyHeadMs = 0;
  let lastKind: Item | 'start' = 'start';
  /** Play seconds with the next chair out of reach (the chair tip). */
  let outOfReachS = 0;
  let affordableSince: number | null = null;
  let nextActionAt = 0;
  /** The blaster button is introduced once (half its price held, or the first padlock) and then stays. */
  let blasterShown = false;
  /** No blaster arrives before this play second (the pause after each one). */
  let pauseUntil = 0;
  /** The pause after a paid blaster: a treasure chest never lands inside it. */
  let paidPauseUntil = 0;
  const lastRung = GUN_LADDER.length - 1;
  const rng = seededRandom(SIM_SEED);
  let variants: Record<number, VariantKind> = {};
  let shinySeen = false;
  let purchases = 0;
  let frontAt = firstFrontMs() / 1000;
  let frontEnd = -1;
  let frontKind: string | null = null;
  let firstFront = true;
  let nextSample = 0;
  const give = (seat: number, kind: VariantKind): void => {
    if (multiplierOf(kind) > multiplierOf(variants[seat])) variants[seat] = kind;
    shinySeen ||= kind === 'shiny';
  };

  const offers = (): Offer[] => {
    const list: Offer[] = [];
    if (seats < seatsForPlace(place))
      list.push({ kind: 'seat', price: seatPrice(place, seats + 1) });
    if (rung < lastRung && playClock >= pauseUntil) {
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
    // Mercy (mercy/): the pay swells the longer nothing is bought, in the first places.
    const mercy = mercyMultiplier((playClock - lastPurchasePlay) * 1000 + mercyHeadMs, place);
    const bandIncome =
      incomePerSecond(seats, rung, place, helperLevel(place), skill, bandMult) * mercy;
    const nominal = seats * incomePerMusician(rung) * skill;
    const helperMult = helperMultiplier(place, helperLevel(place));
    result.maxStack = Math.max(result.maxStack, bandIncome / Math.max(1e-9, nominal));
    if (playClock <= INCOME_WINDOW_S) {
      splitBandIncome(
        ledger,
        nominal,
        helperMult,
        bandIncome,
        variants,
        seats,
        frontKind === 'goldenHour',
        SIM_STEP_S,
      );
      ledger.passive += passiveTotal(place) * SIM_STEP_S;
    }
    bank += (bandIncome + passiveTotal(place)) * SIM_STEP_S;

    for (let i = 0; i < PADLOCK_SHARES.length; i++) {
      const size =
        padlockMilestones(seatsForPlace(place), MAP_PLACES[place]?.id)[i] ?? seatsForPlace(place);
      if (seats >= size && reachedAt[i] === undefined) reachedAt[i] = t;
      const base = kind === 'newcomer' ? (NEWCOMER_PADLOCK_ACHIEVE_S[i] ?? 30) : PADLOCK_ACHIEVE_S;
      const achieve =
        kind === 'newcomer'
          ? Math.min(
              achieveWithMercy(base, place, NEWCOMER_CATCH_S, i, NEWCOMER_FIRST_THIRD_S),
              stallBreakS(place, i),
            )
          : base;
      if (padlocks === i && reachedAt[i] !== undefined && t - (reachedAt[i] ?? 0) >= achieve) {
        padlocks++;
        result.padlockAt.push(t);
        const bonus = padlockBonus(place, i);
        bank += bonus;
        if (playClock <= INCOME_WINDOW_S) ledger.padlock += bonus;
        outOfReachS = 0;
        if (i === 0) blasterShown = true;
        if (i < 2 && seats < seatsForPlace(place))
          bank += afterBreakGift(place, padlocks, bank, seatPrice(place, seats + 1));
      }
    }
    if (padlocks >= PADLOCK_SHARES.length) {
      // The place's treasure chest (chest/placeChest.ts): the next rung free, or a coin lump when a paid blaster landed less than a pause ago or none is left.
      if (rung < lastRung && playClock >= paidPauseUntil) {
        rung++;
        result.blasterAt.push(t);
        pauseUntil = playClock + BLASTER_PAUSE_S;
      } else {
        const lump = chestCoins(MAP_PLACES[place]?.id ?? '');
        bank += lump;
        if (playClock <= INCOME_WINDOW_S) ledger.prize += lump;
      }
      result.prizeAt.push(t);
      busUntil = t + CLIMAX_S + BUS_S;
      result.restoredAt.push(busUntil);
      result.rungAtRestore.push(rung);
      place++;
      // A new place opens: the mercy clock starts half way up its ramp for places 2 to 5, and the
      // bank is topped up to the first empty chair's price (mercy/mercyRules.ts), as in the game.
      lastPurchasePlay = playClock;
      mercyHeadMs = mercyStartMs(place);
      seats = openingSeatsFor(MAP_PLACES[place]?.id ?? '');
      bank += placeStartGift(place, bank, seatPrice(place, seats + 1));
      variants = {};
      padlocks = 0;
      reachedAt = [];
      continue;
    }

    const list = offers();
    const chair = list.find((o) => o.kind === 'seat');
    outOfReachS = chair && bank < chair.price ? outOfReachS + SIM_STEP_S : 0;
    const tip = chair ? newcomerTip(kind === 'newcomer', place, outOfReachS, bank, chair.price) : 0;
    if (tip > 0) {
      bank += tip;
      outOfReachS = 0;
    }
    const cheapest = list.reduce((m, o) => Math.min(m, o.price), Infinity);
    const waiting = rung < lastRung && blasterShown && playClock < pauseUntil;
    const dearest = Math.max(
      list.reduce((m, o) => Math.max(m, o.price), 0),
      waiting ? blasterPrice(rung + 1) : 0,
    );
    if (list.length > 0 && bank / dearest > result.maxBankRatio) {
      result.maxBankRatio = bank / dearest;
      result.maxBankRatioAt = t;
    }
    result.maxNumber = Math.max(result.maxNumber, bank, dearest);
    if (affordableSince === null && bank >= cheapest) {
      affordableSince = t;
      result.waits.push({ at: t, wait: playClock - lastPurchasePlay, after: lastKind });
      if (result.firstAffordableAt === Infinity) result.firstAffordableAt = t;
    }
    if (affordableSince === null || t < nextActionAt) continue;
    const blaster = list.find((o) => o.kind === 'blaster');
    const saving =
      blaster !== undefined &&
      bank < blaster.price &&
      blaster.price - bank <= SAVING_WINDOW_S * (bandIncome + passiveTotal(place));
    const pick =
      list.find((o) => o.kind === 'blaster' && bank >= o.price) ??
      (saving ? undefined : list.find((o) => o.kind === 'seat' && bank >= o.price));
    if (!pick) continue;
    bank -= pick.price;
    if (pick.kind === 'seat') {
      seats++;
      purchases++;
      if (rollShiny(purchases, shinySeen, rng)) give(seats - 1, 'shiny');
    } else if (pick.kind === 'blaster') {
      rung++;
      pauseUntil = playClock + BLASTER_PAUSE_S;
      paidPauseUntil = pauseUntil;
      result.blasterAt.push(t);
      if (result.firstBlasterAt === Infinity) result.firstBlasterAt = t;
    }
    result.purchaseAt.push(t);
    result.purchaseKind.push(pick.kind);
    lastPurchasePlay = playClock;
    outOfReachS = 0;
    mercyHeadMs = 0;
    lastKind = pick.kind;
    affordableSince = null;
    nextActionAt = t + reaction;
  }
  result.income = ledger;
  return result;

  /** Passive coins a second from the first `restored` places. */
  function passiveTotal(restored: number): number {
    let sum = 0;
    for (let p = 0; p < restored; p++) sum += passiveIncome(p);
    return sum;
  }
}

export type { Item, PlayerKind, SimResult } from './concertSim.types';
export { helperLevel, seededRandom } from './concertSimUtil';
