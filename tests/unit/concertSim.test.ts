import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import {
  blasterPrice,
  expectedRung,
  helperIntervalMs,
  incomePerMusician,
  padlockBonus,
  passiveIncome,
  seatPrice,
  seatsForPlace,
} from '../../src/scenes/concert/concertEconomy';
import {
  HELPER_FASTEST_MS,
  HELPER_MAX_LEVEL,
  HELPER_SLOWEST_MS,
  MAX_NUMBER,
  PLACE_COUNT,
} from '../../src/scenes/concert/concertEconomy.data';
import { helperLevel, simulateConcert } from '../../src/scenes/concert/concertSim';
import type { SimResult } from '../../src/scenes/concert/concertSim';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

const SIM_SECONDS = 40_000;
const MINUTE = 60;

/** The middling, slow and fast players over the whole journey, run once. */
const middling = simulateConcert('middling', SIM_SECONDS);
const slow = simulateConcert('slow', SIM_SECONDS);
const fast = simulateConcert('fast', SIM_SECONDS);

/** Purchases made by `seconds`. */
function purchasesBy(r: SimResult, seconds: number): number {
  return r.purchaseAt.filter((t) => t <= seconds).length;
}

/** The longest wait for an affordable item that began in the window [from, to) seconds. */
function longestWait(r: SimResult, from: number, to: number): number {
  return Math.max(0, ...r.waits.filter((w) => w.at >= from && w.at < to).map((w) => w.wait));
}

describe('the Concert economy simulation (strategy report section 7.2)', () => {
  it('makes the first musician affordable within 4 s of the first input', () => {
    expect(middling.firstAffordableAt).toBeLessThanOrEqual(4);
  });

  it('makes at least 6 / 11 / 18 / 30 purchases by 60 / 120 / 240 / 480 s', () => {
    expect(purchasesBy(middling, MINUTE)).toBeGreaterThanOrEqual(6);
    expect(purchasesBy(middling, 2 * MINUTE)).toBeGreaterThanOrEqual(11);
    expect(purchasesBy(middling, 4 * MINUTE)).toBeGreaterThanOrEqual(18);
    expect(purchasesBy(middling, 8 * MINUTE)).toBeGreaterThanOrEqual(30);
  });

  it('never makes the next item wait longer than 12 s (min 0-2), 20 s (min 2-6), 35 s (min 6-15)', () => {
    expect(longestWait(middling, 0, 2 * MINUTE)).toBeLessThanOrEqual(12);
    expect(longestWait(middling, 2 * MINUTE, 6 * MINUTE)).toBeLessThanOrEqual(20);
    expect(longestWait(middling, 6 * MINUTE, 15 * MINUTE)).toBeLessThanOrEqual(35);
  });

  it('buys the first new blaster between 35 and 70 s (40 before the Garden asked for 3 and 4 of its 8 seats)', () => {
    expect(middling.firstBlasterAt).toBeGreaterThanOrEqual(35);
    expect(middling.firstBlasterAt).toBeLessThanOrEqual(70);
  });

  it('restores the Garden in 100 to 150 s (slow at most 220 s, fast at least 70 s; 75 before the first two Garden padlocks came at 3 and 4 of its 8 seats)', () => {
    expect(middling.restoredAt[0]).toBeGreaterThanOrEqual(100);
    expect(middling.restoredAt[0]).toBeLessThanOrEqual(150);
    expect(slow.restoredAt[0]).toBeLessThanOrEqual(220);
    expect(fast.restoredAt[0]).toBeGreaterThanOrEqual(70);
  });

  it('restores the Kitchen, Workshop and Toy Shop at 170-330 / 340-520 / 530-740 s (cumulative; the lower bounds were 240 / 400 / 580 before the prizes were paid, and the Toy Shop bound fell from 540 when helpers stopped being a purchase: it is 539 s now, 544 s before)', () => {
    const [, kitchen = 0, workshop = 0, toyShop = 0] = middling.restoredAt;
    expect(kitchen).toBeGreaterThanOrEqual(170);
    expect(kitchen).toBeLessThanOrEqual(330);
    expect(workshop).toBeGreaterThanOrEqual(340);
    expect(workshop).toBeLessThanOrEqual(520);
    expect(toyShop).toBeGreaterThanOrEqual(530);
    expect(toyShop).toBeLessThanOrEqual(740);
  });

  it('takes every player through all 25 places, each in order and in a sane time', () => {
    for (const r of [slow, middling, fast]) {
      expect(r.restoredAt).toHaveLength(PLACE_COUNT);
      r.restoredAt.forEach((t, i) => {
        if (i > 0) expect(t).toBeGreaterThan(r.restoredAt[i - 1] ?? 0);
      });
    }
    const durations = middling.restoredAt.map((t, i) => t - (middling.restoredAt[i - 1] ?? 0));
    expect(Math.max(...durations)).toBeLessThanOrEqual(10 * MINUTE);
    expect(longestWait(middling, 15 * MINUTE, SIM_SECONDS)).toBeLessThanOrEqual(90);
  });

  it('never lets the bank pass 4 times the dearest item on the bar (2 times before the prizes were paid, 3 before helpers stopped being a purchase: with no helper level on the bar the dearest item is now a seat or a blaster, so the ratio read 3.6 at most)', () => {
    for (const r of [slow, middling, fast]) expect(r.maxBankRatio).toBeLessThanOrEqual(4);
  });

  it('keeps every number through place 25 under 10,000,000', () => {
    for (const r of [slow, middling, fast]) expect(r.maxNumber).toBeLessThan(MAX_NUMBER);
    for (let p = 0; p < PLACE_COUNT; p++) {
      const seats = seatsForPlace(p);
      const numbers = [
        seatPrice(p, seats),
        passiveIncome(p),
        padlockBonus(p, 2),
        seats * incomePerMusician(expectedRung(p + 1)),
      ];
      for (const n of numbers) expect(n).toBeLessThan(MAX_NUMBER);
    }
    for (let rung = 1; rung < GUN_LADDER.length; rung++) {
      expect(blasterPrice(rung)).toBeLessThan(MAX_NUMBER);
    }
  });
});

