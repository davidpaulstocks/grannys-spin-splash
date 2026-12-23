import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';
import { LAUNCHER_BY_GUN } from '../../src/scenes/carnival/launchers/launcher.data';
import {
  NO_PRIZES,
  PADLOCK_SHOW,
  PRIZES_PER_WORLD,
  PRIZE_SHOW,
  ladderPlan,
  nextLauncherId,
  nextLaunchers,
  popScale,
  prizeBeat,
  prizesOwed,
  skipTo,
  withPrize,
  type PrizeCount,
} from '../../src/scenes/carnival/prize/prizeRules';

const LADDER = CARNIVAL_LADDER;

describe('the launcher prize (carnival): which launcher', () => {
  it('is the lowest launcher on the ladder not yet owned, and nothing when all are', () => {
    expect(nextLauncherId([], ['a', 'b', 'c'])).toBe('a');
    expect(nextLauncherId(['a', 'c'], ['a', 'b', 'c'])).toBe('b');
    expect(nextLauncherId(['a', 'b', 'c'], ['a', 'b', 'c'])).toBeNull();
  });

  it('a save that already owns blasters is given the next it lacks, in ladder order, never one it has', () => {
    const owned = [LADDER[0], LADDER[1], LADDER[2], LADDER[5], 'pistol', 'hose'] as string[];
    expect(nextLauncherId(owned, LADDER)).toBe(LADDER[3]);
    expect(nextLaunchers(owned, LADDER, 3)).toEqual([LADDER[3], LADDER[4], LADDER[6]]);
    expect(nextLaunchers(LADDER, LADDER, 3)).toEqual([]);
  });

  it('goes into the save owned once and in hand, and takes nothing away', () => {
    const save = { unlockedGuns: ['a'], selectedGunId: 'a', vault: 500 };
    const won = withPrize(save, 'b');
    expect(won).toEqual({ unlockedGuns: ['a', 'b'], selectedGunId: 'b', vault: 500 });
    expect(withPrize(won, 'b').unlockedGuns).toEqual(['a', 'b']);
    expect(save.unlockedGuns).toEqual(['a']);
  });

  it('the first seven launchers a new player wins each fire differently from the one before', () => {
    let owned = [LADDER[0] as string];
    let last = LAUNCHER_BY_GUN[owned[0] as string];
    for (let n = 0; n < 7; n++) {
      const id = nextLauncherId(owned, LADDER) as string;
      expect(LAUNCHER_BY_GUN[id], id).toBeDefined();
      expect(LAUNCHER_BY_GUN[id], id).not.toBe(last);
      last = LAUNCHER_BY_GUN[id];
      owned = [...owned, id];
    }
    expect(new Set(owned.map((id) => LAUNCHER_BY_GUN[id])).size).toBe(8);
  });
});

describe('the launcher prize: one at every padlock', () => {
  /** Feeds a run of (round, padlocks broken) readings; returns the launchers owed at each. */
  function owedOver(readings: readonly (readonly [number, number])[]): number[] {
    let count: PrizeCount = NO_PRIZES;
    return readings.map(([round, broken]) => {
      const r = prizesOwed(count, round, broken);
      count = r.count;
      return r.owed;
    });
  }

  it('each padlock pays once, as it breaks: three a world', () => {
    expect(
      owedOver([
        [0, 0],
        [0, 1],
        [0, 1],
        [0, 2],
        [0, 3],
        [0, 3],
      ]),
    ).toEqual([0, 1, 0, 1, 1, 0]);
    expect(PRIZES_PER_WORLD).toBe(3);
  });

  it('padlocks the player never cracked still pay when the villain falls and the cage bursts', () => {
    expect(
      owedOver([
        [0, 0],
        [0, 3],
      ]),
    ).toEqual([0, 3]);
  });

  it('a lost boss pays nothing twice: padlocks kept, or put back and broken again, are already paid', () => {
    // Kept (the cage is not remade on a retry) ...
    expect(
      owedOver([
        [0, 2],
        [0, 2],
        [0, 3],
      ]),
    ).toEqual([2, 0, 1]);
    // ... and even if a cage were remade with every padlock back on.
    expect(
      owedOver([
        [0, 2],
        [0, 0],
        [0, 1],
        [0, 2],
        [0, 3],
      ]),
    ).toEqual([2, 0, 0, 0, 1]);
  });

  it("a new round of the same world (the encore at the journey's end) pays its three again", () => {
    expect(
      owedOver([
        [0, 3],
        [1, 0],
        [1, 1],
        [1, 3],
      ]),
    ).toEqual([3, 0, 1, 2]);
  });

  it('the ladder lasts the journey: 75 on the 25 worlds, what is left in the encore', () => {
    const worlds = MAP_PLACES.length;
    expect(worlds).toBe(25);
    const plan = ladderPlan(LADDER.length, worlds);
    expect(plan.onJourney).toBe(75);
    // 90 launchers, one in hand from the start: fourteen are still to win after the last world.
    expect(LADDER.length).toBe(90);
    expect(plan.inEncore).toBe(14);
    expect(ladderPlan(10, 25)).toEqual({ onJourney: 9, inEncore: 0 });
  });
});

describe('the launcher prize: the show', () => {
  it("the rescue's prize pops out, is held up, flies and lands, in that order", () => {
    const s = PRIZE_SHOW;
    expect(prizeBeat(0).phase).toBe('wait');
    expect(prizeBeat(s.popAtMs + 1).phase).toBe('pop');
    expect(prizeBeat(s.popAtMs + s.popMs + 1).phase).toBe('held');
    expect(prizeBeat(s.flyAtMs + 1).phase).toBe('fly');
    expect(prizeBeat(s.flyAtMs + s.flyMs + 1)).toEqual({ phase: 'landed', k: 1 });
    const mid = prizeBeat(s.flyAtMs + s.flyMs / 2);
    expect(mid.k).toBeCloseTo(0.5, 5);
  });

  it("a padlock's prize is out at once and in her hands in about a second", () => {
    const s = PADLOCK_SHOW;
    expect(prizeBeat(0, s).phase).toBe('pop');
    expect(prizeBeat(s.popMs + 1, s).phase).toBe('held');
    expect(prizeBeat(s.flyAtMs + s.flyMs, s).phase).toBe('landed');
    expect(s.flyAtMs + s.flyMs).toBeLessThanOrEqual(1100);
  });

  it('a press sends a held prize on its way, but never before it has been seen', () => {
    const s = PADLOCK_SHOW;
    expect(skipTo(100, s)).toBe(100);
    expect(skipTo(s.skipFromMs, s)).toBe(s.flyAtMs);
    expect(skipTo(s.flyAtMs - 1, s)).toBe(s.flyAtMs);
    expect(skipTo(s.flyAtMs + 50, s)).toBe(s.flyAtMs + 50);
    // Seen for at least the pop: the skip opens after the pop is over.
    expect(s.skipFromMs).toBeGreaterThanOrEqual(s.popMs);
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
