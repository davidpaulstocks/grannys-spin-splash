import { describe, expect, it } from 'vitest';

import { BIGFIRE } from '../../src/scenes/carnival/bigfire/bigfire.data';
import { bigFireWanted, type BigFireCtx } from '../../src/scenes/carnival/bigfire/bigFireRules';

const ok: BigFireCtx = {
  playMs: 12000,
  shots: 5,
  sinceThrowMs: 800,
  holding: false,
  sinceHoldMs: Infinity,
  blasts: 0,
  showings: 0,
  sinceShowingMs: Infinity,
  busy: false,
};

describe('big fire lesson', () => {
  it('comes to a tapping player who has never charged', () => {
    expect(bigFireWanted(ok)).toBe(true);
  });
  it('waits for play time and a few taps, and for a player who is still throwing', () => {
    expect(bigFireWanted({ ...ok, playMs: BIGFIRE.startMs - 1 })).toBe(false);
    expect(bigFireWanted({ ...ok, shots: BIGFIRE.minShots - 1 })).toBe(false);
    expect(bigFireWanted({ ...ok, sinceThrowMs: BIGFIRE.activeMs + 1 })).toBe(false);
  });
  it('steps back for a held pull and for the stage being busy', () => {
    expect(bigFireWanted({ ...ok, holding: true })).toBe(false);
    expect(bigFireWanted({ ...ok, sinceHoldMs: 1000 })).toBe(false);
    expect(bigFireWanted({ ...ok, busy: true })).toBe(false);
  });
  it('is over after one charged blast, and limited in showings', () => {
    expect(bigFireWanted({ ...ok, blasts: BIGFIRE.learnedAfter })).toBe(false);
    expect(bigFireWanted({ ...ok, showings: BIGFIRE.showings })).toBe(false);
    expect(bigFireWanted({ ...ok, showings: 1, sinceShowingMs: 1000 })).toBe(false);
    expect(bigFireWanted({ ...ok, showings: 1, sinceShowingMs: BIGFIRE.restBetweenMs })).toBe(true);
  });
});
