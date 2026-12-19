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

  it('makes at least 12 / 25 / 50 / 78 purchases by 60 / 120 / 240 / 480 s (the opening bands are small and cheap now, owner 2026-12-19: 5 / 11 / 18 / 30 before)', () => {
    expect(purchasesBy(middling, MINUTE)).toBeGreaterThanOrEqual(12);
    expect(purchasesBy(middling, 2 * MINUTE)).toBeGreaterThanOrEqual(25);
    expect(purchasesBy(middling, 4 * MINUTE)).toBeGreaterThanOrEqual(50);
    expect(purchasesBy(middling, 8 * MINUTE)).toBeGreaterThanOrEqual(78);
  });

  it('never makes the next musician wait longer than 15 s (min 0-2), 24 s (min 2-6), 35 s (min 6-15)', () => {
    expect(longestWait(middling, 0, 2 * MINUTE)).toBeLessThanOrEqual(15);
    expect(longestWait(middling, 2 * MINUTE, 6 * MINUTE)).toBeLessThanOrEqual(24);
    expect(longestWait(middling, 6 * MINUTE, 15 * MINUTE)).toBeLessThanOrEqual(35);
  });

  it('brings the first new blaster at 35 to 60 s: the Gold Record at the end of the second place (a place-completion prize), never a purchase before 60 s', () => {
    expect(middling.blasterAt[0]).toBeGreaterThanOrEqual(35);
    expect(middling.blasterAt[0]).toBeLessThanOrEqual(60);
    expect(middling.firstBlasterAt).toBeGreaterThanOrEqual(60);
    expect(slow.blasterAt[0]).toBeLessThanOrEqual(90);
  });

  it('restores the Garden in about 20 s (middling 15 to 25 s, slow at most 100 s, fast at most 20 s) with the first padlock by about 8 s', () => {
    expect(middling.restoredAt[0]).toBeGreaterThanOrEqual(15);
    expect(middling.restoredAt[0]).toBeLessThanOrEqual(25);
    expect(slow.restoredAt[0]).toBeLessThanOrEqual(100);
    expect(fast.restoredAt[0]).toBeLessThanOrEqual(20);
    expect(middling.padlockAt[0]).toBeLessThanOrEqual(9);
  });

  it('restores three places by about 60 s, five by about 120 s and seven by about 180 s (middling); slow players have three within 3 minutes', () => {
    expect(middling.restoredAt[2]).toBeLessThanOrEqual(65);
    expect(middling.restoredAt[4]).toBeLessThanOrEqual(125);
    expect(middling.restoredAt[6]).toBeLessThanOrEqual(185);
    expect(slow.restoredAt[2]).toBeLessThanOrEqual(3 * MINUTE);
  });

  it('then slows down smoothly: places take about 45 s, 60 s, 80 s ... up to several minutes by place 13 and stay there, never a wall', () => {
    const d = middling.restoredAt.map((t, i) => t - (middling.restoredAt[i - 1] ?? 0));
    const mean = (from: number, to: number): number =>
      d.slice(from, to).reduce((a, b) => a + b, 0) / (to - from);
    expect(mean(0, 3)).toBeLessThanOrEqual(25);
    expect(mean(3, 7)).toBeLessThanOrEqual(35);
    expect(mean(7, 9)).toBeGreaterThanOrEqual(35);
    expect(mean(9, 11)).toBeGreaterThan(mean(7, 9));
    expect(mean(11, 13)).toBeGreaterThan(mean(9, 11));
    expect(mean(12, 25)).toBeGreaterThanOrEqual(150);
    expect(mean(12, 25)).toBeLessThanOrEqual(300);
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
      expect(times.length).toBeGreaterThanOrEqual(1);
      times.forEach((t, i) => {
        if (i > 0) expect(t - (times[i - 1] ?? 0)).toBeGreaterThanOrEqual(BLASTER_PAUSE_S - 0.01);
      });
    }
  });

  it('brings about one blaster every 90 to 280 s for the middling player in the first ten places', () => {
    const times = middling.blasterAt.filter((t) => t <= (middling.restoredAt[9] ?? 0));
    expect(times.length).toBeGreaterThanOrEqual(3);
    expect(times.length).toBeLessThanOrEqual(6);
    times.forEach((t, i) => {
      if (i > 1) expect(t - (times[i - 1] ?? 0)).toBeLessThanOrEqual(280);
    });
    expect(times[1]).toBeGreaterThanOrEqual(100);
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

  it("earns over a third of a middling band's first ten minutes from the band itself (0.45 before the fast opening: padlock bonuses and prizes now come every few seconds, so they are a bigger share)", () => {
    const total = Object.values(middling.income).reduce((a, b) => a + b, 0);
    expect(middling.income.base / total).toBeGreaterThanOrEqual(0.35);
  });
});

describe('the Concert economy rules', () => {
  it('seats 5, 5, 6, 7, 8, 8, 9 ... growing to the usual size, then one more every two places, to 18', () => {
    expect([0, 1, 2, 3].map(seatsForPlace)).toEqual([5, 5, 6, 7]);
    expect(seatsForPlace(4)).toBe(8);
    expect(seatsForPlace(5)).toBe(8);
    expect(seatsForPlace(6)).toBe(9);
    expect(seatsForPlace(11)).toBe(14);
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
