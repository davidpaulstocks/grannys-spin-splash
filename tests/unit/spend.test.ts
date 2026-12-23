import { describe, expect, it } from 'vitest';

import { SPEND } from '../../src/scenes/carnival/unlock/unlock.data';
import {
  arcPoint,
  dropAt,
  presentSwell,
  showerKinds,
  showerTimes,
  springAt,
  tagLeft,
} from '../../src/scenes/carnival/unlock/spend/spendRules';
import { feelOf } from '../../src/scenes/carnival/unlock/unlockRules';

describe('the gold shower', () => {
  const count = (k: string[], kind: string): number => k.filter((x) => x === kind).length;
  it('pours coins under a million, bars from a million, bags from a billion', () => {
    expect(showerKinds(5_000)).toEqual(Array(14).fill('coin'));
    const m = showerKinds(2_000_000);
    expect([count(m, 'coin'), count(m, 'bar'), count(m, 'bag')]).toEqual([10, 5, 0]);
    const b = showerKinds(3_000_000_000);
    expect([count(b, 'coin'), count(b, 'bar'), count(b, 'bag')]).toEqual([8, 4, 3]);
  });
  it('spreads the bars and bags among the coins, not bunched', () => {
    const m = showerKinds(2_000_000);
    expect(m[0]).toBe('coin');
    expect(m.slice(0, 5).includes('bar')).toBe(true);
    expect(m.slice(-5).includes('bar')).toBe(true);
  });
  it('pours eight pieces in all on a low-power device', () => {
    expect(showerKinds(5_000, true).length).toBe(SPEND.pieces.lowPower);
    expect(showerKinds(3_000_000_000, true).length).toBe(SPEND.pieces.lowPower);
  });
  it('lands every piece between the first flight and showerToMs, in order', () => {
    const { leave, land } = showerTimes(14);
    expect(leave[0]).toBe(SPEND.showerFromMs);
    expect(land[13]).toBe(SPEND.showerToMs);
    for (let i = 1; i < 14; i++) expect(land[i]).toBeGreaterThan(land[i - 1] ?? 0);
    expect(land[13] ?? 0).toBeLessThan(SPEND.paidMs);
  });
});

describe('the present', () => {
  it('counts its tag down to 0 as the gold lands', () => {
    expect(tagLeft(1200, 0, 12)).toBe(1200);
    expect(tagLeft(1200, 6, 12)).toBe(600);
    expect(tagLeft(1200, 12, 12)).toBe(0);
  });
  it('drops in with a bounce and swells with the gold, at most a fifth', () => {
    expect(dropAt(0).dy).toBeCloseTo(-SPEND.dropPx);
    expect(dropAt(SPEND.dropMs).dy).toBe(0);
    expect(dropAt(SPEND.dropMs * 0.82).sx).toBeGreaterThan(1);
    expect(dropAt(SPEND.dropMs).sx).toBeCloseTo(1);
    expect(presentSwell(3)).toBeCloseTo(1.06);
    expect(presentSwell(50)).toBeCloseTo(1.2);
  });
  it('springs the launcher out from 0.6 past 1.12 to exactly 1', () => {
    expect(springAt(0)).toBeCloseTo(SPEND.springFrom);
    const peak = Math.max(...Array.from({ length: 29 }, (_, i) => springAt(i * 10)));
    expect(peak).toBeCloseTo(SPEND.springPeak, 1);
    expect(springAt(SPEND.springMs)).toBe(1);
  });
  it('arcs the gold above the straight line', () => {
    const p = arcPoint({ x: 0, y: 0 }, { x: 100, y: 0 }, 0.5, 90);
    expect(p).toEqual({ x: 50, y: -90 });
  });
  it('reveals after the tag is paid, and a common launcher is caught about 1,390 ms after the opening', () => {
    expect(SPEND.revealMs).toBeGreaterThan(SPEND.paidMs);
    expect(feelOf(0).flyAtMs).toBe(SPEND.revealMs + 520);
    expect(feelOf(0).catchMs).toBe(1390);
  });
});
