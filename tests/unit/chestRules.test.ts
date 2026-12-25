import { describe, expect, it } from 'vitest';

import { CHEST_CAP, OPENING } from '../../src/scenes/carnival/chest/chest.data';
import {
  BURST_AT_MS,
  LAND_AT_MS,
  chestHolds,
  chestHoldsAt,
  chestPadlockGold,
  chestStageShare,
  fallOwed,
  openingBeat,
  shakeOffset,
  skipOpening,
} from '../../src/scenes/carnival/chest/chestRules';
import { cardRarity } from '../../src/scenes/carnival/chest/musicianCard.data';
import {
  LADDER,
  padlockGold,
  priceOf,
  simulateJourney,
} from '../../src/scenes/carnival/shop/launcherEconomy';
import { OPENING_WORLDS, PLAYERS } from '../../src/scenes/carnival/shop/launcherEconomy.data';

const second = LADDER[1] ?? '';
const seventh = LADDER[6] ?? '';

describe('which places hold the hand-over for the chest', () => {
  it('the first three places, launchers 2 to 6 only, never the finale, never with the switch off', () => {
    for (const w of [0, 1, 2]) expect(chestHolds(w, second)).toBe(true);
    expect(chestHolds(3, second)).toBe(false);
    expect(chestHolds(0, seventh)).toBe(false);
    expect(chestHolds(0, null)).toBe(false);
    expect(chestHolds(0, second, false)).toBe(false);
    expect(chestHoldsAt('garden', second)).toBe(true);
    expect(chestHoldsAt('finale', second)).toBe(false);
  });
});

describe('the bar in a chest place', () => {
  it('padlock one lifts the bank to at least a third, padlock two to two thirds, the third pays its milestone', () => {
    expect(chestPadlockGold(0, 0, 3000, 100)).toBe(1000);
    expect(chestPadlockGold(1, 1000, 3000, 100)).toBe(1000);
    expect(chestPadlockGold(1, 2900, 3000, 100)).toBe(100);
    expect(chestPadlockGold(2, 0, 3000, 100)).toBe(100);
  });
  it('a padlock through the economy never tops up to the full price in a chest place', () => {
    const price = priceOf(second);
    const g = padlockGold({ next: second, gold: 0, world: 0, portrait: false, lock: 0 });
    expect(g).toBeGreaterThanOrEqual(Math.ceil(price / 3));
    expect(g).toBeLessThan(price);
  });
  it('reads at least 33% after padlock one, 66% after padlock two, never over 92% before the fall, full as it opens', () => {
    const price = 3000;
    for (const gold of [0, 10, 500, 999, 1e6]) {
      expect(chestStageShare(0, gold, price)).toBeLessThan(1 / 3);
      expect(chestStageShare(1, gold, price)).toBeGreaterThanOrEqual(1 / 3);
      expect(chestStageShare(1, gold, price)).toBeLessThan(2 / 3);
      expect(chestStageShare(2, gold, price)).toBeGreaterThanOrEqual(2 / 3);
      expect(chestStageShare(2, gold, price)).toBeLessThanOrEqual(CHEST_CAP);
      expect(chestStageShare(3, gold, price)).toBeLessThanOrEqual(CHEST_CAP);
    }
    expect(chestStageShare(2, 0, price, true)).toBe(1);
  });
  it('the fall pays what is still owed, never negative', () => {
    expect(fallOwed(100, 3000)).toBe(2900);
    expect(fallOwed(5000, 3000)).toBe(0);
  });
});

describe('the simulated journey with the chest', () => {
  it('every player model wins exactly one launcher in each of places one to three, at the villain', () => {
    for (const pl of Object.keys(PLAYERS) as (keyof typeof PLAYERS)[]) {
      const buys = simulateJourney(pl, 30 * 60);
      for (let w = 0; w < OPENING_WORLDS; w++) {
        const here = buys.filter((b) => b.world === w);
        expect(here.length, `${pl} world ${w}`).toBe(1);
      }
    }
  });
});

describe('the opening', () => {
  it('three shakes, each bigger, then the burst, the rise and the flight inside 2.7 s', () => {
    expect(openingBeat(0).phase).toBe('snap');
    const amps = [0, 1, 2].map((i) =>
      Math.max(...[0.125, 0.375, 0.625, 0.875].map((k) => Math.abs(shakeOffset(i, k, 414)))),
    );
    expect(amps[1]).toBeGreaterThan(amps[0] ?? 0);
    expect(amps[2]).toBeGreaterThan(amps[1] ?? 0);
    expect(openingBeat(OPENING.snapMs + 10).shake).toBe(0);
    expect(openingBeat(BURST_AT_MS - 1).shake).toBe(2);
    expect(openingBeat(BURST_AT_MS + 1).phase).toBe('burst');
    expect(openingBeat(LAND_AT_MS).phase).toBe('done');
    expect(LAND_AT_MS).toBeLessThanOrEqual(2700);
  });
  it('a press jumps to the burst, never before the snap has been seen, never past it', () => {
    expect(skipOpening(50)).toBe(50);
    expect(skipOpening(400)).toBe(BURST_AT_MS);
    expect(skipOpening(BURST_AT_MS + 200)).toBe(BURST_AT_MS + 200);
  });
});

describe('the musician card', () => {
  it('is common in the first places and rarer later', () => {
    expect(cardRarity(0)).toBe('common');
    expect(cardRarity(5)).toBe('rare');
    expect(cardRarity(24)).toBe('mythic');
  });
});
