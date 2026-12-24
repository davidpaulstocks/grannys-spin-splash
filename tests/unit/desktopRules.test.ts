import { describe, expect, it } from 'vitest';

import {
  DEMO_SETTLE_MS,
  HINT_IDLE_MS,
  HINT_MAX_PRESSES,
  demoDue,
  hintDue,
  holdHintDue,
} from '../../src/scenes/carnival/controls/desktopRules';

const ok = {
  done: false,
  ownShots: 0,
  sinceMoveMs: DEMO_SETTLE_MS,
  playing: true,
  coldOpen: false,
  atStage: true,
  hidden: false,
};

describe('desktop first-minute help', () => {
  it('throws the demonstration once the mouse has moved and the stage is live', () => {
    expect(demoDue(ok)).toBe(true);
  });
  it('never throws before a move, twice, after a real shot, in the cold open or when hidden', () => {
    expect(demoDue({ ...ok, sinceMoveMs: -1 })).toBe(false);
    expect(demoDue({ ...ok, sinceMoveMs: DEMO_SETTLE_MS - 1 })).toBe(false);
    expect(demoDue({ ...ok, done: true })).toBe(false);
    expect(demoDue({ ...ok, ownShots: 1 })).toBe(false);
    expect(demoDue({ ...ok, coldOpen: true })).toBe(false);
    expect(demoDue({ ...ok, playing: false })).toBe(false);
    expect(demoDue({ ...ok, atStage: false })).toBe(false);
    expect(demoDue({ ...ok, hidden: true })).toBe(false);
  });
  it('shows the mouse-button picture after about 2 s with no press, until practised', () => {
    expect(hintDue(HINT_IDLE_MS - 1, 0, true)).toBe(false);
    expect(hintDue(HINT_IDLE_MS, 0, true)).toBe(true);
    expect(hintDue(HINT_IDLE_MS, HINT_MAX_PRESSES, true)).toBe(false);
    expect(hintDue(HINT_IDLE_MS, 0, false)).toBe(false);
  });
  it('teaches the hold once, after three clicks and no hold', () => {
    expect(holdHintDue(2, 0, false)).toBe(false);
    expect(holdHintDue(3, 0, false)).toBe(true);
    expect(holdHintDue(3, 1, false)).toBe(false);
    expect(holdHintDue(5, 0, true)).toBe(false);
  });
});
