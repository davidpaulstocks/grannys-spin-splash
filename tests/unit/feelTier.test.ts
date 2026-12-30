import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', () => ({ LOW_POWER: true }));

import { feelFor, feelTier, heldFeel, lowFeel, tripLightFx } from '../../src/systems/feelTier';
import { lightFx } from '../../src/systems/lightFx';

describe('feelFor: the feel follows what was measured', () => {
  it('full plays the lot, mid is lite, anything slower the least', () => {
    expect(feelFor('full', false)).toBe('full');
    expect(feelFor('mid', false)).toBe('lite');
    expect(feelFor('reduced', false)).toBe('min');
    expect(feelFor('flat', false)).toBe('min');
  });

  it('a tripped frame-time watch is never full, and never lifts a slow one', () => {
    expect(feelFor('full', true)).toBe('lite');
    expect(feelFor('mid', true)).toBe('lite');
    expect(feelFor('flat', true)).toBe('min');
  });
});

describe('a touchscreen that runs well', () => {
  afterEach(() => tripLightFx(false));

  it('is not light until it is measured slow', () => {
    expect(feelTier()).toBe('full');
    expect(lowFeel()).toBe(false);
    expect(lightFx()).toBe(false);
    tripLightFx();
    expect(lowFeel()).toBe(true);
    expect(lightFx()).toBe(true);
  });
});

describe('heldFeel: ?feel= in a test link', () => {
  it('holds a real tier only, and only where test links work', () => {
    expect(heldFeel('?feel=min', true)).toBe('min');
    expect(heldFeel('?feel=huge', true)).toBeNull();
    expect(heldFeel('?feel=min', false)).toBeNull();
    expect(heldFeel('', true)).toBeNull();
  });
});
