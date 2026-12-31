import { beforeEach, describe, expect, it } from 'vitest';

import { saveManager } from '../../src/systems/SaveManager';
import { setReward } from '../../src/scenes/carnival/reward/rewardSwitch';
import type { SaveData } from '../../src/types/save';
import {
  chosenFor,
  launchPlan,
  resetSessionStreak,
  sessionStreak,
  started,
  won,
} from '../../src/scenes/carnival/wheel/wheelState';

const base = (): SaveData => ({ ...saveManager.load(), carnivalFreed: {}, showStars: {} });

describe('the wheel save bookkeeping', () => {
  beforeEach(() => resetSessionStreak());

  it('a world begun is the current one and uses up the choice that named it', () => {
    const choice = chosenFor(base(), 'garden', 5);
    const s0: SaveData = { ...base(), wheelNext: choice };
    const next = choice.id;
    const s1 = started(s0, next);
    expect(s1.wheelCurrent).toBe(next);
    expect(s1.wheelNext).toBeUndefined();
    expect(s1.wheelStarted).toContain(next);
  });

  it('a first-ever save plays the Garden with no spin; a reload mid-world resumes it with no spin', () => {
    expect(launchPlan(base())).toMatchObject({ place: 'garden', spin: false, reveal: false });
    const mid = { ...base(), wheelCurrent: 'sea', carnivalFreed: { garden: 3 } };
    expect(launchPlan(mid)).toMatchObject({ place: 'sea', spin: false, reveal: false });
  });

  it('a returning player with the last world freed gets the reveal and no spin, and asking twice gives the same world', () => {
    const save = {
      ...base(),
      carnivalFreed: { garden: 3 },
      showStars: { garden: 3 },
      experimentSeed: 77,
    };
    const a = launchPlan(save);
    const b = launchPlan(save);
    expect(a).toMatchObject({ spin: false, reveal: true });
    expect(a.place).toBe(b.place);
    expect(a.place).not.toBe('garden');
    setReward(false);
    expect(launchPlan(save)).toMatchObject({ spin: true, reveal: false, place: a.place });
    setReward(null);
  });

  it('the way in at a launch starts from the world just won, whichever was won first', () => {
    const next = { id: 'ship', from: 'garden', gold: false, ring: [], spin: 0 };
    const save = { ...base(), carnivalFreed: { garden: 3, sea: 3 }, wheelNext: next };
    expect(launchPlan(save)).toMatchObject({ place: 'ship', from: 'garden', reveal: true });
  });

  it('a win clears the current world, counts the spin and the clean streak; a loss in it breaks the streak', () => {
    let s: SaveData = { ...base(), wheelCurrent: 'garden', wheelSpins: 0 };
    s = won(s, 'garden', true);
    expect(s.wheelCurrent).toBeUndefined();
    expect(s.wheelSpins).toBe(1);
    expect(sessionStreak()).toBe(1);
    won(s, 'kitchen', false);
    expect(sessionStreak()).toBe(0);
  });

  it('the golden world a streak earned spends it: the next choice is not promised gold again', () => {
    let s: SaveData = { ...base(), wheelSpins: 5 };
    for (const id of ['garden', 'kitchen', 'workshop']) s = won(s, id, true);
    expect(sessionStreak()).toBe(3);
    const golds = (over: Partial<SaveData>): number =>
      Array.from({ length: 200 }, (_, seed) => chosenFor({ ...s, ...over }, 'sea', seed + 1)).filter(
        (n) => n.gold,
      ).length;
    expect(golds({})).toBe(200);
    expect(golds({ wheelGoldWorld: 'sea' })).toBeLessThan(100);
  });

  it('the lap turns over when all 25 worlds are freed', () => {
    const freed: Record<string, number> = {};
    const ids = [
      'garden',
      'kitchen',
      'workshop',
      'toyshop',
      'funfair',
      'disco',
      'bowling',
      'office',
      'stadium',
      'cricket',
      'car',
      'train',
      'saloon',
      'desert',
      'jungle',
      'dino',
      'beach',
      'speedboat',
      'ship',
      'sea',
      'castle',
      'haunted',
      'mountains',
      'antarctica',
    ];
    for (const id of ids) freed[id] = 3;
    const out = won({ ...base(), carnivalFreed: freed }, 'space', true);
    expect(out.wheelLap).toBe(1);
    expect(out.wheelDone ?? []).toEqual([]);
  });
});
