import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { forceCalm } from '../../src/scenes/carnival/calm/calmRules';
import { flightSeconds, liftAt } from '../../src/scenes/carnival/depthfire/depthFireRules';
import {
  directNow,
  directnessOf,
  directnessOfRank,
  fastFirstOn,
  forceQuickPace,
  setDirectness,
} from '../../src/scenes/carnival/fastfirst/fastFirst';
import { DIRECT_BY_RANK } from '../../src/scenes/carnival/fastfirst/fastfirst.data';
import { slowShare } from '../../src/scenes/carnival/freeaim/slowmoRules';
import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { paceAt } from '../../src/scenes/carnival/onebomb/weightRules';

beforeEach(() => {
  forceCalm(true);
  forceQuickPace(false);
});
afterEach(() => {
  forceCalm(null);
  forceQuickPace(null);
  setDirectness(undefined);
});

const id = (rank: number): string => LAUNCHER_CATALOG[rank]?.id ?? '';

describe('fast first', () => {
  it('the first launcher is fully direct and each later one less, to none', () => {
    expect(directnessOf(id(0), true)).toBe(1);
    for (let r = 1; r < DIRECT_BY_RANK.length; r++)
      expect(directnessOfRank(r)).toBeLessThan(directnessOfRank(r - 1));
    expect(directnessOfRank(DIRECT_BY_RANK.length)).toBe(0);
    expect(directnessOf('pistol', true)).toBe(0);
    expect(directnessOf(id(0), false)).toBe(0);
  });

  it('flight time and lift rise, and the pace and slow-mo weight return, as the ladder climbs', () => {
    const t: number[] = [];
    const lift: number[] = [];
    const lean: number[] = [];
    const dip: number[] = [];
    for (let r = 0; r <= DIRECT_BY_RANK.length; r++) {
      setDirectness(id(r));
      t.push(flightSeconds('throw', 0.5, false, false));
      lift.push(liftAt('throw', 0.5, 600));
      lean.push(paceAt(0));
      dip.push(slowShare(80, 300));
    }
    for (let i = 1; i < t.length; i++) {
      expect(t[i]).toBeGreaterThan(t[i - 1] ?? 0);
      expect(lift[i]).toBeGreaterThan(lift[i - 1] ?? 0);
      expect(lean[i]).toBeGreaterThanOrEqual(lean[i - 1] ?? 0);
      expect(dip[i]).toBeLessThanOrEqual(dip[i - 1] ?? 1);
    }
    expect(t[0]).toBeLessThan(0.35);
    expect(t[t.length - 1]).toBeCloseTo(0.72 + 0.4 * 0.5, 5);
    expect(lift[0]).toBeLessThan(35);
  });

  it('a launcher past the table flies the world as it was', () => {
    setDirectness(id(10));
    expect(directNow()).toBe(0);
    expect(flightSeconds('lob', 0, false, false)).toBeCloseTo(0.8, 5);
    expect(paceAt(0)).toBeCloseTo(Math.sqrt(1.34 ** 2), 5);
  });

  it('the switch turns it off', () => {
    expect(fastFirstOn('', true)).toBe(true);
    expect(fastFirstOn('?fastfirst=0', true)).toBe(false);
    expect(fastFirstOn('?fastfirst=0', false)).toBe(true);
  });
});
