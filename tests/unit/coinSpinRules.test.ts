/** The painted coin's spin frames and counter pop. */

import { describe, expect, it } from 'vitest';

import {
  POP_MIN_GAP_MS,
  POP_MS,
  SPIN_FRAME_COUNT,
  SPIN_FRAME_MS,
  popScale,
  shouldPop,
  spinIndex,
} from '../../src/ui/coinSpinRules';

describe('spinIndex', () => {
  it('starts on the face and cycles through all frames', () => {
    expect(spinIndex(0)).toBe(0);
    expect(spinIndex(-5)).toBe(0);
    expect(spinIndex(SPIN_FRAME_MS)).toBe(1);
    expect(spinIndex(SPIN_FRAME_MS * 3)).toBe(3);
    expect(spinIndex(SPIN_FRAME_MS * SPIN_FRAME_COUNT)).toBe(0);
  });
});

describe('popScale', () => {
  it('is at rest before and after, and squashed in the middle', () => {
    expect(popScale(0)).toEqual({ x: 1, y: 1 });
    expect(popScale(POP_MS)).toEqual({ x: 1, y: 1 });
    const squashed = popScale(POP_MS * 0.35);
    expect(squashed.y).toBeLessThan(1);
    expect(squashed.x).toBeGreaterThan(1);
  });
  it('springs back past rest and stays finite', () => {
    let over = false;
    for (let t = 1; t < POP_MS; t += 4) {
      const s = popScale(t);
      expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
      if (s.y > 1) over = true;
    }
    expect(over).toBe(true);
  });
});

describe('shouldPop', () => {
  it('pops only on a rise and not twice in a row', () => {
    expect(shouldPop(10, 20, POP_MIN_GAP_MS)).toBe(true);
    expect(shouldPop(20, 20, 1000)).toBe(false);
    expect(shouldPop(10, 20, POP_MIN_GAP_MS - 1)).toBe(false);
  });
});
