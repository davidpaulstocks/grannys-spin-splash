import { describe, expect, it } from 'vitest';

import {
  AimReturn,
  knobOffset,
  returnModeFor,
  returnTarget,
  springBack,
} from '../../src/scenes/concert/touch/springRules';
import { RETURN_MS, SPRING_BACK, STICK_LOOK } from '../../src/scenes/concert/touch/thumb.data';

describe('springBack', () => {
  it('starts whole, crosses zero, overshoots once, and is exactly 0 when it ends', () => {
    expect(springBack(0)).toBe(1);
    expect(springBack(SPRING_BACK.ms)).toBe(0);
    expect(springBack(SPRING_BACK.ms + 500)).toBe(0);
    let crossings = 0;
    let min = 0;
    let prev = 1;
    for (let t = 1; t < SPRING_BACK.ms; t += 1) {
      const v = springBack(t);
      if (Math.sign(v) !== Math.sign(prev) && prev !== 0) crossings += 1;
      min = Math.min(min, v);
      prev = v;
    }
    expect(crossings).toBe(2);
    expect(min).toBeLessThan(-0.1);
    expect(min).toBeGreaterThan(-0.4);
  });
});

describe('knobOffset', () => {
  it('follows the thumb and never passes its travel', () => {
    expect(knobOffset({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
    const small = knobOffset({ x: 10, y: 0 });
    expect(small.x).toBeGreaterThan(0);
    expect(small.x).toBeLessThan(10);
    const far = knobOffset({ x: -4000, y: 3000 });
    expect(Math.hypot(far.x, far.y)).toBeLessThanOrEqual(STICK_LOOK.travel + 1e-9);
    expect(far.x).toBeLessThan(0);
    expect(far.y).toBeGreaterThan(0);
  });
});

describe('return mode', () => {
  it('reads the link, defaulting to half', () => {
    expect(returnModeFor('')).toBe('half');
    expect(returnModeFor('?arm=return:full')).toBe('full');
    expect(returnModeFor('?arm=control:B,return:none')).toBe('none');
    expect(returnModeFor('?arm=return:wild')).toBe('half');
  });
  it('heads for none, half or all of the way to rest', () => {
    const from = { x: 100, y: 0 };
    const rest = { x: 0, y: 200 };
    expect(returnTarget('none', from, rest)).toEqual(from);
    expect(returnTarget('half', from, rest)).toEqual({ x: 50, y: 100 });
    expect(returnTarget('full', from, rest)).toEqual(rest);
  });
});

describe('AimReturn', () => {
  const from = { x: 100, y: 0 };
  const rest = { x: 0, y: 200 };
  it('does nothing for none', () => {
    const r = new AimReturn();
    r.start('none', from, rest, 0);
    expect(r.active).toBe(false);
    expect(r.sample(10)).toBeNull();
  });
  it('waits for its start time, eases to the target, then ends', () => {
    const r = new AimReturn();
    r.start('full', from, rest, 300);
    expect(r.sample(100)).toEqual(from);
    const mid = r.sample(300 + RETURN_MS / 2);
    expect(mid?.x).toBeCloseTo(50);
    expect(mid?.y).toBeCloseTo(100);
    expect(r.sample(300 + RETURN_MS)).toEqual(rest);
    expect(r.active).toBe(false);
    expect(r.sample(2000)).toBeNull();
  });
  it('is cancelled the instant a new touch lands', () => {
    const r = new AimReturn();
    r.start('half', from, rest, 0);
    expect(r.active).toBe(true);
    r.cancel();
    expect(r.active).toBe(false);
    expect(r.sample(100)).toBeNull();
  });
});
