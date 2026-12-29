import { describe, expect, it } from 'vitest';

import { keepIn } from '../../src/scenes/show/rig/rigRules';

describe('the launcher keeps to the screen', () => {
  it('is not moved while its muzzle is clear of the sides', () => {
    expect(keepIn(640, 280, 1000, 400)).toBeCloseTo(0);
  });
  it('is moved in from either side by just enough', () => {
    expect(290 + keepIn(290, 280, 1000, 400)).toBe(424);
    expect(1100 + keepIn(1100, 280, 1000, 400)).toBe(856);
  });
});
