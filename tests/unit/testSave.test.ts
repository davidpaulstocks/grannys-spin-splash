import { beforeEach, describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { SaveManager } from '../../src/systems/SaveManager';
import { allGunsLink } from '../../src/systems/testSave';

describe('the all-guns test link', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('is on only for ?guns=all', () => {
    expect(allGunsLink('?guns=all')).toBe(true);
    expect(allGunsLink('?venue=stadium&gig=1&guns=all')).toBe(true);
    expect(allGunsLink('')).toBe(false);
    expect(allGunsLink('?guns=some')).toBe(false);
    expect(allGunsLink('?venue=garden')).toBe(false);
  });

  it('owns every gun and lands on Home', () => {
    const save = new SaveManager(true).load();
    expect(save.unlockedGuns).toEqual(GUN_DEFS.map((gun) => gun.id));
    expect(save.hasPlayed).toBe(true);
  });

  it("never reads or writes the player's own save", () => {
    const real = new SaveManager();
    real.save({ ...real.load(), vault: 250 });

    const test = new SaveManager(true);
    expect(test.load().vault).toBe(0);
    test.save({ ...test.load(), vault: 9, selectedGunId: 'omega_soaker' });

    const realAgain = new SaveManager().load();
    expect(realAgain.vault).toBe(250);
    expect(realAgain.unlockedGuns.length).toBeLessThan(GUN_DEFS.length);
    expect(new SaveManager(true).load().selectedGunId).toBe('omega_soaker');
  });
});
