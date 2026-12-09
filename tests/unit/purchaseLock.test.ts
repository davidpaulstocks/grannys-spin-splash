import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import {
  isPurchaseLocked,
  lockAfterPurchase,
  unlockAfterShow,
} from '../../src/systems/purchaseLock';
import { nextReward } from '../../src/systems/Rewards';
import { SaveManager } from '../../src/systems/SaveManager';
import { UnlockManager } from '../../src/systems/UnlockManager';

describe('one blaster a show', () => {
  it('starts unlocked, locks after a purchase and lifts after one finished show', () => {
    const save = new SaveManager().load();
    expect(save.purchaseLockShows).toBe(0);
    expect(isPurchaseLocked(save)).toBe(false);
    const locked = lockAfterPurchase(save);
    expect(isPurchaseLocked(locked)).toBe(true);
    expect(isPurchaseLocked(unlockAfterShow(locked))).toBe(false);
    expect(unlockAfterShow(unlockAfterShow(locked)).purchaseLockShows).toBe(0);
  });

  it('reads an older save with no field as unlocked', () => {
    const old = { ...new SaveManager().load(), purchaseLockShows: undefined } as never;
    expect(isPurchaseLocked(old)).toBe(false);
  });

  it('refuses a second purchase and a rewarded grant until a show is finished', () => {
    const saves = new SaveManager();
    saves.save({ ...saves.load(), vault: 100_000_000 });
    const unlocks = new UnlockManager(saves);
    const first = unlocks.nextGunId() ?? '';
    expect(unlocks.unlockGun(first)).toBe(true);
    expect(isPurchaseLocked(saves.load())).toBe(true);
    const second = unlocks.nextGunId() ?? '';
    expect(unlocks.unlockGun(second)).toBe(false);
    unlocks.grantGun(second);
    expect(unlocks.isGunUnlocked(second)).toBe(false);
    saves.save(unlockAfterShow(saves.load()));
    expect(unlocks.unlockGun(second)).toBe(true);
  });

  it('shows the next blaster as not affordable but locked while the lock holds', () => {
    const saves = new SaveManager();
    const rich = { ...saves.load(), vault: 100_000_000, purchaseLockShows: 0 };
    expect(nextReward(rich)?.canAfford).toBe(true);
    const locked = nextReward(lockAfterPurchase(rich));
    expect(locked?.canAfford).toBe(false);
    expect(locked?.locked).toBe(true);
    expect(GUN_DEFS.length).toBeGreaterThan(3);
  });
});
