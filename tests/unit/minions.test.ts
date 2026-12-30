import { afterEach, describe, expect, it } from 'vitest';

import {
  forceMinions,
  minionSize,
  minionsFor,
  popScale,
} from '../../src/scenes/carnival/minions/minionRules';

afterEach(() => forceMinions(null));

describe('minions', () => {
  it('?minions=0 switches off only where test links work', () => {
    expect(minionsFor('?minions=0', true)).toBe(false);
    expect(minionsFor('?minions=0', false)).toBe(true);
  });
  it('lifts a small minion to the floor, never shrinks, leaves big ones alone', () => {
    forceMinions(true);
    expect(minionSize(80, 80, true)).toBeGreaterThanOrEqual(124);
    expect(minionSize(80, 150, true)).toBe(150);
    expect(minionSize(170, 170, true)).toBe(170);
    forceMinions(false);
    expect(minionSize(80, 80, true)).toBe(80);
  });
  it('pops in small and ends at 1', () => {
    forceMinions(true);
    expect(popScale(0)).toBeLessThan(0.5);
    expect(popScale(1)).toBe(1);
  });
});
