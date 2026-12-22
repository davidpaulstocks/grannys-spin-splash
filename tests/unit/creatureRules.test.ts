import { describe, expect, it } from 'vitest';

import { PLEAD, pleadPose, shouldAdopt } from '../../src/scenes/carnival/creatureRules';

describe('the caged creature', () => {
  it('adopts a picture that arrives after the stage was built, once', () => {
    expect(shouldAdopt(false, false)).toBe(false);
    expect(shouldAdopt(false, true)).toBe(true);
    expect(shouldAdopt(true, true)).toBe(false);
  });
  it('never sinks below the floor', () => {
    for (let t = 0; t < 10; t += 0.05)
      expect(pleadPose(t, Infinity, 0).lift).toBeGreaterThanOrEqual(0);
  });
  it('hops high when a padlock has just broken and settles after', () => {
    const during = pleadPose(1, PLEAD.breakHopS / 2, 0).lift;
    const after = pleadPose(1, PLEAD.breakHopS * 2, 0).lift;
    expect(during).toBeGreaterThan(PLEAD.breakHopPx * 0.9);
    expect(after).toBeLessThan(PLEAD.hopPx + PLEAD.bobPx + 0.01);
  });
  it('sways a little and squashes under fire', () => {
    expect(Math.abs(pleadPose(0.2, Infinity, 0).rotation)).toBeLessThan(0.25);
    expect(pleadPose(0, Infinity, 1).sx).toBeLessThan(1);
  });
});
