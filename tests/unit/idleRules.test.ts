import { describe, expect, it } from 'vitest';

import { pileSlot, stepToward } from '../../src/scenes/carnival/idle/attractRules';
import { IDLE_RUNG_MS, LURE_COOLDOWN_MS } from '../../src/scenes/carnival/idle/idle.data';
import { IdleMachine, rungFor } from '../../src/scenes/carnival/idle/idleRules';

const still = (m: IdleMachine, ms: number, stepMs = 100) => {
  const seen: string[] = [];
  for (let t = 0; t < ms; t += stepMs) {
    for (const r of m.step({ dtMs: stepMs, input: false, suppressed: false }).entered) seen.push(r);
  }
  return seen;
};

describe('idle ladder', () => {
  it('maps stillness to rungs', () => {
    expect(rungFor(0)).toBe('none');
    expect(rungFor(IDLE_RUNG_MS.notice)).toBe('notice');
    expect(rungFor(IDLE_RUNG_MS.tiptoe)).toBe('tiptoe');
    expect(rungFor(IDLE_RUNG_MS.lure)).toBe('lure');
    expect(rungFor(IDLE_RUNG_MS.fire)).toBe('fire');
  });

  it('fires the rungs in order and only once', () => {
    const m = new IdleMachine();
    expect(still(m, 8000)).toEqual(['notice', 'tiptoe', 'lure', 'fire']);
    expect(still(m, 5000)).toEqual([]);
  });

  it('fires each rung at its time', () => {
    const m = new IdleMachine();
    still(m, IDLE_RUNG_MS.fire - 100);
    expect(m.rung).toBe('lure');
    still(m, 100);
    expect(m.rung).toBe('fire');
  });

  it('cancels every rung on input and reports what it ended', () => {
    for (const ms of [1600, 3100, 5100]) {
      const m = new IdleMachine();
      still(m, ms);
      const out = m.step({ dtMs: 16, input: true, suppressed: false });
      expect(out.cancelled).not.toBeNull();
      expect(out.rung).toBe('none');
      expect(m.stillMs).toBe(0);
    }
    const m = new IdleMachine();
    expect(m.step({ dtMs: 16, input: true, suppressed: false }).cancelled).toBeNull();
  });

  it('cannot lure twice within the cool-down, and lures again after it', () => {
    const m = new IdleMachine();
    still(m, 7000);
    m.step({ dtMs: 16, input: true, suppressed: false });
    expect(still(m, 8000)).toEqual(['notice', 'tiptoe']);
    expect(m.rung).toBe('tiptoe');
    m.step({ dtMs: 16, input: true, suppressed: false });
    for (let t = 0; t < LURE_COOLDOWN_MS; t += 500)
      m.step({ dtMs: 500, input: true, suppressed: false });
    expect(still(m, 7000)).toEqual(['notice', 'tiptoe', 'lure', 'fire']);
  });

  it('fires no rung while suppressed (a weak boss) and starts over after', () => {
    const m = new IdleMachine();
    for (let t = 0; t < 10000; t += 100) {
      const out = m.step({ dtMs: 100, input: false, suppressed: true });
      expect(out.entered).toEqual([]);
    }
    expect(m.stillMs).toBe(0);
    expect(still(m, 1600)).toEqual(['notice']);
  });
});

describe('attraction', () => {
  it('puts slot 0 on the point and spirals the rest outward', () => {
    expect(pileSlot(0, 58)).toEqual({ x: 0, y: 0 });
    const a = pileSlot(4, 58);
    expect(Math.hypot(a.x, a.y)).toBeCloseTo(116, 5);
    expect(Math.hypot(pileSlot(9, 58).x, pileSlot(9, 58).y)).toBeGreaterThan(Math.hypot(a.x, a.y));
  });

  it('steps toward a point and lands on it', () => {
    expect(stepToward(0, 0, 100, 0, 50, 1)).toEqual({ x: 50, y: 0 });
    expect(stepToward(90, 0, 100, 0, 50, 1)).toEqual({ x: 100, y: 0 });
    expect(stepToward(5, 5, 100, 0, 0, 1)).toEqual({ x: 5, y: 5 });
  });
});
