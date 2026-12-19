import { describe, expect, it } from 'vitest';

import {
  IDLE_AIM_DELAY_MS,
  IDLE_AIM_REPEAT_MS,
  IDLE_AIM_SHOW_MS,
  idleAimDue,
} from '../../src/scenes/concert/teach/idleAimRules';

const base = {
  firstEver: true,
  bought: false,
  now: 0,
  openedAt: 0,
  lastActive: 0,
  lastShown: null,
};

describe('idleAimDue', () => {
  it('waits for the quiet delay', () => {
    expect(idleAimDue({ ...base, now: IDLE_AIM_DELAY_MS - 1 })).toBe(false);
    expect(idleAimDue({ ...base, now: IDLE_AIM_DELAY_MS })).toBe(true);
  });
  it('counts from the last touch', () => {
    expect(idleAimDue({ ...base, now: 6000, lastActive: 5000 })).toBe(false);
    expect(idleAimDue({ ...base, now: 9000, lastActive: 5000 })).toBe(true);
  });
  it('repeats after the show and the gap', () => {
    const shown = 4000;
    const gap = IDLE_AIM_SHOW_MS + IDLE_AIM_REPEAT_MS;
    expect(idleAimDue({ ...base, now: shown + gap - 1, lastShown: shown })).toBe(false);
    expect(idleAimDue({ ...base, now: shown + gap, lastShown: shown })).toBe(true);
  });
  it('never after the first purchase or in a later session', () => {
    expect(idleAimDue({ ...base, now: 99999, bought: true })).toBe(false);
    expect(idleAimDue({ ...base, now: 99999, firstEver: false })).toBe(false);
  });
});
