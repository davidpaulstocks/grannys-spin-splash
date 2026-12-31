import { describe, expect, it } from 'vitest';

import { UPLIFT_TIME, WHEEL_TIME } from '../../src/scenes/carnival/wheel/wheel.data';
import { setUpliftOn, upliftOn, upliftSwitchedOff, wheelTimes } from '../../src/scenes/carnival/wheel/wheelUplift';
import { winBeats } from '../../src/scenes/carnival/win/winRules';

describe('the uplifted wheel switch', () => {
  it('is switched off by ?wheeluplift=0 on test links only', () => {
    expect(upliftSwitchedOff('?wheeluplift=0', true)).toBe(true);
    expect(upliftSwitchedOff('?wheeluplift=0', false)).toBe(false);
    expect(upliftSwitchedOff('?wheeluplift=1', true)).toBe(false);
    expect(upliftSwitchedOff('', true)).toBe(false);
  });

  it('chooses the times and the win beats of the wheel that is on', () => {
    setUpliftOn(true);
    expect(upliftOn()).toBe(true);
    expect(wheelTimes()).toBe(UPLIFT_TIME);
    const on = winBeats({ wheel: true, last: false } as never).reduce((t, b) => t + b.ms, 0);
    setUpliftOn(false);
    expect(wheelTimes()).toBe(WHEEL_TIME);
    const off = winBeats({ wheel: true, last: false } as never).reduce((t, b) => t + b.ms, 0);
    setUpliftOn(null);
    expect(on).toBeLessThan(off + 1000);
    expect(UPLIFT_TIME.flightMs).toBeGreaterThanOrEqual(1800);
    expect(UPLIFT_TIME.flightMs).toBeLessThanOrEqual(3000);
  });
});
