import { describe, expect, it } from 'vitest';

import { powerWidth } from '../../src/entities/waterParticle/jetLook';

describe('powerWidth', () => {
  it('is plain at the pistol and grows gently, capped', () => {
    expect(powerWidth(100)).toBe(1);
    expect(powerWidth(10)).toBe(1);
    expect(powerWidth(10000)).toBeGreaterThan(powerWidth(1000));
    expect(powerWidth(1e15)).toBeLessThanOrEqual(1.5);
  });
});
