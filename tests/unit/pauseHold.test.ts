import { describe, expect, it } from 'vitest';

import { HOLD_MS, holdDone, holdProgress } from '../../src/scenes/carnival/hud/pauseHold';

describe('the pause hold', () => {
  it('does not complete before the threshold and completes at it', () => {
    expect(holdDone(0)).toBe(false);
    expect(holdDone(HOLD_MS - 1)).toBe(false);
    expect(holdDone(HOLD_MS)).toBe(true);
  });
  it('fills the ring in proportion and clamps', () => {
    expect(holdProgress(0)).toBe(0);
    expect(holdProgress(HOLD_MS / 2)).toBeCloseTo(0.5);
    expect(holdProgress(HOLD_MS * 3)).toBe(1);
    expect(holdProgress(-5)).toBe(0);
  });
  it('is about a third of a second', () => {
    expect(HOLD_MS).toBeGreaterThan(250);
    expect(HOLD_MS).toBeLessThan(500);
  });
});
