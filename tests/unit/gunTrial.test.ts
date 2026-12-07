import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));

import { GIGS_PER_VENUE } from '../../src/entities/world/gigs.data';
import { SaveManager } from '../../src/systems/SaveManager';
import { trialGig } from '../../src/ui/gunTrial';

describe('a blaster tried for one gig', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('is played in the next gig of the world the player is in, counted in after the tap', () => {
    const save = new SaveManager().load();
    const gig = trialGig({ ...save, gigStars: { garden: [2, 1] } }, 'dragon_drencher');
    expect(gig).toMatchObject({
      gunId: 'dragon_drencher',
      worldId: 'garden',
      gig: 2,
      playerClicked: true,
    });
  });

  it('falls back to an open world when the saved one is still locked', () => {
    const save = new SaveManager().load();
    const gig = trialGig({ ...save, selectedWorldId: 'mountains' }, 'shark_soaker');
    expect(gig.worldId).toBe('garden');
    expect(gig.gig).toBeLessThan(GIGS_PER_VENUE);
  });

  it("never adds the blaster to the save: the next gig is played with the player's own", () => {
    const manager = new SaveManager();
    const before = manager.load();
    trialGig(before, 'dragon_drencher');
    expect(manager.load().unlockedGuns).toEqual(before.unlockedGuns);
    expect(manager.load().selectedGunId).toBe(before.selectedGunId);
  });
});
