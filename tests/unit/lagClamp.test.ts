import { describe, expect, it } from 'vitest';

import { LAG } from '../../src/r3d/quality/quality.data';
import { lagMaxMs } from '../../src/systems/lagClamp';

describe('the world clock\'s frame step', () => {
  it('is the longer one with the tiers on', () => {
    expect(lagMaxMs()).toBe(LAG.maxMs);
    expect(LAG.maxMs).toBeGreaterThan(LAG.oldMs);
  });
  it('runs the world at full speed down to about 12 frames a second', () => {
    const speed = (fps: number): number => Math.min(1000 / fps, lagMaxMs()) / (1000 / fps);
    expect(speed(20)).toBe(1);
    expect(speed(12.5)).toBeCloseTo(1, 5);
    expect(speed(9)).toBeGreaterThan(0.7);
    // The old clamp ran a 9 fps phone at under half speed.
    expect(Math.min(1000 / 9, LAG.oldMs) / (1000 / 9)).toBeLessThan(0.5);
  });
});
