import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
vi.mock('../../src/poki', () => ({
  gameplayStart: () => calls.push('start'),
  gameplayStop: () => calls.push('stop'),
}));

import { HANDOVER_FAST_REVEAL_MS } from '../../src/scenes/concert/bus/handover.data';
import {
  CHEST_REVEAL_TOTAL_MS,
  chestRevealTotalMs,
} from '../../src/scenes/concert/chest/chestRevealRules';
import { applyChest, chestContents, chestDue } from '../../src/scenes/concert/chest/placeChest';
import {
  adoptCarried,
  carryPlay,
  endCarried,
  playCarried,
  skipNextPlaceCard,
  takeSkipPlaceCard,
} from '../../src/scenes/concert/playCarry';
import { startPlay, stopPlay } from '../../src/scenes/show/showState';
import { SaveManager } from '../../src/systems/SaveManager';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('play carried across the hand-over (Poki sees no stop and no second start)', () => {
  beforeEach(() => {
    calls.length = 0;
    endCarried();
    calls.length = 0;
  });

  it('hands a live run to the next one without telling Poki anything', () => {
    const old = { live: false };
    startPlay(old);
    carryPlay(old);
    expect(playCarried()).toBe(true);
    const next = { live: false };
    expect(adoptCarried(next)).toBe(true);
    startPlay(next); // the first press of the next place: already live
    stopPlay(old); // the old run's shutdown: nothing to stop
    expect(calls).toEqual(['start']);
    expect(next.live).toBe(true);
  });

  it('stops once for an ad, and the next place then starts once', () => {
    const old = { live: false };
    startPlay(old);
    carryPlay(old);
    endCarried();
    endCarried();
    const next = { live: false };
    expect(adoptCarried(next)).toBe(false);
    startPlay(next);
    expect(calls).toEqual(['start', 'stop', 'start']);
  });

  it('carries nothing from a run that was not live', () => {
    const old = { live: false };
    carryPlay(old);
    expect(playCarried()).toBe(false);
  });

  it('skips the name card once', () => {
    skipNextPlaceCard();
    expect(takeSkipPlaceCard()).toBe(true);
    expect(takeSkipPlaceCard()).toBe(false);
  });
});

describe('the rewards are the same whatever a press does', () => {
  it('grants the same chest once, however the ride is skipped', () => {
    localStorage.clear();
    const save = new SaveManager().load();
    const held = chestContents(save, 'garden', null);
    const once = applyChest(save, 'garden', held);
    // The grant is a pure function of the save: a tapped ride and an untapped ride read the same one.
    expect(applyChest(save, 'garden', chestContents(save, 'garden', null))).toEqual(once);
    expect(chestDue(once, 'garden')).toBe(false);
    if (held.kind === 'blaster') {
      expect(once.unlockedGuns).toContain(held.gunId);
      expect(once.selectedGunId).toBe(held.gunId);
    } else {
      expect(once.vault).toBe(save.vault + held.coins);
    }
  });

  it('shows the blaster slam in 1.4 seconds after a press and never longer than the plain one', () => {
    expect(chestRevealTotalMs(true)).toBe(HANDOVER_FAST_REVEAL_MS);
    expect(chestRevealTotalMs(true)).toBeLessThanOrEqual(CHEST_REVEAL_TOTAL_MS);
    expect(chestRevealTotalMs(false)).toBe(CHEST_REVEAL_TOTAL_MS);
  });
});
