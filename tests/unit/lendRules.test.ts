import { beforeEach, describe, expect, it } from 'vitest';

import { LEND, LEND_ON } from '../../src/scenes/carnival/lend/lend.data';
import { LEND_CASUAL, LEND_CHILD, lendFight } from '../../src/scenes/carnival/lend/lendModel';
import {
  lendDue,
  lendLeft,
  lentDamage,
  pipsLit,
  type LendScene,
} from '../../src/scenes/carnival/lend/lendRules';
import {
  lendBegan,
  lendEnded,
  lentBossDamage,
  lentThisSession,
  requestLendVisit,
  resetLendSession,
  silhouetteEarned,
  takeLendVisit,
} from '../../src/scenes/carnival/lend/lendRuntime';

const DUE: LendScene = {
  on: true,
  world: 1,
  lentThisSession: false,
  firstBoss: true,
  bossFighting: true,
  bossAgeMs: LEND.landAfterMs,
  coldOpen: false,
  card: false,
};

describe('the boss loan is off (owner, 2026-12-25: two swaps in the Garden)', () => {
  it('never lends with the switch as shipped: the chest is the only hand-over in a place', () => {
    expect(LEND_ON).toBe(false);
    expect(lendDue({ ...DUE, on: LEND_ON })).toBe(false);
  });
});

describe('lendDue: only boss 1 of the Garden, once, never over an opening or a card', () => {
  it('lends at the landing', () => {
    expect(lendDue(DUE)).toBe(true);
    expect(lendDue({ ...DUE, bossAgeMs: LEND.landAfterMs - 1 })).toBe(false);
  });
  it('never in another world, for a second boss, twice, or when off', () => {
    expect(lendDue({ ...DUE, world: 2 })).toBe(false);
    expect(lendDue({ ...DUE, firstBoss: false })).toBe(false);
    expect(lendDue({ ...DUE, lentThisSession: true })).toBe(false);
    expect(lendDue({ ...DUE, on: false })).toBe(false);
  });
  it('never during a cold open, a card, or once he is beaten', () => {
    expect(lendDue({ ...DUE, coldOpen: true })).toBe(false);
    expect(lendDue({ ...DUE, card: true })).toBe(false);
    expect(lendDue({ ...DUE, bossFighting: false })).toBe(false);
  });
});

describe('the loan clock and ring', () => {
  it('runs 12 s and the pips go out one a second', () => {
    expect(lendLeft(1000, 1000)).toBe(LEND.ms);
    expect(lendLeft(1000, 1000 + LEND.ms + 5)).toBe(0);
    expect(pipsLit(LEND.ms, 12)).toBe(12);
    expect(pipsLit(500, 12)).toBe(1);
    expect(pipsLit(0, 12)).toBe(0);
  });
});

describe('lent damage', () => {
  it('floors a landed hit at a quarter of his health, never a tink', () => {
    expect(lentDamage(1, 100, true)).toBeCloseTo(100 / 3);
    expect(lentDamage(1, 100, false)).toBe(LEND.damageScale);
    expect(lentDamage(0, 100, true)).toBe(0);
  });
});

describe('the session (never saved)', () => {
  beforeEach(() => resetLendSession());
  it('passes damage through untouched with no loan running', () => {
    expect(lentBossDamage(2, 1000, 100)).toBe(2);
  });
  it('boosts only while lent, once a session, and earns the silhouette', () => {
    lendBegan(true);
    expect(lentThisSession()).toBe(true);
    expect(lentBossDamage(1, 3000, 100)).toBeCloseTo(100 / 3);
    expect(lentBossDamage(1, 3100, 100)).toBe(LEND.damageScale); // the floor waits for the next throw
    lendEnded(true);
    expect(silhouetteEarned()).toBe(true);
    expect(lentBossDamage(2, 5000, 100)).toBe(2);
  });
  it('keeps a later visit request for the scene (the seam chest hook)', () => {
    requestLendVisit('chest');
    expect(takeLendVisit()).toBe('chest');
    expect(takeLendVisit()).toBeNull();
  });
});

describe('P4 gate: boss 1 beaten inside the 12 s loan', () => {
  it('by the casual profile in at least 9 of 10 seeded runs', () => {
    const runs = Array.from({ length: 10 }, (_, i) => lendFight(LEND_CASUAL, 1000 + i));
    const won = runs.filter((r) => r.sinceLendMs !== null && r.sinceLendMs <= LEND.ms);
    expect(won.length).toBeGreaterThanOrEqual(9);
  });
  it('by the casual profile in at least 90% of 200 seeds', () => {
    const runs = Array.from({ length: 200 }, (_, i) => lendFight(LEND_CASUAL, 77 + i));
    expect(runs.filter((r) => r.beatenAtMs !== null).length / 200).toBeGreaterThanOrEqual(0.9);
  });
  it('is the loan’s doing: without it the casual player is not done in the window', () => {
    const runs = Array.from({ length: 10 }, (_, i) =>
      lendFight(LEND_CASUAL, 1000 + i, 'garden', false),
    );
    expect(runs.filter((r) => r.beatenAtMs !== null).length).toBeLessThanOrEqual(3);
  });
  it('a young child wins with it about half the time (the rubber band finishes the rest)', () => {
    const runs = Array.from({ length: 200 }, (_, i) => lendFight(LEND_CHILD, 5 + i));
    expect(runs.filter((r) => r.beatenAtMs !== null).length / 200).toBeGreaterThanOrEqual(0.4);
  });
});
