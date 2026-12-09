import { beforeEach, describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import {
  ECONOMY_VERSION,
  MIGRATED_BANK_RUNGS,
  migrateEconomy,
  nextRungPrice,
} from '../../src/systems/economyMigration';
import { SaveManager } from '../../src/systems/SaveManager';
import { armPurchaseLock, unlockAfterShow } from '../../src/systems/purchaseLock';
import { UnlockManager } from '../../src/systems/UnlockManager';
import type { SaveData } from '../../src/types/save';

const KEY = 'grannySpinSplash.save.v1';

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

/** A save as an older build wrote it: no economy version. */
function oldSave(over: Partial<SaveData>): void {
  const { economyVersion: _gone, ...rest } = { ...fresh(), ...over };
  void _gone;
  localStorage.setItem(KEY, JSON.stringify(rest));
}

describe('the economy version of a save', () => {
  beforeEach(() => localStorage.clear());

  it("cuts an old save's bank to 1.5 times the price of its next rung, once, keeping its blasters", () => {
    const owned = GUN_DEFS.slice(0, 8).map((g) => g.id);
    oldSave({ vault: 5_000_000, unlockedGuns: owned });
    const loaded = new SaveManager().load();
    const price = GUN_DEFS[8]?.cost ?? 0;
    expect(MIGRATED_BANK_RUNGS).toBe(1.5);
    expect(loaded.vault).toBe(Math.floor(price * MIGRATED_BANK_RUNGS));
    expect(loaded.unlockedGuns).toEqual(owned);
    expect(loaded.economyVersion).toBe(ECONOMY_VERSION);
    // Written back: a second read under the same version changes nothing.
    expect(JSON.parse(localStorage.getItem(KEY) ?? '{}').vault).toBe(loaded.vault);
    const again = new SaveManager().load();
    expect(again.vault).toBe(loaded.vault);
  });

  it('never raises a bank that is already below the cap', () => {
    oldSave({ vault: 100 });
    expect(new SaveManager().load().vault).toBe(100);
  });

  it('leaves a save of the current version alone', () => {
    const save = { ...fresh(), vault: 9_000_000 };
    expect(migrateEconomy(save).vault).toBe(9_000_000);
  });

  it('leaves the bank of a save that owns every blaster alone, and stamps it', () => {
    const all = { ...fresh(), vault: 123, unlockedGuns: GUN_DEFS.map((g) => g.id) };
    const { economyVersion: _gone, ...old } = all;
    void _gone;
    const migrated = migrateEconomy(old as unknown as SaveData);
    expect(migrated.vault).toBe(123);
    expect(migrated.economyVersion).toBe(ECONOMY_VERSION);
    expect(nextRungPrice(all)).toBeNull();
  });
});

describe('buying is strictly the next rung', () => {
  beforeEach(() => localStorage.clear());

  it('refuses any blaster but the lowest not owned, however many coins there are', () => {
    const saves = new SaveManager();
    saves.save({ ...saves.load(), vault: 100_000_000 });
    const unlocks = new UnlockManager(saves);
    const next = GUN_DEFS.find((g) => !saves.load().unlockedGuns.includes(g.id));
    const later = GUN_DEFS[GUN_DEFS.length - 1];
    expect(unlocks.nextGunId()).toBe(next?.id);
    expect(unlocks.unlockGun(later?.id ?? '')).toBe(false);
    expect(unlocks.buy({ kind: 'gun', id: later?.id ?? '' })).toBe(false);
    expect(saves.load().vault).toBe(100_000_000);
    unlocks.grantGun(later?.id ?? '');
    expect(unlocks.isGunUnlocked(later?.id ?? '')).toBe(false);
  });

  it('buys the next rung, then the one after it once a show has been finished', () => {
    const saves = new SaveManager();
    saves.save({ ...saves.load(), vault: 100_000_000 });
    const unlocks = new UnlockManager(saves);
    const first = unlocks.nextGunId() ?? '';
    expect(unlocks.buy({ kind: 'gun', id: first })).toBe(true);
    const second = unlocks.nextGunId() ?? '';
    expect(second).not.toBe(first);
    // One blaster a show: buying is locked until a show is finished.
    expect(unlocks.buy({ kind: 'gun', id: second })).toBe(false);
    saves.save(unlockAfterShow(armPurchaseLock(saves.load())));
    expect(unlocks.buy({ kind: 'gun', id: second })).toBe(true);
  });

  it('only gives the next rung by a rewarded video', () => {
    const saves = new SaveManager();
    const unlocks = new UnlockManager(saves);
    const next = unlocks.nextGunId() ?? '';
    unlocks.grantGun(next);
    expect(unlocks.isGunUnlocked(next)).toBe(true);
  });
});

describe('economy version 2', () => {
  it('cuts a version-1 save with a huge bank once more, to 1.5 times its next rung', () => {
    const base = fresh();
    const price = nextRungPrice(base) ?? 0;
    const migrated = migrateEconomy({ ...base, vault: 53_223, economyVersion: 1 });
    expect(migrated.vault).toBe(Math.min(53_223, Math.floor(price * 1.5)));
    expect(migrated.economyVersion).toBe(ECONOMY_VERSION);
  });
});

describe('economy version 3 (2026-12-09: one blaster a place, the Drip Pistol and Garden Hose gone)', () => {
  it('cuts a version-2 save with a big bank to 1.5 times the new next rung, and keeps old owned ids', () => {
    localStorage.clear();
    const base = new SaveManager().load();
    const price = nextRungPrice(base) ?? 0;
    const old = {
      ...base,
      vault: 9_000_000,
      economyVersion: 2,
      unlockedGuns: ['pistol', 'hose', ...base.unlockedGuns],
    };
    const migrated = migrateEconomy(old);
    expect(migrated.vault).toBe(Math.floor(price * MIGRATED_BANK_RUNGS));
    expect(migrated.economyVersion).toBe(ECONOMY_VERSION);
    expect(migrated.unlockedGuns).toContain('pistol');
    expect(ECONOMY_VERSION).toBe(3);
  });
});
