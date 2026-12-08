import { describe, expect, it, vi } from 'vitest';

import { SaveManager } from '../../src/systems/SaveManager';
import { CHEST_SHARE, chestCoinsFor, grantChestCoins } from '../../src/scenes/show/chestRules';
import { attemptTotal } from '../../src/scenes/show/showEconomy';
import { expectedIndex } from '../../src/systems/blasterNeed';

/** config.ts pulls in Phaser (which needs a canvas); the pay rules only want the two canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('the chest', () => {
  it('holds about a third of what a middling show at the place pays', () => {
    for (const place of [0, 3, 10, 24]) {
      const full = attemptTotal(place, expectedIndex(place));
      expect(chestCoinsFor(place)).toBeGreaterThan(full * CHEST_SHARE * 0.97);
      expect(chestCoinsFor(place)).toBeLessThan(full * CHEST_SHARE * 1.03);
    }
  });

  it('holds nothing for a place that is not on the map', () => {
    expect(chestCoinsFor(-1)).toBe(0);
  });

  it('puts its coins in the bank and gives no blaster', () => {
    const saves = new SaveManager();
    const before = saves.load();
    grantChestCoins(saves, 'garden', 1234);
    const after = saves.load();
    expect(after.vault).toBe(before.vault + 1234);
    expect(after.unlockedGuns).toEqual(before.unlockedGuns);
    expect(after.selectedGunId).toBe(before.selectedGunId);
  });
});
