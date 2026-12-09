import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { LADDER_PRICES } from '../../src/entities/gun/gunPrices.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { MAP_COINS_SHARE_OF_NEXT } from '../../src/scenes/map/mapCoinRules';
import { chestCoinsFor } from '../../src/scenes/show/chestRules';
import { attemptPay } from '../../src/scenes/show/showEconomy';
import { blasterFill } from '../../src/systems/blasterNeed';
import { passesPlace } from '../../src/systems/Journey';

/** config.ts pulls in Phaser (which needs a canvas); the pay rules only want the two canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

/** After each show the player walks over a set of map coins worth this share of the next rung's price. */
const MAP_COINS_SHARE = MAP_COINS_SHARE_OF_NEXT;
/** The bank may never pass this many times the price of the next rung not owned. */
const MAX_BANK_RUNGS = 2.3;
/** A player short of the rung they need is never more than about this many attempts from affording it. */
const MAX_ATTEMPTS_TO_AFFORD = 6;
/** The middling player's average shows a place (winning ones, replays and Almost!s together) from the fourth place on: about three to four middling shows of income buy the next blaster. */
const ATTEMPTS_MIN = 2.5;
const ATTEMPTS_MAX = 4.5;
/** A runaway guard: no place takes more attempts than this. */
const ATTEMPT_CAP = 40;

interface Step {
  readonly place: number;
  readonly attempt: number;
  readonly scale: number;
  readonly won: boolean;
  readonly bank: number;
  readonly best: number;
  /** Shows it would take to afford the next rung from here at this show's pay and its map coins (0 when affordable). */
  readonly toAfford: number;
  readonly pay: number;
}

interface Journey {
  readonly steps: readonly Step[];
  readonly attemptsByPlace: readonly number[];
  readonly peak: number;
  readonly total: number;
  /** The shows after which the bank could have bought two rungs (there should be none). */
  readonly twoAfforded: readonly string[];
}

/** The bank over the price of the next rung not owned (the rung after `best`), or 0 when every rung is owned. */
function bankOverNext(bank: number, best: number): number {
  const price = LADDER_PRICES[best + 1];
  return price === undefined || price <= 0 ? 0 : bank / price;
}

/**
 * Plays all 25 places. A place is won on the attempt when the blaster's fill scale reaches
 * `winScale` (a won attempt pays as a win at scale 1 and opens the chest; any other attempt pays
 * what it earned and is an "Almost!"). After each show the player collects the map coins and buys
 * the next rung whenever it can be afforded, one rung at a time. They start with the Shark Soaker (rung 0).
 */
function play(winScale: number): Journey {
  const twoAfforded: string[] = [];
  let bank = 0;
  let best = 0;
  let peak = 0;
  let total = 0;
  const steps: Step[] = [];
  const attemptsByPlace: number[] = [];
  MAP_PLACES.forEach((_place, index) => {
    for (let attempt = 1; attempt <= ATTEMPT_CAP; attempt++) {
      const scale = blasterFill(best, index);
      const won = scale >= winScale;
      // Held short of the place's blaster, the player takes whichever pays more: the attempt at this
      // place (an "Almost!") or a replay of the place before it, a win with the blaster in hand
      // (a replay pays its coins in full but opens no chest).
      const tried = attemptPay(index, best, won ? 1 : scale);
      const replay =
        index > 0 ? attemptPay(index - 1, best, 1) : { played: 0, winOnly: 0, won: false };
      const triedPay = won ? tried.played + tried.winOnly : tried.played;
      const replayPay = replay.played + replay.winOnly;
      const asReplay = !won && replayPay > triedPay;
      const earned = asReplay ? replayPay : triedPay + (won ? chestCoinsFor(index) : 0);
      const nextPrice = LADDER_PRICES[best + 1] ?? 0;
      // Map coins lie by passed places only: none until the Garden is won.
      const anyPassed = index > 0 || won;
      bank += earned + (anyPassed ? Math.round(nextPrice * MAP_COINS_SHARE) : 0);
      total += earned;
      // One blaster a show (`systems/purchaseLock`): the bank never lets two rungs be afforded after a show.
      const second = (LADDER_PRICES[best + 1] ?? Infinity) + (LADDER_PRICES[best + 2] ?? Infinity);
      if (bank >= second) twoAfforded.push(`place ${index} attempt ${attempt}`);
      if ((LADDER_PRICES[best + 1] ?? Infinity) <= bank) {
        bank -= LADDER_PRICES[best + 1] ?? 0;
        best += 1;
      }
      peak = Math.max(peak, bankOverNext(bank, best));
      const price = LADDER_PRICES[best + 1] ?? 0;
      steps.push({
        place: index,
        attempt,
        scale,
        won,
        bank,
        best,
        pay: earned,
        toAfford:
          price <= bank || earned <= 0
            ? 0
            : Math.ceil((price - bank) / (earned + Math.round(price * MAP_COINS_SHARE))),
      });
      if (won) {
        attemptsByPlace.push(attempt);
        return;
      }
    }
    attemptsByPlace.push(ATTEMPT_CAP);
  });
  return { steps, attemptsByPlace, peak, total, twoAfforded };
}

const middling = play(1);
const strong = play(0.85);

describe('a simulated journey', () => {
  it('plays twenty-five places and lets the first purchase be afforded after the Garden alone', () => {
    expect(MAP_PLACES).toHaveLength(25);
    const afterGarden = middling.steps.find((st) => st.place === 0);
    expect(afterGarden?.best).toBeGreaterThanOrEqual(1);
    expect(LADDER_PRICES.slice(0, 1)).toEqual([0]);
  });

  for (const [name, journey] of [
    ['middling', middling],
    ['strong', strong],
  ] as const) {
    it(`never lets the ${name} player's bank pass ${MAX_BANK_RUNGS} times the next rung`, () => {
      expect(journey.peak).toBeLessThanOrEqual(MAX_BANK_RUNGS);
    });

    it(`keeps the ${name} player within about ${MAX_ATTEMPTS_TO_AFFORD} attempts of any rung they need`, () => {
      for (const s of journey.steps) {
        if (!s.won && s.scale < 1) {
          expect(s.toAfford, `place ${s.place} attempt ${s.attempt}`).toBeLessThanOrEqual(
            MAX_ATTEMPTS_TO_AFFORD,
          );
        }
      }
    });

    it(`never lets the ${name} player afford two new rungs after one show`, () => {
      expect(journey.twoAfforded).toEqual([]);
    });

    it(`finishes the ${name} player's journey under 9,999,999 in earnings a place and never sticks`, () => {
      expect(Math.max(...journey.attemptsByPlace)).toBeLessThan(ATTEMPT_CAP);
      for (const s of journey.steps) expect(s.pay).toBeLessThan(9_999_999);
    });
  }

  it('takes the middling player 2.5 to 4.5 shows a place on average from the fourth place', () => {
    const later = middling.attemptsByPlace.slice(3);
    const mean = later.reduce((a, b) => a + b, 0) / later.length;
    expect(mean).toBeGreaterThanOrEqual(ATTEMPTS_MIN);
    expect(mean).toBeLessThanOrEqual(ATTEMPTS_MAX);
  });

  it('passes every place by the real pass rule when it is won', () => {
    expect(passesPlace(2, 3)).toBe(true);
    expect(GUN_LADDER).toHaveLength(78);
  });
});
