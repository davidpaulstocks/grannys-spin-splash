import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { SaveManager } from '../../src/systems/SaveManager';
import { chestPrize, grantChestPrize } from '../../src/scenes/show/chestRules';
import { chestCoins, fullBand } from '../../src/scenes/show/showRules';

const garden = WORLD_DEFS[0];
if (!garden) throw new Error('no worlds');

describe('the chest', () => {
  it('holds the next blaster the player does not own, and grants it free and equipped', () => {
    const saves = new SaveManager();
    const before = saves.load();
    const prize = chestPrize(before, garden, 1);
    expect(prize.kind).toBe('blaster');
    if (prize.kind !== 'blaster') return;
    expect(before.unlockedGuns).not.toContain(prize.gun.id);
    const vault = before.vault;
    grantChestPrize(saves, garden.id, prize);
    const after = saves.load();
    expect(after.unlockedGuns).toContain(prize.gun.id);
    expect(after.selectedGunId).toBe(prize.gun.id);
    expect(after.vault).toBe(vault);
  });
  it('holds ten full-band pay ticks of coins when every blaster is owned', () => {
    const saves = new SaveManager();
    const owned = { ...saves.load(), unlockedGuns: GUN_DEFS.map((g) => g.id) };
    const prize = chestPrize(owned, garden, 2);
    expect(prize).toEqual({ kind: 'coins', amount: chestCoins(fullBand(garden), 2) });
    saves.save(owned);
    grantChestPrize(saves, garden.id, prize);
    expect(saves.load().vault).toBe(owned.vault + chestCoins(fullBand(garden), 2));
  });
});
