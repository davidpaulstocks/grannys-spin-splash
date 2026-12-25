/**
 * The exciting early ladder: launchers trade rungs, rungs keep their prices and mechanics, and an
 * older save keeps the rung it held (owned ids trade once, nobody is charged twice).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  LADDER_SWAPS,
  swapOwned,
  swapTable,
} from '../../src/scenes/carnival/launchers/ladderExciting.data';
import { CARNIVAL_LADDER, rowOf } from '../../src/scenes/carnival/launchers/catalogRules';
import { bestOwnedRung, shopNextLauncher } from '../../src/scenes/carnival/shop/shopNext';
import { SaveManager } from '../../src/systems/SaveManager';

describe('the exciting early ladder', () => {
  it('puts the penguin where the rocking chair stood, and the chair where the penguin stood', () => {
    expect(CARNIVAL_LADDER[4]).toBe('penguin_popper');
    expect(CARNIVAL_LADDER[28]).toBe('rocking_chair_flinger');
    expect(rowOf('penguin_popper')?.payload).toBe('lobber');
  });

  it('keeps the rung columns (engine, payload, material) where they were', () => {
    const t = 'a | A | e1 | p1 | m1 | c1 | -\nb | B | e2 | p2 | m2 | c2 | x';
    expect(swapTable(t, [['a', 'b']])).toBe(
      'b | B | e1 | p1 | m1 | c2 | x\na | A | e2 | p2 | m2 | c1 | -',
    );
  });

  it('trades an older save’s owned ids so each keeps its rung, never doubling one', () => {
    const [a, b] = LADDER_SWAPS[0];
    const old = { unlockedGuns: ['shark_soaker', a], selectedGunId: a };
    const now = swapOwned(old);
    expect(now.unlockedGuns).toEqual(['shark_soaker', b]);
    expect(now.selectedGunId).toBe(b);
    const both = swapOwned({ unlockedGuns: [a, b], selectedGunId: a });
    expect(both.unlockedGuns).toHaveLength(2);
    expect(bestOwnedRung(old.unlockedGuns, CARNIVAL_LADDER)).toBe(28);
    expect(bestOwnedRung(now.unlockedGuns, CARNIVAL_LADDER)).toBe(4);
    expect(shopNextLauncher(now.unlockedGuns, CARNIVAL_LADDER)).toBe(CARNIVAL_LADDER[5]);
  });
});

describe('the save migration', () => {
  beforeEach(() => localStorage.clear());

  it('swaps an unstamped save once and a stamped save never', () => {
    const base = new SaveManager().load();
    const raw = {
      ...base,
      carnivalLadder: undefined,
      unlockedGuns: ['shark_soaker', 'rocking_chair_flinger'],
      selectedGunId: 'rocking_chair_flinger',
    };
    localStorage.setItem('grannySpinSplash.save.v1', JSON.stringify(raw));
    const m = new SaveManager();
    const first = m.load();
    expect(first.unlockedGuns).toContain('penguin_popper');
    expect(first.unlockedGuns).not.toContain('rocking_chair_flinger');
    expect(first.carnivalLadder).toBe(1);
    m.save(first);
    const again = new SaveManager().load();
    expect(again.unlockedGuns).toContain('penguin_popper');
    expect(again.selectedGunId).toBe('penguin_popper');
  });

  it('stamps a fresh save so nothing of it is ever swapped', () => {
    expect(new SaveManager().load().carnivalLadder).toBe(1);
  });
});
