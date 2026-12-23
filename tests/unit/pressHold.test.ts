import { describe, expect, it } from 'vitest';

import {
  HOLD_MS,
  HOLD_SLOP_PX,
  holdDue,
  holdFire,
  holdMove,
  holdProgress,
  holdRelease,
  holdStart,
} from '../../src/ui/hold/pressHold';

describe('a press that must be held', () => {
  it('takes about a third of a second', () => {
    expect(HOLD_MS).toBeGreaterThanOrEqual(300);
    expect(HOLD_MS).toBeLessThanOrEqual(400);
  });

  it('fills while held and is due once the hold is complete', () => {
    const h = holdStart(1, 100, 100, 1000);
    expect(holdProgress(h, 1000)).toBe(0);
    expect(holdProgress(h, 1000 + HOLD_MS / 2)).toBeCloseTo(0.5);
    expect(holdDue(h, 1000 + HOLD_MS - 1)).toBe(false);
    expect(holdDue(h, 1000 + HOLD_MS)).toBe(true);
    const fired = holdFire(h);
    expect(holdDue(fired, 1000 + HOLD_MS * 2)).toBe(false);
    expect(holdRelease(fired, 1000 + HOLD_MS * 2)).toBe('none');
  });

  it('hands a quick tap back to play', () => {
    const h = holdStart(1, 100, 100, 0);
    expect(holdRelease(h, 80)).toBe('tap');
    expect(holdRelease(h, HOLD_MS * 0.5)).toBe('tap');
    // Let go just short of the end: neither an open nor a throw.
    expect(holdRelease(h, HOLD_MS * 0.9)).toBe('gaveUp');
  });

  it('never opens once the finger slides off', () => {
    let h = holdStart(1, 100, 100, 0);
    h = holdMove(h, 100 + HOLD_SLOP_PX - 2, 100);
    expect(h.slid).toBe(false);
    h = holdMove(h, 100 + HOLD_SLOP_PX + 2, 100);
    expect(h.slid).toBe(true);
    expect(holdProgress(h, HOLD_MS * 2)).toBe(0);
    expect(holdDue(h, HOLD_MS * 2)).toBe(false);
    expect(holdRelease(h, HOLD_MS * 2)).toBe('slide');
    // Coming back does not make it a hold again.
    expect(holdMove(h, 100, 100).slid).toBe(true);
  });
});