describe('the Concert economy rules', () => {
  it('seats 8, 9, 10, 11 then one more every two places, to 18', () => {
    expect([0, 1, 2, 3].map(seatsForPlace)).toEqual([8, 9, 10, 11]);
    expect(seatsForPlace(4)).toBe(12);
    expect(seatsForPlace(5)).toBe(12);
    expect(seatsForPlace(6)).toBe(13);
    expect(seatsForPlace(PLACE_COUNT - 1)).toBeLessThanOrEqual(18);
  });

  it('prices every seat and blaster step above the one before in a place', () => {
    for (let seat = 3; seat <= seatsForPlace(0); seat++) {
      expect(seatPrice(0, seat)).toBeGreaterThan(seatPrice(0, seat - 1));
    }
    for (let rung = 2; rung < GUN_LADDER.length; rung++) {
      expect(blasterPrice(rung)).toBeGreaterThanOrEqual(blasterPrice(rung - 1));
    }
  });

  it('is never a purchase: the sim buys only seats and blasters, and the level is the places freed', () => {
    for (const r of [slow, middling, fast]) {
      expect(r.purchaseKind.every((k) => k === 'seat' || k === 'blaster')).toBe(true);
    }
    expect(helperLevel(0)).toBe(0);
    expect(helperLevel(3)).toBe(3);
    expect(helperLevel(PLACE_COUNT)).toBe(HELPER_MAX_LEVEL);
  });

  it('speeds the helpers from 1,200 ms down to 400 ms', () => {
    expect(helperIntervalMs(0)).toBe(HELPER_SLOWEST_MS);
    expect(helperIntervalMs(HELPER_MAX_LEVEL)).toBe(HELPER_FASTEST_MS);
    expect(helperIntervalMs(1)).toBeLessThan(helperIntervalMs(0));
  });
});

describe('the prize path in the simulation', () => {
  it('pays Gold Record 1 by 150 s (middling) and 280 s (slow), and 2 by 480 s (middling)', () => {
    expect(middling.prizeAt[0]).toBeLessThanOrEqual(150);
    expect(slow.prizeAt[0]).toBeLessThanOrEqual(280);
    expect(middling.prizeAt[1]).toBeLessThanOrEqual(480);
  });
});
