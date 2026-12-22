import { describe, expect, it } from 'vitest';

import {
  beatAt,
  drainK,
  dropK,
  locksBroken,
  lockProgress,
  nextLockShare,
} from '../../src/scenes/carnival/arcRules';
import { pictureFor, popScale, stateFor } from '../../src/scenes/carnival/transform';
import { carnivalLink } from '../../src/systems/testSave';

describe('carnival story', () => {
  it('opens with a dance, a swoop, a drop, then locked', () => {
    expect([beatAt(0), beatAt(1500), beatAt(2500), beatAt(5000)]).toEqual([
      'dance',
      'swoop',
      'drop',
      'locked',
    ]);
    expect(dropK(0)).toBe(0);
    expect(drainK(10000)).toBe(1);
  });
  it('breaks three padlocks as progress grows, later rounds ask more', () => {
    expect(locksBroken(0, 0)).toBe(0);
    expect(locksBroken(12, 0)).toBe(1);
    expect(locksBroken(60, 0)).toBe(3);
    expect(locksBroken(60, 3)).toBeLessThan(3);
    expect(nextLockShare(6, 0)).toBeCloseTo(0.5);
  });
  it('drenches count more than pops and a long run gives mercy', () => {
    expect(lockProgress(0, 1, 0)).toBeGreaterThan(lockProgress(1, 0, 0));
    expect(lockProgress(0, 0, 60000)).toBeGreaterThan(0);
  });
});

describe('character transform', () => {
  it('goes dormant, activated, showpiece', () => {
    expect(stateFor(0, 4, true)).toBe('dormant');
    expect(stateFor(1, 4, true)).toBe('activated');
    expect(stateFor(4, 4, true)).toBe('showpiece');
    expect(stateFor(9, 4, false)).toBe('activated');
  });
  it('uses painted per-state pictures when loaded, else the base', () => {
    const exists = (k: string): boolean => k === 'a1';
    expect(pictureFor('activated', 'base', ['a0', 'a1', 'a2'], exists)).toBe('a1');
    expect(pictureFor('showpiece', 'base', ['a0', 'a1', 'a2'], exists)).toBe('base');
    expect(pictureFor('dormant', 'base', undefined, exists)).toBe('base');
  });
  it('pops big then settles', () => {
    expect(popScale(0)).toBeGreaterThan(1.3);
    expect(popScale(10000)).toBe(1);
  });
});

describe('carnival link', () => {
  it('needs test links, and picks a known place', () => {
    expect(carnivalLink('?verb=carnival', false)).toBeNull();
    expect(carnivalLink('?verb=carnival', true)).toEqual({ placeId: 'garden' });
    expect(carnivalLink('?verb=carnival&place=kitchen', true)).toEqual({ placeId: 'kitchen' });
    expect(carnivalLink('?verb=carnival&place=nope', true)).toEqual({ placeId: 'garden' });
    expect(carnivalLink('?other=1', true)).toBeNull();
  });
});
