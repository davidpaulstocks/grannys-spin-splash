import { describe, expect, it, vi } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { BLASTER_PAUSE_MS } from '../../src/scenes/concert/blasterPause.data';
import {
  applyChest,
  chestCoins,
  chestContents,
  chestDue,
  nextUnownedBlaster,
} from '../../src/scenes/concert/chest/placeChest';
import { padlockBonus } from '../../src/scenes/concert/concertEconomy';
import { CHEST_COIN_SHARE } from '../../src/scenes/concert/chest/placeChest.data';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

function ownsAll(save: SaveData): SaveData {
  return { ...save, unlockedGuns: GUN_DEFS.map((g) => g.id) };
}

describe('the end-of-place treasure chest', () => {
  it('is due until its place has been opened, per place', () => {
    const save = fresh();
    expect(chestDue(save, 'garden')).toBe(true);
    const opened = { ...save, chestsOpened: ['garden'] };
    expect(chestDue(opened, 'garden')).toBe(false);
    expect(chestDue(opened, MAP_PLACES[1]?.id ?? 'kitchen')).toBe(true);
  });

  it('gives the next blaster up the ladder that is not owned yet', () => {
    const save = fresh();
    const next = nextUnownedBlaster(save);
    expect(next).not.toBeNull();
    expect(save.unlockedGuns).not.toContain(next);
    expect(chestContents(save, 'garden', null)).toEqual({ kind: 'blaster', gunId: next });
  });

  it('equips what it gives and marks the place opened; old save fields stay untouched', () => {
    const save = { ...fresh(), prizesClaimed: [5, 10], ownedPaints: ['own', 'gold'] };
    const held = chestContents(save, 'garden', null);
    const after = applyChest(save, 'garden', held);
    expect(held.kind).toBe('blaster');
    if (held.kind === 'blaster') {
      expect(after.unlockedGuns).toContain(held.gunId);
      expect(after.selectedGunId).toBe(held.gunId);
    }
    expect(after.chestsOpened).toEqual(['garden']);
    expect(after.prizesClaimed).toEqual([5, 10]);
    expect(after.ownedPaints).toEqual(['own', 'gold']);
    expect(after.vault).toBe(save.vault);
  });

  it('takes the same rung a purchase would take next (the ladder is climbed a rung at a time)', () => {
    let save = fresh();
    for (let i = 0; i < 3; i++) {
      const held = chestContents(save, 'garden', null);
      if (held.kind !== 'blaster') throw new Error('no blaster');
      expect(held.gunId).toBe(GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id))?.id);
      save = applyChest(save, 'garden', held);
    }
  });

  it('pays coins when every blaster is owned: about 30 percent of the next place first padlock', () => {
    const save = ownsAll(fresh());
    const held = chestContents(save, 'garden', null);
    expect(held.kind).toBe('coins');
    const expected = Math.round(padlockBonus(1, 0) * CHEST_COIN_SHARE);
    expect(chestCoins('garden')).toBe(expected);
    const after = applyChest(save, 'garden', held);
    expect(after.vault).toBe(save.vault + expected);
    expect(after.unlockedGuns).toEqual(save.unlockedGuns);
  });

  it('uses the last place’s own padlock when no place follows it', () => {
    const last = MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '';
    expect(chestCoins(last)).toBeGreaterThan(0);
  });

  it('pays coins instead of a second reveal when a blaster was bought with coins less than a pause ago', () => {
    const save = fresh();
    expect(chestContents(save, 'garden', 1000).kind).toBe('coins');
    expect(chestContents(save, 'garden', BLASTER_PAUSE_MS - 1).kind).toBe('coins');
    expect(chestContents(save, 'garden', BLASTER_PAUSE_MS).kind).toBe('blaster');
  });
});
