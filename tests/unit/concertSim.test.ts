import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import {
  blasterPrice,
  expectedRung,
  helperIntervalMs,
  incomePerMusician,
  cappedStack,
  padlockBonus,
  passiveIncome,
  rungBoost,
  seatPrice,
  seatsForPlace,
} from '../../src/scenes/concert/concertEconomy';
import {
  BLASTER_PAUSE_S,
  HELPER_FASTEST_MS,
  HELPER_MAX_LEVEL,
  HELPER_SLOWEST_MS,
  MAX_NUMBER,
  PLACE_COUNT,
  STACK_CAP,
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
  // A wait right after a blaster is the blaster's to spend (a celebration, not an idle band).
  return Math.max(
    0,
    ...r.waits.filter((w) => w.at >= from && w.at < to && w.after !== 'blaster').map((w) => w.wait),
  );
}

describe('the Concert economy simulation (strategy report section 7.2)', () => {
  it('makes the first musician affordable within 4 s of the first input', () => {
    expect(middling.firstAffordableAt).toBeLessThanOrEqual(4);
  });

  it('makes at least 5 / 11 / 18 / 30 purchases by 60 / 120 / 240 / 480 s (6 at 60 s before blasters became rare: the first blaster now takes its turn)', () => {
    expect(purchasesBy(middling, MINUTE)).toBeGreaterThanOrEqual(5);
    expect(purchasesBy(middling, 2 * MINUTE)).toBeGreaterThanOrEqual(11);
    expect(purchasesBy(middling, 4 * MINUTE)).toBeGreaterThanOrEqual(18);
    expect(purchasesBy(middling, 8 * MINUTE)).toBeGreaterThanOrEqual(30);
  });

  it('never makes the next musician wait longer than 15 s (min 0-2), 24 s (min 2-6), 35 s (min 6-15) (12 / 20 / 35 before blasters became rare and seats priced for a smaller band)', () => {
    expect(longestWait(middling, 0, 2 * MINUTE)).toBeLessThanOrEqual(15);
    expect(longestWait(middling, 2 * MINUTE, 6 * MINUTE)).toBeLessThanOrEqual(24);
    expect(longestWait(middling, 6 * MINUTE, 15 * MINUTE)).toBeLessThanOrEqual(35);
  });

  it('buys the first new blaster between 45 and 60 s', () => {
    expect(middling.firstBlasterAt).toBeGreaterThanOrEqual(45);
    expect(middling.firstBlasterAt).toBeLessThanOrEqual(60);
  });

  it('restores the Garden in 100 to 150 s (slow at most 220 s, fast at least 70 s)', () => {
    expect(middling.restoredAt[0]).toBeGreaterThanOrEqual(100);
    expect(middling.restoredAt[0]).toBeLessThanOrEqual(150);
    expect(slow.restoredAt[0]).toBeLessThanOrEqual(220);
    expect(fast.restoredAt[0]).toBeGreaterThanOrEqual(70);
  });

  it('restores the Kitchen, Workshop and Toy Shop at 160-330 / 290-520 / 480-740 s (cumulative; blasters are rarer so a place costs less of the time they used to eat: 172 / 311 / 520 s now, 189 / 343 / 526 s before, and the lower bounds were 170 / 340 / 530)', () => {
    const [, kitchen = 0, workshop = 0, toyShop = 0] = middling.restoredAt;
    expect(kitchen).toBeGreaterThanOrEqual(160);
    expect(kitchen).toBeLessThanOrEqual(330);
    expect(workshop).toBeGreaterThanOrEqual(290);
    expect(workshop).toBeLessThanOrEqual(520);
    expect(toyShop).toBeGreaterThanOrEqual(480);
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

describe('blasters are rare events (owner, 2026-12-18: one every few seconds was too many)', () => {
  const PLACES_GUARDED = 6;
  const kinds = { slow, middling, fast };

  /** Blaster arrivals (purchases and prizes) before the end of place `PLACES_GUARDED`. */
  function early(r: SimResult): number[] {
    const end = r.restoredAt[PLACES_GUARDED - 1] ?? SIM_SECONDS;
    return r.blasterAt.filter((t) => t <= end);
  }

  it('never lets two blasters land within 60 s in the first 6 places, for any player', () => {
    for (const r of Object.values(kinds)) {
      const times = early(r);
      expect(times.length).toBeGreaterThan(2);
      times.forEach((t, i) => {
        if (i > 0) expect(t - (times[i - 1] ?? 0)).toBeGreaterThanOrEqual(BLASTER_PAUSE_S - 0.01);
      });
    }
  });

  it('brings about one blaster every 90 to 280 s for the middling player in the first four places', () => {
    const times = middling.blasterAt.filter((t) => t <= (middling.restoredAt[3] ?? 0));
    expect(times.length).toBeGreaterThanOrEqual(3);
    expect(times.length).toBeLessThanOrEqual(5);
    times.forEach((t, i) => {
      if (i > 1) expect(t - (times[i - 1] ?? 0)).toBeLessThanOrEqual(280);
    });
    expect(times[1]).toBeGreaterThanOrEqual(120);
  });

  it('slows to a blaster every 3 to 8 minutes by the late places for the middling player', () => {
    const late = middling.blasterAt.filter((t) => t > (middling.restoredAt[9] ?? 0));
    const span = (late[late.length - 1] ?? 0) - (late[0] ?? 0);
    const mean = span / Math.max(1, late.length - 1);
    expect(mean).toBeGreaterThanOrEqual(120);
    expect(mean).toBeLessThanOrEqual(480);
  });

  it('keeps variants, a golden hour and helpers together under the stacking cap', () => {
    for (const r of Object.values(kinds)) expect(r.maxStack).toBeLessThanOrEqual(STACK_CAP + 1e-9);
    expect(cappedStack(5, 3, 1.5)).toBe(STACK_CAP);
    expect(cappedStack(2, 2)).toBe(4);
  });

  it('pays visibly more with each blaster bought (the ladder rises at least 10 % a rung early)', () => {
    for (let rung = 1; rung <= 8; rung++) {
      expect(rungBoost(rung) / rungBoost(rung - 1)).toBeGreaterThanOrEqual(1.1);
    }
  });

  it("earns most of a middling band's first ten minutes from the band itself, not the extras", () => {
    const total = Object.values(middling.income).reduce((a, b) => a + b, 0);
    expect(middling.income.base / total).toBeGreaterThanOrEqual(0.45);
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
