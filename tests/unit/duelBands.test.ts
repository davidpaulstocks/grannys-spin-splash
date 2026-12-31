/** Package D5 of the duel: 2,000 seeded fights a stage stay inside the win bands, and the ladder is a promise. */
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Scale: {}, BlendModes: { ADD: 1 } } }));

import { goldFirst, prizeAt, type AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import { MIN_WARN_MS } from '../../src/scenes/carnival/duel/duel.data';
import { DuelFight } from '../../src/scenes/carnival/duel/DuelFight';
import { duelHeart, duelSpares } from '../../src/scenes/carnival/duel/duelHelp';
import {
  DECENT,
  PLAIN_CASUAL,
  PLAIN_CHILD,
  RETURNER,
  TAPPING_CHILD,
  playDuel,
  returnChance,
  type DuelPlayer,
  type DuelTold,
} from '../../src/scenes/carnival/duel/duelModel';
import { setActiveDuel } from '../../src/scenes/carnival/duel/duelSeam';
import { setGoldBody } from '../../src/scenes/carnival/duel/goldLive';
import { planFor } from '../../src/scenes/carnival/duel/ladder';
import { thinRing } from '../../src/scenes/carnival/duel/window/openNow';
import { tapPick } from '../../src/scenes/carnival/touchfix/tapRules';

const EACH = 1000;
const runs = (stage: number, p: DuelPlayer, n = EACH): DuelTold[] =>
  Array.from({ length: n }, (_, i) => playDuel(stage, p, i + 1));
const share = (r: readonly DuelTold[], ok: (t: DuelTold) => boolean): number =>
  r.filter(ok).length / r.length;
const first = (t: DuelTold): boolean => t.won && t.knockOuts === 0;

/** The bands of the assessment, by stage: the least and the most first tries won (half the players a tapping child, half decent). */
const BANDS = [
  { from: 1, to: 3, least: 0.9, most: 0.95 },
  { from: 4, to: 8, least: 0.8, most: 0.85 },
  { from: 9, to: 16, least: 0.65, most: 0.75 },
  { from: 17, to: 25, least: 0.5, most: 0.6 },
] as const;

describe('the win bands', () => {
  for (const b of BANDS)
    it(`stages ${b.from} to ${b.to}`, () => {
      for (let stage = b.from; stage <= b.to; stage++) {
        const all = [...runs(stage, TAPPING_CHILD), ...runs(stage, DECENT)];
        const won = share(all, first);
        expect(won, `stage ${stage}`).toBeGreaterThanOrEqual(b.least);
        expect(won, `stage ${stage}`).toBeLessThanOrEqual(b.most);
        const again = all.filter((t) => t.knockOuts > 0);
        expect(
          share(again, (t) => t.won && t.knockOuts === 1),
          `stage ${stage}, second tries`,
        ).toBeGreaterThan(0.9);
        expect(all.every((t) => t.won && t.knockOuts <= 2)).toBe(true);
      }
    }, 60000);
  it('who throws but returns nothing is hardly ever knocked out in the first three stages, and never loses a third try anywhere', () => {
    for (const p of [PLAIN_CASUAL, PLAIN_CHILD]) {
      for (const stage of [1, 2, 3]) expect(share(runs(stage, p), first)).toBeGreaterThan(0.96);
      for (const stage of [4, 9, 17, 25])
        expect(runs(stage, p, 300).every((t) => t.won && t.knockOuts <= 2)).toBe(true);
    }
  }, 60000);
  it('who returns everything is never knocked out', () => {
    for (let stage = 1; stage <= 25; stage++)
      expect(share(runs(stage, RETURNER, 50), first)).toBe(1);
  });
});

describe('the ladder', () => {
  it('a longer warning is returned more often', () => {
    expect(returnChance(TAPPING_CHILD, 900)).toBeCloseTo(0.4, 6);
    expect(returnChance(TAPPING_CHILD, 1400)).toBeCloseTo(0.75, 6);
    expect(returnChance(TAPPING_CHILD, 4000)).toBeCloseTo(0.95, 6);
    expect(returnChance(DECENT, 900)).toBeCloseTo(0.7, 6);
    expect(MIN_WARN_MS).toBe(900);
  });
  it('gives a fourth heart and a sure win on the third try, only while a duel is on', () => {
    expect(planFor(20, 1).spares).toBe('none');
    expect(planFor(20, 2).spares).toBe('always');
    expect(duelHeart(2)).toBe(false);
    setActiveDuel(fightAfter(2));
    expect([0, 1, 2, 3].map(duelHeart)).toEqual([false, false, true, true]);
  });
  it('spares the last heart of one who throws, not of one who does nothing', () => {
    const f = fightAfter(2);
    setActiveDuel(f);
    expect(duelSpares(1)).toBe(false);
    f.hit({ weak: false });
    expect(duelSpares(1)).toBe(true);
    expect(duelSpares(2)).toBe(false);
  });
  it('in the first stages only until she has sent two throws back', () => {
    const f = fightAfter(0, 1);
    setActiveDuel(f);
    f.hit({ weak: false });
    expect(f.spares).toBe(true);
    for (const left of [true, false]) {
      while (!f.gold) f.step(0.05);
      f.answer(1000);
      expect(f.spares).toBe(left);
    }
  });
});

describe('the gold thing comes first', () => {
  const entry = (id: number, x: number, prize = false): AimEntry =>
    ({ id, t: { x, y: 0, r: 40, prize }, at: () => ({ x, y: 0 }) }) as unknown as AimEntry;

  it('before a nearer trophy, for a pull and for a tap', () => {
    const all = [entry(1, 0, true), entry(2, 10, true)];
    expect(goldFirst(all)).toBe(all);
    setGoldBody(2);
    expect(goldFirst(all).map((e) => e.id)).toEqual([2, 1]);
    expect(prizeAt(0, 0, all)?.id).toBe(2);
    expect(tapPick({ x: 0, y: 0 }, all, 1).spot.x).toBe(10);
  });
  it('the old thin ring is off in a duel', () => {
    expect(thinRing(true)).toBe(true);
    setActiveDuel(fightAfter(0));
    expect(thinRing(true)).toBe(false);
  });
});

function fightAfter(knockOuts: number, stage = 20): DuelFight {
  return new DuelFight({
    stage,
    maxHp: 18,
    kinds: ['throw'],
    hp: () => 18,
    knockOuts: () => knockOuts,
    slow: () => false,
    rng: () => 0,
  });
}

afterEach(() => {
  setActiveDuel(null);
  setGoldBody(null);
});
