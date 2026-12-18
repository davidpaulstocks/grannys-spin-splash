import { beforeEach, describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  allRestored,
  finaleFanfareDue,
  firstUnrestored,
  isFirstShowEver,
  isPassed,
  isPlaceOpen,
  passesPlace,
  starsToPass,
  journeyStars,
  nextPlace,
  placeAfter,
  placeStars,
  recordShow,
  restoredCount,
} from '../../src/systems/Journey';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

const first = MAP_PLACES[0]?.id ?? '';
const second = MAP_PLACES[1]?.id ?? '';
const third = MAP_PLACES[2]?.id ?? '';

function fresh(): SaveData {
  return new SaveManager().load();
}

function withStars(stars: Record<string, number>): SaveData {
  return { ...fresh(), showStars: stars };
}

describe('the journey', () => {
  beforeEach(() => localStorage.clear());

  it('starts with the first place open and nothing restored', () => {
    const save = fresh();
    expect(save.showStars).toEqual({});
    expect(isPlaceOpen(save, first)).toBe(true);
    expect(isPlaceOpen(save, second)).toBe(false);
    expect(restoredCount(save)).toBe(0);
    expect(journeyStars(save)).toBe(0);
    expect(nextPlace(save)).toBe(first);
  });

  it('opens a place when the one before it has a star', () => {
    const save = withStars({ [first]: 1 });
    expect(isPlaceOpen(save, second)).toBe(true);
    expect(isPlaceOpen(save, third)).toBe(false);
    expect(isPlaceOpen(save, 'nowhere')).toBe(false);
    expect(nextPlace(save)).toBe(second);
  });

  it('points at the open place with the fewest stars when every open one has some', () => {
    const save = withStars({ [first]: 3, [second]: 1 });
    expect(nextPlace(save)).toBe(third);
    const all = withStars(Object.fromEntries(MAP_PLACES.map((p, i) => [p.id, i === 4 ? 1 : 3])));
    expect(nextPlace(all)).toBe(MAP_PLACES[4]?.id);
  });

  it('is done when every place has three stars', () => {
    const save = withStars(Object.fromEntries(MAP_PLACES.map((p) => [p.id, 3])));
    expect(nextPlace(save)).toBeNull();
    expect(restoredCount(save)).toBe(MAP_PLACES.length);
    expect(journeyStars(save)).toBe(MAP_PLACES.length * 3);
  });

  it('records a first restoring show and says what it opened', () => {
    const result = recordShow(fresh(), first, 2, 500);
    expect(result.restored).toBe(true);
    expect(result.newStars).toBe(2);
    expect(result.opened).toBe(second);
    expect(result.save.vault).toBe(500);
    expect(placeStars(result.save, first)).toBe(2);
  });

  it('keeps the best, restores only once and opens nothing the second time', () => {
    const once = recordShow(fresh(), first, 2, 100).save;
    const again = recordShow(once, first, 1, 50);
    expect(again.restored).toBe(false);
    expect(again.newStars).toBe(0);
    expect(again.opened).toBeNull();
    expect(placeStars(again.save, first)).toBe(2);
    expect(again.save.vault).toBe(150);
    const better = recordShow(again.save, first, 3, 0);
    expect(better.newStars).toBe(1);
    expect(better.restored).toBe(false);
  });

  it('a dried-out show restores nothing but still banks its coins', () => {
    const result = recordShow(fresh(), first, 0, 40);
    expect(result.restored).toBe(false);
    expect(result.opened).toBeNull();
    expect(result.save.vault).toBe(40);
    expect(placeStars(result.save, first)).toBe(0);
  });

  it('finds the first place with no stars, where the mist lies just past', () => {
    expect(firstUnrestored(fresh())).toBe(first);
    expect(firstUnrestored(withStars({ [first]: 1, [second]: 2 }))).toBe(third);
    // A place left unrestored holds the mist back even if a later one somehow has stars.
    expect(firstUnrestored(withStars({ [first]: 1, [third]: 3 }))).toBe(second);
    expect(firstUnrestored(new SaveManager('everything').load())).toBeNull();
  });

  it('remembers where Granny last played', () => {
    expect(recordShow(fresh(), second, 0, 0).save.selectedWorldId).toBe(second);
  });

  it('the last place opens nothing', () => {
    const last = MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '';
    expect(placeAfter(last)).toBeNull();
    expect(recordShow(fresh(), last, 1, 0).opened).toBeNull();
  });

  it('knows the first show ever', () => {
    expect(isFirstShowEver(fresh())).toBe(true);
    expect(isFirstShowEver(recordShow(fresh(), first, 1, 0).save)).toBe(false);
    const played = { ...fresh(), gigBest: { garden: [120] } };
    expect(isFirstShowEver(played)).toBe(false);
  });

  it('the everything-open test save holds three stars on every place', () => {
    const save = new SaveManager('everything').load();
    expect(restoredCount(save)).toBe(MAP_PLACES.length);
  });
});

