import { describe, expect, it } from 'vitest';

import { coachFrame, THUMB_ROUND_MS } from '../../src/scenes/concert/touch/coachRules';
import { THUMB_ENTER_GAP_MS, THUMB_REENTER_MS } from '../../src/scenes/concert/touch/thumb.data';
import { discUnder, entryPress, newEntryMemory } from '../../src/scenes/concert/touch/thumbRules';
import { holdPresses } from '../../src/scenes/concert/verb/verbRules';

describe('discUnder', () => {
  const discs = [
    { id: 1, x: 0, y: 0, r: 40 },
    { id: 2, x: 100, y: 0, r: 40 },
  ];
  it('names the disc holding the point, else -1', () => {
    expect(discUnder({ x: 10, y: 0 }, discs)).toBe(1);
    expect(discUnder({ x: 95, y: 5 }, discs)).toBe(2);
    expect(discUnder({ x: 50, y: 90 }, discs)).toBe(-1);
  });
});

describe('entryPress', () => {
  it('presses once on landing on a new instrument while flowing', () => {
    const m = newEntryMemory();
    expect(entryPress(m, 1, true, 1000)).toBe(1);
    expect(entryPress(m, 1, true, 1100)).toBe(-1);
  });
  it('never presses when not flowing, and a landing while idle is not remembered as a press', () => {
    const m = newEntryMemory();
    expect(entryPress(m, 1, false, 1000)).toBe(-1);
    expect(entryPress(m, 1, true, 1500)).toBe(-1);
  });
  it('waits the gap between presses and before re-entering a left instrument', () => {
    const m = newEntryMemory();
    entryPress(m, 1, true, 1000);
    expect(entryPress(m, 2, true, 1000 + THUMB_ENTER_GAP_MS - 1)).toBe(-1);
    expect(entryPress(m, -1, true, 1300)).toBe(-1);
    expect(entryPress(m, 1, true, 1000 + THUMB_REENTER_MS - 1)).toBe(-1);
    expect(entryPress(m, -1, true, 1500)).toBe(-1);
    expect(entryPress(m, 1, true, 1500 + THUMB_REENTER_MS)).toBe(1);
  });
});

describe('the one-thumb coach', () => {
  it('has no FIRE step: the thumb is down for the whole drag', () => {
    for (let ms = 0; ms < THUMB_ROUND_MS; ms += 50) {
      const f = coachFrame(ms, true);
      expect(f.toFire).toBe(0);
      expect(f.onFire).toBe(false);
      if (f.drag > 0) expect(f.jet && f.pressing).toBe(true);
    }
    expect(coachFrame(THUMB_ROUND_MS + 1200, true).drag).toBeGreaterThan(0);
  });
});

describe('contact pressure and the experiment', () => {
  it('builds with contact time at a quicker rate for a thumb', () => {
    expect(holdPresses(1000, 0, 200)).toBe(5);
    expect(holdPresses(1000, 0)).toBeLessThan(5);
    expect(holdPresses(1000, 5, 200)).toBe(0);
  });
});
