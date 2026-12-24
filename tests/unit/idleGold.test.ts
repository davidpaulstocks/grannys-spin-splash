/**
 * An idle tab earns no padlock gold: waves end on their clock and the idle lure fires the game's own
 * shot, so padlocks light and break with nobody playing; they pay only after a shot of the player's own
 * this round (found 2026-12-24: 824 sideways, 1,978 upright a padlock, banked to the save).
 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/poki', () => ({ gameplayStart: vi.fn(), gameplayStop: vi.fn() }));

import { automaticShot, beginPlay } from '../../src/scenes/carnival/carnivalPlay';
import { newCarnivalState, startNextRound } from '../../src/scenes/carnival/carnivalState';
import { LADDER, padlockGold } from '../../src/scenes/carnival/shop/launcherEconomy';

describe('padlock gold needs the player', () => {
  const ask = { next: LADDER[5] ?? '', gold: 0, world: 3, portrait: false };

  it('pays nothing while the player has not fired this round, the milestone after one shot', () => {
    expect(padlockGold({ ...ask, ownShots: 0 })).toBe(0);
    expect(padlockGold({ ...ask, ownShots: 1 })).toBeGreaterThan(0);
    expect(padlockGold({ ...ask, ownShots: 1 })).toBe(padlockGold(ask));
  });

  it('the Garden top-up is held back the same way', () => {
    const garden = { next: LADDER[1] ?? '', gold: 100, world: 0, portrait: true };
    expect(padlockGold({ ...garden, ownShots: 0 })).toBe(0);
    expect(padlockGold({ ...garden, ownShots: 3 })).toBeGreaterThan(0);
  });

  it("the idle lure's shot is not the player's; a real one counts; a new round starts again", () => {
    const s = newCarnivalState();
    automaticShot(() => beginPlay(s));
    expect(s.ownShots).toBe(0);
    beginPlay(s);
    beginPlay(s);
    expect(s.ownShots).toBe(2);
    startNextRound(s);
    expect(s.ownShots).toBe(0);
    beginPlay(s);
    startNextRound(s, true);
    expect(s.ownShots).toBe(0);
    s.mode = 'results';
    beginPlay(s);
    expect(s.ownShots).toBe(0);
  });
});