describe('the Grand Finale opens', () => {
  beforeEach(() => localStorage.clear());

  const all = Object.fromEntries(MAP_PLACES.map((p) => [p.id, 3]));

  it('only when every place has been passed', () => {
    expect(allRestored(fresh())).toBe(false);
    const missingOne = { ...all, [MAP_PLACES[24]?.id ?? '']: 0 };
    expect(allRestored(withStars(missingOne))).toBe(false);
    expect(allRestored(withStars(all))).toBe(true);
  });

  it('asks for its fanfare once: not before, and not again after finaleSeen', () => {
    expect(finaleFanfareDue(fresh())).toBe(false);
    const done = withStars(all);
    expect(done.finaleSeen).toBe(false);
    expect(finaleFanfareDue(done)).toBe(true);
    expect(finaleFanfareDue({ ...done, finaleSeen: true })).toBe(false);
  });

  it('defaults an older save, which has no flag, to not seen', () => {
    localStorage.setItem(
      'grannySpinSplash.save.v1',
      JSON.stringify({ version: 1, vault: 7, showStars: all }),
    );
    const loaded = new SaveManager().load();
    expect(loaded.vault).toBe(7);
    expect(loaded.finaleSeen).toBe(false);
  });
});

describe('passing a place', () => {
  beforeEach(() => localStorage.clear());

  it('takes one star in the first two places, two in the next three and three after', () => {
    expect(starsToPass(0)).toBe(1);
    expect(starsToPass(1)).toBe(1);
    expect(starsToPass(2)).toBe(2);
    expect(starsToPass(4)).toBe(2);
    expect(starsToPass(5)).toBe(3);
    expect(starsToPass(24)).toBe(3);
    expect(passesPlace(1, 1)).toBe(true);
    expect(passesPlace(1, 0)).toBe(false);
    expect(passesPlace(2, 1)).toBe(false);
    expect(passesPlace(2, 2)).toBe(true);
    expect(passesPlace(5, 2)).toBe(false);
    expect(passesPlace(5, 3)).toBe(true);
  });

  it('keeps the next place shut after one star at the third place, and opens it on two', () => {
    const base = withStars({ [first]: 1, [second]: 1 });
    const two = recordShow(base, third, 1, 100);
    expect(two.passed).toBe(false);
    expect(two.opened).toBeNull();
    expect(isPassed(two.save, third)).toBe(false);
    expect(isPlaceOpen(two.save, MAP_PLACES[3]?.id ?? '')).toBe(false);
    expect(nextPlace(two.save)).toBe(third);
    expect(placeStars(two.save, third)).toBe(1);
    const three = recordShow(two.save, third, 2, 100);
    expect(three.passed).toBe(true);
    expect(three.opened).toBe(MAP_PLACES[3]?.id);
    expect(isPlaceOpen(three.save, MAP_PLACES[3]?.id ?? '')).toBe(true);
    expect(nextPlace(three.save)).toBe(MAP_PLACES[3]?.id);
  });

  it('passes the first two places with a single star', () => {
    const r = recordShow(fresh(), first, 1, 10);
    expect(r.passed).toBe(true);
    expect(r.opened).toBe(second);
  });

  it('does not take away a place an older save had opened with one star', () => {
    localStorage.clear();
    const old = {
      ...fresh(),
      showStars: { [first]: 1, [second]: 1, [third]: 1 },
    } as Partial<SaveData>;
    delete old.openedPlaces;
    localStorage.setItem('grannySpinSplash.save.v1', JSON.stringify(old));
    const loaded = new SaveManager().load();
    expect(isPlaceOpen(loaded, MAP_PLACES[3]?.id ?? '')).toBe(true);
    expect(isPassed(loaded, third)).toBe(true);
  });
});
