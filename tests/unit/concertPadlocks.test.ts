import { describe, expect, it } from 'vitest';

import { BUS_BREAK_FROM_RIDE } from '../../src/scenes/concert/bus.data';
import { busBreakDue, busPlan, collectPrizes } from '../../src/scenes/concert/busRules';
import { seatsFor } from '../../src/scenes/concert/concertRules';
import { breakPadlock } from '../../src/scenes/concert/concertState';
import { CLIMAX_SKIP_MS } from '../../src/scenes/concert/padlock.data';
import {
  bandCentre,
  climaxSkippable,
  fullBandMoment,
  padlockPoint,
  padlockWaiting,
} from '../../src/scenes/concert/padlockRules';
import { PRIZES } from '../../src/scenes/concert/prizePath.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { actBucket } from '../../src/systems/funnel';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

/** A save with the first `n` places of the journey complete. */
function freed(n: number): SaveData {
  localStorage.clear();
  let save: SaveData = new SaveManager().load();
  for (const place of MAP_PLACES.slice(0, n)) {
    for (let i = 0; i < 3; i++) save = breakPadlock(save, place.id);
  }
  return save;
}

describe('what a full band sets off', () => {
  const garden = seatsFor('garden'); // 8: padlocks at 4, 6 and 8

  it('is only a Frenzy below the milestone', () => {
    expect(fullBandMoment(garden, 3, 0)).toBe('frenzy');
    expect(fullBandMoment(garden, 5, 1)).toBe('frenzy');
    expect(fullBandMoment(garden, 7, 2)).toBe('frenzy');
  });

  it('breaks the first two padlocks at their sizes and makes the third the climax', () => {
    expect(fullBandMoment(garden, 4, 0)).toBe('padlock');
    expect(fullBandMoment(garden, 6, 1)).toBe('padlock');
    expect(fullBandMoment(garden, 8, 2)).toBe('climax');
  });

  it('breaks one padlock at a time even when the band is far past the mark', () => {
    expect(fullBandMoment(garden, 8, 0)).toBe('padlock');
    expect(fullBandMoment(garden, 8, 1)).toBe('padlock');
  });

  it('is only a Frenzy once every padlock is broken', () => {
    expect(fullBandMoment(garden, 8, 3)).toBe('frenzy');
  });
});

describe('a padlock waiting for the whole band', () => {
  it('waits from its milestone size until it is broken', () => {
    expect(padlockWaiting(8, 3, 0)).toBe(false);
    expect(padlockWaiting(8, 4, 0)).toBe(true);
    expect(padlockWaiting(8, 5, 1)).toBe(false);
    expect(padlockWaiting(8, 8, 2)).toBe(true);
    expect(padlockWaiting(8, 8, 3)).toBe(false);
  });
});

describe('padlock geometry and the skip', () => {
  it('hangs the three padlocks left to right across the cage, above its foot', () => {
    const cage = { x: 400, footY: 600, cageWidth: 150, cageHeight: 190 };
    const xs = [0, 1, 2].map((n) => padlockPoint(cage, n).x);
    expect(xs[0]).toBeLessThan(xs[1] ?? 0);
    expect(xs[1]).toBeCloseTo(400);
    expect(xs[2]).toBeGreaterThan(400);
    expect(padlockPoint(cage, 1).y).toBeLessThan(600);
  });

  it('finds the middle of the band, or the fallback with nobody on stage', () => {
    expect(
      bandCentre(
        [
          { x: 0, y: 0 },
          { x: 100, y: 50 },
        ],
        { x: 9, y: 9 },
      ),
    ).toEqual({ x: 50, y: 25 });
    expect(bandCentre([], { x: 9, y: 9 })).toEqual({ x: 9, y: 9 });
  });

  it('lets a press skip the climax only after a second, once', () => {
    expect(climaxSkippable(CLIMAX_SKIP_MS - 1, false)).toBe(false);
    expect(climaxSkippable(CLIMAX_SKIP_MS, false)).toBe(true);
    expect(climaxSkippable(CLIMAX_SKIP_MS * 3, true)).toBe(false);
  });

  it('reports padlocks under the place bucket and a number from 1 to 3', () => {
    expect(actBucket('garden', 1)).toBe('garden-1');
    expect(actBucket('disco', 3)).toBe('later-3');
  });
});

describe('the tour bus', () => {
  it('asks for a commercial break from the second ride of a session', () => {
    expect(busBreakDue(1)).toBe(false);
    expect(busBreakDue(BUS_BREAK_FROM_RIDE)).toBe(true);
    expect(busBreakDue(5)).toBe(true);
  });

  it('counts the places to free before the next chest, with none on the road before the fifth', () => {
    expect(busPlan(freed(1))).toEqual({ chest: false, toGo: 4 });
    expect(busPlan(freed(3))).toEqual({ chest: false, toGo: 2 });
    expect(busPlan(freed(4))).toEqual({ chest: false, toGo: 1 });
  });

  it('puts a chest on the road after every fifth place while its prize is waiting', () => {
    const at = busPlan(freed(5));
    expect(at.chest).toBe(true);
    // Once this ride's chest is open, the next is five places on.
    expect(at.toGo).toBe(5);
    expect(busPlan(collectPrizes(freed(5)).save).chest).toBe(false);
    expect(busPlan(freed(10)).chest).toBe(true);
  });

  it('collects every waiting prize once: coins banked, blasters owned, steps claimed', () => {
    const save = freed(5);
    const haul = collectPrizes(save);
    expect(haul.steps).toEqual([5]);
    expect(haul.coins).toBe(PRIZES[0]?.coins);
    expect(haul.save.vault).toBe(save.vault + (PRIZES[0]?.coins ?? 0));
    expect(haul.blasterIds).toEqual([PRIZES[0]?.blasterId]);
    expect(haul.save.prizesClaimed).toEqual([5]);
    const again = collectPrizes(haul.save);
    expect(again.steps).toEqual([]);
    expect(again.coins).toBe(0);
    expect(again.save).toBe(haul.save);
    // An older save ten places in claims both chests together.
    const both = collectPrizes(freed(10));
    expect(both.steps).toEqual([5, 10]);
    expect(both.coins).toBe((PRIZES[0]?.coins ?? 0) + (PRIZES[1]?.coins ?? 0));
  });

  it('does not count a blaster already owned as new', () => {
    const save = freed(5);
    const owned = { ...save, unlockedGuns: [...save.unlockedGuns, PRIZES[0]?.blasterId ?? ''] };
    expect(collectPrizes(owned).blasterIds).toEqual([]);
  });
});
