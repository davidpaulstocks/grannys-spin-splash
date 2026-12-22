import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { LAUNCHER_BY_GUN } from '../../src/scenes/carnival/launchers/launcher.data';
import {
  PRIZE_SHOW,
  nextLauncherId,
  popScale,
  prizeBeat,
  withPrize,
} from '../../src/scenes/carnival/prize/prizeRules';

const LADDER = GUN_DEFS.map((g) => g.id);

describe('the launcher prize (carnival)', () => {
  it('is the lowest launcher on the ladder not yet owned, and nothing when all are', () => {
    expect(nextLauncherId([], ['a', 'b', 'c'])).toBe('a');
    expect(nextLauncherId(['a', 'c'], ['a', 'b', 'c'])).toBe('b');
    expect(nextLauncherId(['a', 'b', 'c'], ['a', 'b', 'c'])).toBeNull();
  });

  it('goes into the save owned once and in hand, and takes nothing away', () => {
    const save = { unlockedGuns: ['a'], selectedGunId: 'a', vault: 500 };
    const won = withPrize(save, 'b');
    expect(won).toEqual({ unlockedGuns: ['a', 'b'], selectedGunId: 'b', vault: 500 });
    expect(withPrize(won, 'b').unlockedGuns).toEqual(['a', 'b']);
    expect(save.unlockedGuns).toEqual(['a']);
  });

  it('a new player wins a launcher that fires differently at each of the first seven rescues', () => {
    let owned = [LADDER[0] as string];
    let last = LAUNCHER_BY_GUN[owned[0] as string];
    for (let world = 0; world < 7; world++) {
      const id = nextLauncherId(owned, LADDER) as string;
      expect(LAUNCHER_BY_GUN[id], id).toBeDefined();
      expect(LAUNCHER_BY_GUN[id], id).not.toBe(last);
      last = LAUNCHER_BY_GUN[id];
      owned = [...owned, id];
    }
    expect(new Set(owned.map((id) => LAUNCHER_BY_GUN[id])).size).toBe(8);
  });

  it('one a rescue covers the journey: the ladder is longer than the 25 worlds', () => {
    expect(LADDER.length).toBeGreaterThanOrEqual(25 + 1);
  });

  it('pops out, is held up, flies and lands, in that order', () => {
    const s = PRIZE_SHOW;
    expect(prizeBeat(0).phase).toBe('wait');
    expect(prizeBeat(s.popAtMs + 1).phase).toBe('pop');
    expect(prizeBeat(s.popAtMs + s.popMs + 1).phase).toBe('held');
    expect(prizeBeat(s.flyAtMs + 1).phase).toBe('fly');
    expect(prizeBeat(s.flyAtMs + s.flyMs + 1)).toEqual({ phase: 'landed', k: 1 });
    const mid = prizeBeat(s.flyAtMs + s.flyMs / 2);
    expect(mid.k).toBeCloseTo(0.5, 5);
  });

  it('pops past its size and settles at exactly its size', () => {
    expect(popScale(0)).toBe(0);
    expect(popScale(1)).toBeCloseTo(1, 5);
    let max = 0;
    for (let k = 0; k <= 1; k += 0.05) max = Math.max(max, popScale(k));
    expect(max).toBeGreaterThan(1);
    expect(max).toBeLessThanOrEqual(1 + PRIZE_SHOW.overshoot);
  });
});
