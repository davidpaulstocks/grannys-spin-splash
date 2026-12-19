import { describe, expect, it } from 'vitest';

import { nearestBig } from '../../src/scenes/concert/teach/objective';
import { trailDots } from '../../src/scenes/concert/teach/targetNag';
import {
  afterBreakGift,
  newPlaceForgive,
  nextChairLit,
  stallBreaks,
  stallForgive,
} from '../../src/scenes/concert/mercy/stallRules';
import { STALL_BREAK_MS } from '../../src/scenes/concert/mercy/stall.data';
import { growthScale, hitRadius, nextUnhit } from '../../src/scenes/concert/wallBuy/targetGrowth';

/** Everything the stall breaker does to a padlock waiting up to `endMs` with 5 seated: forgiven and broken. */
function timeline(padlock: number, endMs: number): { forgive: number[]; brokeAt: number | null } {
  const forgive: number[] = [];
  let brokeAt: number | null = null;
  for (let t = 0; t <= endMs; t += 1000) {
    forgive.push(stallForgive(t, padlock, 5));
    if (brokeAt === null && stallBreaks(t, padlock)) brokeAt = t;
  }
  return { forgive, brokeAt };
}

describe('stall breaker', () => {
  it('the third padlock relaxes from 20 s and breaks at 30 s, never stuck for 60 s', () => {
    const t = timeline(2, 60_000);
    expect(t.forgive[19]).toBe(0);
    expect(t.forgive[20]).toBe(1);
    expect(t.forgive[26]).toBe(2);
    expect(t.brokeAt).toBe(30_000);
    expect(Math.max(...t.forgive)).toBe(4); // never forgives the last musician
  });

  it('padlocks one and two break at 25 s', () => {
    expect(timeline(0, 60_000).brokeAt).toBe(25_000);
    expect(timeline(1, 60_000).brokeAt).toBe(25_000);
    expect(stallBreaks(24_999, 0)).toBe(false);
    for (const ms of STALL_BREAK_MS) expect(ms).toBeLessThanOrEqual(30_000);
  });

  it('forgives nothing for a one-musician band', () => {
    expect(stallForgive(40_000, 2, 1)).toBe(0);
  });

  it('a new place relaxes its first padlock after 12 s, one more every 4 s', () => {
    expect(newPlaceForgive(1, 0, 11_000, 5)).toBe(0);
    expect(newPlaceForgive(1, 0, 12_000, 5)).toBe(1);
    expect(newPlaceForgive(1, 0, 20_000, 5)).toBe(3);
    expect(newPlaceForgive(1, 0, 90_000, 5)).toBe(4);
    expect(newPlaceForgive(0, 0, 90_000, 5)).toBe(0);
    expect(newPlaceForgive(1, 1, 90_000, 5)).toBe(0);
  });

  it('makes the next chair affordable after the first padlock only, in the early places', () => {
    expect(afterBreakGift(0, 1, 40, 100)).toBe(60);
    expect(afterBreakGift(0, 1, 400, 100)).toBe(0);
    expect(afterBreakGift(0, 2, 40, 100)).toBe(0);
    expect(afterBreakGift(9, 1, 40, 100)).toBe(60);
    expect(afterBreakGift(9, 2, 40, 100)).toBe(60);
    expect(afterBreakGift(10, 1, 40, 100)).toBe(0);
    expect(nextChairLit(1000, 5000)).toBe(true);
    expect(nextChairLit(6000, 5000)).toBe(false);
  });
});

describe('target growth', () => {
  it('a finger sees the target grow to 1.6x after 10 s, a mouse never', () => {
    expect(growthScale(9_000, true)).toBe(1);
    expect(growthScale(14_000, true)).toBeGreaterThan(1.2);
    expect(growthScale(60_000, true)).toBeCloseTo(1.6);
    expect(growthScale(60_000, false)).toBe(1);
  });

  it('a touch counts within 1.5x the drawn radius', () => {
    expect(hitRadius(40, 1, true)).toBe(60);
    expect(hitRadius(40, 1.6, true)).toBeCloseTo(64);
    expect(hitRadius(40, 1, false)).toBe(40);
  });

  it('the unhit clock counts only while buyable', () => {
    expect(nextUnhit(1000, true, 100)).toBe(1100);
    expect(nextUnhit(1000, false, 100)).toBe(0);
  });
});

describe('hint placement', () => {
  const q = (id: string, x: number, radius: number) => ({ id, x, y: 0, radius });
  it('points at a big quiet instrument rather than a tiny one nearer the aim', () => {
    const quiet = [q('tiny', 10, 20), q('big', 300, 60), q('big2', 500, 58)];
    expect(nearestBig(quiet, { x: 0, y: 0 })?.id).toBe('big');
    expect(nearestBig(quiet, { x: 480, y: 0 })?.id).toBe('big2');
    expect(nearestBig([], { x: 0, y: 0 })).toBeNull();
  });
});

describe('nag trail', () => {
  it('a short dotted line from the aim toward the target, never past it', () => {
    const dots = trailDots({ x: 0, y: 0 }, { x: 1000, y: 0 });
    expect(dots.length).toBe(6);
    expect(dots[0]).toEqual({ x: 30, y: 0 });
    expect(trailDots({ x: 0, y: 0 }, { x: 70, y: 0 }).length).toBe(2);
    expect(trailDots({ x: 0, y: 0 }, { x: 10, y: 0 })).toEqual([]);
  });
});
