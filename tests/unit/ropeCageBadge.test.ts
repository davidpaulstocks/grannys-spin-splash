import { describe, expect, it } from 'vitest';

import { cageAlpha, cornerShrink } from '../../src/scenes/carnival/hud/cageBadgeRules';
import { CAGE_BADGE } from '../../src/scenes/carnival/hud/cageBadge.data';
import { SWING_ROPE } from '../../src/scenes/carnival/setpiece/swingRope.data';

describe('corner cage badge', () => {
  it('is translucent and small in its corner and solid for the climax', () => {
    expect(cageAlpha(0)).toBe(CAGE_BADGE.cageAlpha);
    expect(cageAlpha(1)).toBe(1);
    expect(cornerShrink()).toBeLessThan(1);
  });
});

describe('swing rope', () => {
  it('is two ropes thicker than the old 5 px line', () => {
    expect(SWING_ROPE.width).toBeGreaterThan(5);
    expect(SWING_ROPE.topSpread).toBeGreaterThan(SWING_ROPE.seatSpread);
  });
});
