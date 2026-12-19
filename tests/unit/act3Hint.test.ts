import { describe, expect, it } from 'vitest';

import { calmHelpers, calmStreaks, isCalmPlace } from '../../src/scenes/concert/calm/calmRules';
import {
  needChipPoint,
  needRemaining,
  ringShows,
} from '../../src/scenes/concert/teach/chairGuideRules';
import { pickObjective, padlockNeeds } from '../../src/scenes/concert/teach/objective';
import { NAG, nagShows } from '../../src/scenes/concert/teach/targetNag';

const guide = {
  chair: true,
  boughtHere: 5,
  now: 0,
  openedAt: 0,
  lastInputAt: 0,
  aimedEver: true,
  aimingNow: false,
  touchActive: false,
};

describe('what to do in the last act', () => {
  it('with every chair bought and a padlock waiting, the hand goes to the quietest instrument, never a chair or crate', () => {
    const spot = (id: string, speed: number) => ({ id, x: 100, y: 100, radius: 40, speed });
    const stopped = padlockNeeds([spot('a', 100), spot('b', 5), spot('c', 100)]);
    const o = pickObjective({
      playMs: 200_000,
      popups: [],
      chair: null,
      prize: { x: 5, y: 5, radius: 50 },
      stopped,
      from: { x: 0, y: 0 },
      keep: null,
      padlockFirst: true,
    });
    expect(o?.kind).toBe('instrument');
    expect(o?.id).toBe('b');
  });

  it('shows the ring at once for a quiet instrument a padlock needs, even after many purchases', () => {
    expect(ringShows(guide)).toBe(false);
    expect(ringShows({ ...guide, padlockQuiet: true })).toBe(true);
  });

  it('brings the hand after 2.5 s instead of 5 s', () => {
    const base = { clock: { key: 'k', ms: NAG.padlockAfterMs }, settled: false, otherHand: false };
    expect(nagShows({ ...base, steering: true })).toBe(false);
    expect(nagShows({ ...base, steering: true, padlockQuiet: true })).toBe(true);
    expect(nagShows({ ...base, steering: false, padlockQuiet: true })).toBe(false);
    expect(NAG.padlockAfterMs).toBeLessThan(NAG.afterMs);
  });

  it('counts the instruments still to play, forgiveness included', () => {
    expect(needRemaining(8, 2, 3)).toBe(3);
    expect(needRemaining(8, 2, 6)).toBe(0);
    expect(needRemaining(1, 0, 0)).toBe(1);
    expect(needRemaining(5, 4, 0)).toBe(1);
  });
});

describe('the need chip', () => {
  it('floats above the arrow, or under the instrument when that would reach the top bar', () => {
    expect(needChipPoint({ x: 400, y: 500 }, 40, 80, 44, 130)).toEqual({ x: 400, y: 380 });
    expect(needChipPoint({ x: 400, y: 200 }, 40, 80, 44, 130)).toEqual({ x: 400, y: 284 });
  });
});

describe('calmer busy places', () => {
  it('thins weather and helper drops in places 4 to 8 only', () => {
    expect(isCalmPlace(2)).toBe(false);
    for (let p = 3; p <= 7; p++) expect(isCalmPlace(p)).toBe(true);
    expect(isCalmPlace(8)).toBe(false);
    expect(calmStreaks(40, 4)).toBe(20);
    expect(calmStreaks(40, 1)).toBe(40);
    expect(calmHelpers(6, 5)).toBe(3);
    expect(calmHelpers(2, 5)).toBe(2);
    expect(calmHelpers(6, 9)).toBe(6);
  });
});
