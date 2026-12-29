import { describe, expect, it } from 'vitest';

import { CUE } from '../../src/scenes/carnival/depthcue/depthcue.data';
import {
  breathAt,
  cueState,
  depthCueOn,
  fadeStep,
  innerShare,
  markHalf,
} from '../../src/scenes/carnival/depthcue/cueRules';

describe('the depth cue', () => {
  it('is on, and `?depthcue=0` turns it off in a test build only', () => {
    expect(depthCueOn('', true, true)).toBe(true);
    expect(depthCueOn('?depthcue=0', true, true)).toBe(false);
    expect(depthCueOn('?depthcue=0', false, true)).toBe(true);
    expect(depthCueOn('', true, false)).toBe(false);
  });

  it('is warm on a creature, gold at a full pull, else calm', () => {
    expect(cueState(false, 0.4)).toBe('calm');
    expect(cueState(true, 0.4)).toBe('hot');
    expect(cueState(false, 1)).toBe('ready');
    expect(cueState(true, 1)).toBe('hot');
  });

  it('shrinks with depth: far is smaller, never under the farShare of the near size', () => {
    const near = markHalf(0, 0);
    const mid = markHalf(0, 0.5);
    const far = markHalf(0, 1);
    expect(near).toBe(CUE.minPx);
    expect(mid).toBeLessThan(near);
    expect(far).toBeLessThan(mid);
    expect(far).toBeCloseTo(CUE.minPx * CUE.farShare);
    expect(markHalf(0, 5)).toBe(far);
  });

  it('grows with a big splash but keeps the perspective', () => {
    expect(markHalf(200, 0)).toBe(200);
    expect(markHalf(200, 1)).toBeCloseTo(200 * CUE.farShare);
  });

  it('closes its inner ring as the pull deepens', () => {
    expect(innerShare(0)).toBe(CUE.innerLight);
    expect(innerShare(1)).toBe(CUE.innerReady);
    expect(innerShare(0.5)).toBeLessThan(innerShare(0.2));
    expect(innerShare(9)).toBe(CUE.innerReady);
  });

  it('breathes, but only a little, and beats the inner ring only when ready', () => {
    for (let ms = 0; ms < 2000; ms += 37) {
      const b = breathAt(ms, false, false);
      expect(Math.abs(b.outer - 1)).toBeLessThanOrEqual(CUE.breath + 1e-9);
      expect(b.inner).toBe(1);
      expect(Math.abs(breathAt(ms, true, false).inner - 1)).toBeLessThanOrEqual(
        CUE.readyBeat + 1e-9,
      );
    }
    expect(breathAt(123, true, true)).toEqual({ outer: 1, inner: 1 });
  });

  it('fades in quickly while there is a landing and out when there is not, within 0 and 1', () => {
    expect(fadeStep(0, true, CUE.fadeInMs)).toBe(1);
    expect(fadeStep(1, false, CUE.fadeOutMs)).toBe(0);
    expect(fadeStep(0.5, true, 1)).toBeGreaterThan(0.5);
    expect(fadeStep(0.5, false, 1)).toBeLessThan(0.5);
    expect(fadeStep(1, true, 999)).toBe(1);
    expect(fadeStep(0, false, 999)).toBe(0);
    expect(fadeStep(0.4, true, -50)).toBe(0.4);
  });
});
