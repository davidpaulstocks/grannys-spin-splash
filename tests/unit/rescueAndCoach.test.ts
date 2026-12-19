import { describe, expect, it } from 'vitest';

import {
  RESCUE_GAP_SHARE,
  RESCUE_STALL_MS,
  RESCUE_UNTIL_MS,
} from '../../src/scenes/concert/motion/early/rescue.data';
import { rescueDue, rescuePay } from '../../src/scenes/concert/motion/early/rescueRules';
import {
  MOUSE_COACH_IDLE_MS,
  mouseCoachShows,
} from '../../src/scenes/concert/teach/mouseCoachRules';

const BASE = {
  placeIndex: 0,
  playMs: 30_000,
  lastProgressMs: 5000,
  lastRescueMs: Number.NEGATIVE_INFINITY,
  gap: 400,
};

describe('the stall rescue', () => {
  it('is due after twenty quiet seconds with coins still missing, once per stall window', () => {
    expect(rescueDue({ ...BASE, playMs: 5000 + RESCUE_STALL_MS - 1 })).toBe(false);
    expect(rescueDue({ ...BASE, playMs: 5000 + RESCUE_STALL_MS })).toBe(true);
    expect(rescueDue({ ...BASE, lastRescueMs: BASE.playMs - 1000 })).toBe(false);
    expect(rescueDue({ ...BASE, lastRescueMs: BASE.playMs - RESCUE_STALL_MS })).toBe(true);
  });
  it('is only the Garden, only the first three minutes, and never when there is nothing to buy or it is affordable', () => {
    expect(rescueDue({ ...BASE, placeIndex: 1 })).toBe(false);
    expect(rescueDue({ ...BASE, playMs: RESCUE_UNTIL_MS })).toBe(false);
    expect(rescueDue({ ...BASE, gap: null })).toBe(false);
    expect(rescueDue({ ...BASE, gap: 0 })).toBe(false);
  });
  it('pays about 40% of the gap, at least one coin', () => {
    expect(rescuePay(1000)).toBe(Math.round(1000 * RESCUE_GAP_SHARE));
    expect(rescuePay(1)).toBe(1);
  });
});

describe('the mouse coach', () => {
  const idle = { touch: false, outside: false, aimedEver: false, sinceOpenMs: 0, firstEver: true };
  it('shows whenever a mouse is off the canvas, and never for a finger', () => {
    expect(mouseCoachShows({ ...idle, outside: true, aimedEver: true })).toBe(true);
    expect(mouseCoachShows({ ...idle, outside: true, touch: true })).toBe(false);
  });
  it('shows on a first-ever launch with no mouse movement for six seconds', () => {
    expect(mouseCoachShows({ ...idle, sinceOpenMs: MOUSE_COACH_IDLE_MS - 1 })).toBe(false);
    expect(mouseCoachShows({ ...idle, sinceOpenMs: MOUSE_COACH_IDLE_MS })).toBe(true);
    expect(mouseCoachShows({ ...idle, sinceOpenMs: 99_000, aimedEver: true })).toBe(false);
    expect(mouseCoachShows({ ...idle, sinceOpenMs: 99_000, firstEver: false })).toBe(false);
  });
});
