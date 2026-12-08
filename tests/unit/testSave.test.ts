import { beforeEach, describe, expect, it } from 'vitest';

import { GRANNY_DEFS } from '../../src/entities/granny/granny.data';
import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { isGrannyJoined } from '../../src/systems/GrannyJoining';
import { isGigOpen, isJamUnlocked, isVenueOpen } from '../../src/systems/Progress';
import { SaveManager } from '../../src/systems/SaveManager';
import { drySpellOn, testSaveLink } from '../../src/systems/testSave';

describe('the all-guns test link', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('is on only for ?guns=all', () => {
    expect(testSaveLink('?guns=all')).toBe('guns');
    expect(testSaveLink('?venue=stadium&gig=1&guns=all')).toBe('guns');
    expect(testSaveLink('')).toBeNull();
    expect(testSaveLink('?guns=some')).toBeNull();
    expect(testSaveLink('?venue=garden')).toBeNull();
  });

  it('owns every gun and lands on Home', () => {
    const save = new SaveManager('guns').load();
    expect(save.unlockedGuns).toEqual(GUN_DEFS.map((gun) => gun.id));
    expect(save.hasPlayed).toBe(true);
  });

  it("never reads or writes the player's own save", () => {
    const real = new SaveManager();
    real.save({ ...real.load(), vault: 250 });

    const test = new SaveManager('guns');
    expect(test.load().vault).toBe(0);
    test.save({ ...test.load(), vault: 9, selectedGunId: 'omega_soaker' });

    const realAgain = new SaveManager().load();
    expect(realAgain.vault).toBe(250);
    expect(realAgain.unlockedGuns.length).toBeLessThan(GUN_DEFS.length);
    expect(new SaveManager('guns').load().selectedGunId).toBe('omega_soaker');
  });

  it('opens everything for ?unlock=all: every gun, world, gig, Jam and granny', () => {
    expect(testSaveLink('?unlock=all')).toBe('everything');
    expect(testSaveLink('?unlock=all&guns=all')).toBe('everything');
    expect(testSaveLink('?unlock=some')).toBeNull();

    const save = new SaveManager('everything').load();
    expect(save.unlockedGuns).toEqual(GUN_DEFS.map((gun) => gun.id));
    expect(save.hasPlayed).toBe(true);
    for (const world of WORLD_DEFS) {
      expect(isVenueOpen(save, world)).toBe(true);
      expect(isGigOpen(save, world.id, 7)).toBe(true);
      expect(isJamUnlocked(save, world.id)).toBe(true);
    }
    for (const granny of GRANNY_DEFS) expect(isGrannyJoined(save, granny)).toBe(true);
  });

  it('keeps the two test saves and the real one apart', () => {
    const everything = new SaveManager('everything');
    everything.save({ ...everything.load(), vault: 77 });
    expect(new SaveManager('guns').load().vault).toBe(0);
    expect(new SaveManager().load().vault).toBe(0);
    expect(new SaveManager('everything').load().vault).toBe(77);
  });
});

describe('the Dry Spell flag', () => {
  it('is on when the constant is, or for ?dry=1 where test links work', () => {
    expect(drySpellOn('', true, false)).toBe(true);
    expect(drySpellOn('?dry=1', false, true)).toBe(true);
    expect(drySpellOn('?show=garden&dry=1', false, true)).toBe(true);
  });

  it('is off otherwise, and ignores ?dry=1 where test links are switched off', () => {
    expect(drySpellOn('', false, true)).toBe(false);
    // `?dry=0` reaches the old game where test links work, and is ignored where they do not.
    expect(drySpellOn('?dry=0', true, true)).toBe(false);
    expect(drySpellOn('?dry=0', true, false)).toBe(true);
    expect(drySpellOn('?dry=0', false, true)).toBe(false);
    expect(drySpellOn('?dry=1', false, false)).toBe(false);
  });
});
