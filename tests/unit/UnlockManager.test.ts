/** UnlockManager unit tests — vault, unlock validation, selection (story 5.1). */

import { beforeEach, describe, expect, it } from 'vitest';

import { SaveManager } from '../../src/systems/SaveManager';
import { UnlockManager } from '../../src/systems/UnlockManager';

describe('UnlockManager', () => {
  let save: SaveManager;
  let unlocks: UnlockManager;

  beforeEach(() => {
    localStorage.clear();
    save = new SaveManager();
    unlocks = new UnlockManager(save);
  });

  it('starts with an empty vault and every 0★ launch item already unlocked', () => {
    expect(unlocks.getVault()).toBe(0);
    expect(unlocks.isGrannyUnlocked('classic')).toBe(true); // free
    expect(unlocks.isGrannyUnlocked('squirt')).toBe(true); // also free
    expect(unlocks.isGrannyUnlocked('punk')).toBe(false); // joins at 20 stars
    expect(unlocks.isGunUnlocked('pistol')).toBe(true); // free
    expect(unlocks.isGunUnlocked('hose')).toBe(true); // also free
    expect(unlocks.isGunUnlocked('shark_soaker')).toBe(true); // free since 2026-12-07
    expect(unlocks.isGunUnlocked('bubble_blitz')).toBe(false); // 6,000 coins
    expect(unlocks.isWorldUnlocked('garden')).toBe(true); // open from the start
    expect(unlocks.isWorldUnlocked('workshop')).toBe(false); // needs stars
  });

  it('addStars() accumulates into the vault and persists', () => {
    unlocks.addStars(100);
    unlocks.addStars(50);
    expect(unlocks.getVault()).toBe(150);
    expect(new UnlockManager(new SaveManager()).getVault()).toBe(150);
  });

  it('addStars() ignores non-positive amounts', () => {
    unlocks.addStars(-50);
    unlocks.addStars(0);
    expect(unlocks.getVault()).toBe(0);
  });

  it('never sells a granny for coins: she joins when the stars reach her milestone', () => {
    unlocks.addStars(10_000_000);
    expect(unlocks.isGrannyUnlocked('punk')).toBe(false);
    save.save({ ...save.load(), gigStars: { garden: [3, 3, 3, 3, 3, 3, 2, 0] } }); // 20 stars
    expect(unlocks.isGrannyUnlocked('punk')).toBe(true);
    expect(unlocks.getVault()).toBe(10_000_000); // nothing deducted
  });

  it('keeps a granny an old save already owns, whatever the stars', () => {
    save.save({ ...save.load(), unlockedGrannies: ['classic', 'squirt', 'punk'] });
    expect(unlocks.isGrannyUnlocked('punk')).toBe(true);
  });

  it('unlockGun() fails on an already-unlocked gun (no double-spend)', () => {
    unlocks.addStars(1000);
    expect(unlocks.unlockGun('pistol')).toBe(false); // already unlocked at 0★
    expect(unlocks.getVault()).toBe(1000); // untouched
  });

  it('unlockGun() fails silently for an unknown id, and an unknown granny is never available', () => {
    unlocks.addStars(10000);
    expect(unlocks.isGrannyUnlocked('nonexistent')).toBe(false);
    expect(unlocks.unlockGun('nonexistent')).toBe(false);
  });

  it('grantGun() unlocks for free, does not touch the vault, is idempotent', () => {
    unlocks.addStars(10);
    unlocks.grantGun('shark_soaker');
    expect(unlocks.isGunUnlocked('shark_soaker')).toBe(true);
    expect(unlocks.getVault()).toBe(10);

    unlocks.grantGun('shark_soaker'); // granting again is a no-op, not an error
    expect(unlocks.isGunUnlocked('shark_soaker')).toBe(true);
  });

  it('pickRandomLockedGun() only returns guns at or below maxTier that are still locked', () => {
    for (let i = 0; i < 20; i++) {
      const picked = unlocks.pickRandomLockedGun(2);
      expect(picked === null || ['shark_soaker', 'bubble_blitz'].includes(picked)).toBe(true);
    }
  });

  it('pickRandomLockedGun() returns null once nothing eligible remains', () => {
    unlocks.grantGun('shark_soaker');
    unlocks.grantGun('hose');
    expect(unlocks.pickRandomLockedGun(1)).toBeNull(); // tier-1 guns (pistol/squirter) all unlocked
  });

  it('selectGranny()/selectGun() no-op on a locked item, succeed on an unlocked one', () => {
    unlocks.selectGranny('punk'); // locked — ignored
    expect(unlocks.getSelectedGrannyId()).toBe('classic');

    save.save({ ...save.load(), gigStars: { garden: [3, 3, 3, 3, 3, 3, 2, 0] } });
    unlocks.selectGranny('punk');
    expect(unlocks.getSelectedGrannyId()).toBe('punk');
  });

  it('opens venues on stars earned, never on coins', () => {
    unlocks.selectWorld('workshop'); // locked — ignored
    expect(unlocks.getSelectedWorldId()).toBe('garden');

    unlocks.addStars(100000); // any amount of coins changes nothing
    expect(unlocks.isWorldUnlocked('workshop')).toBe(false);

    // Three stars on four Garden gigs is the twelve the Workshop asks for.
    save.save({ ...save.load(), gigStars: { garden: [3, 3, 3, 3] } });
    expect(unlocks.isWorldUnlocked('workshop')).toBe(true);
    expect(unlocks.getVault()).toBe(100000);

    unlocks.selectWorld('workshop');
    expect(unlocks.getSelectedWorldId()).toBe('workshop');
  });

  it('upgradeGun() spends coins, raises the level and persists', () => {
    expect(unlocks.getGunLevel('pistol')).toBe(1);
    unlocks.addStars(2000);
    expect(unlocks.upgradeGun('pistol')).toBe(true); // 1,500
    expect(unlocks.getGunLevel('pistol')).toBe(2);
    expect(unlocks.getVault()).toBe(500);
    expect(new UnlockManager(new SaveManager()).getGunLevel('pistol')).toBe(2);
  });

  it('upgradeGun() refuses when short, unowned, unknown or at the top', () => {
    unlocks.addStars(1000);
    expect(unlocks.upgradeGun('pistol')).toBe(false); // short
    expect(unlocks.upgradeGun('shark_soaker')).toBe(false); // not owned
    expect(unlocks.upgradeGun('nope')).toBe(false);
    expect(unlocks.getVault()).toBe(1000);
    unlocks.addStars(1_000_000);
    for (let i = 0; i < 4; i++) expect(unlocks.upgradeGun('hose')).toBe(true);
    const vault = unlocks.getVault();
    expect(unlocks.getGunLevel('hose')).toBe(5);
    expect(unlocks.upgradeGun('hose')).toBe(false);
    expect(unlocks.getVault()).toBe(vault);
  });

  it('buy() unlocks and equips a gun, or upgrades for an upgrade reward', () => {
    unlocks.addStars(10_000);
    expect(unlocks.buy({ kind: 'gun', id: 'bubble_blitz' })).toBe(true);
    expect(unlocks.getSelectedGunId()).toBe('bubble_blitz');
    expect(unlocks.buy({ kind: 'upgrade', id: 'bubble_blitz' })).toBe(true);
    expect(unlocks.getGunLevel('bubble_blitz')).toBe(2);
    expect(unlocks.buy({ kind: 'gun', id: 'inferno' })).toBe(false);
  });
});
