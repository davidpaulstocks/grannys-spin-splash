import { beforeEach, describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  buyBarShown,
  counterGlowDue,
  crateOpenable,
  nextMilestone,
  nextPlaceId,
  openingSeatsFor,
  openingState,
  padlockDue,
  padlockMilestones,
  scheduleInputs,
  seatsFor,
} from '../../src/scenes/concert/concertRules';
import {
  addSeat,
  breakPadlock,
  currentPlaceId,
  freedCount,
  isComplete,
  levelUpHelpers,
  placeState,
} from '../../src/scenes/concert/concertState';
import { HELPER_LEVEL_MAX } from '../../src/scenes/concert/concert.data';
import { SaveManager } from '../../src/systems/SaveManager';
import { migrateConcert } from '../../src/systems/economyMigration';
import type { SaveData } from '../../src/types/save';

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

describe('seats and padlocks', () => {
  it('seats the first four places 5, 5, 6, 7 (small opening bands: owner, 2026-12-19, "advance through a few worlds in the first minutes")', () => {
    expect(['garden', 'kitchen', 'workshop', 'toyshop'].map(seatsFor)).toEqual([5, 5, 6, 7]);
  });
  it('grows the band place by place and never shrinks it', () => {
    for (const p of MAP_PLACES) expect(seatsFor(p.id)).toBeGreaterThanOrEqual(1);
    const seats = MAP_PLACES.map((p) => seatsFor(p.id));
    seats.forEach((n, i) => {
      if (i > 0) expect(n).toBeGreaterThanOrEqual(seats[i - 1] ?? 0);
    });
    expect(seats[4]).toBe(8);
  });
  it('puts the padlocks at ceil 0.5n, ceil 0.75n, n', () => {
    expect(padlockMilestones(8)).toEqual([4, 6, 8]);
    expect(padlockMilestones(9)).toEqual([5, 7, 9]);
    expect(padlockMilestones(11)).toEqual([6, 9, 11]);
  });
  it('names the next milestone and ends after three', () => {
    expect(nextMilestone(8, 0)).toBe(4);
    expect(nextMilestone(8, 2)).toBe(8);
    expect(nextMilestone(8, 3)).toBeNull();
  });
  it('breaks a padlock only when the band is seated to the mark and all playing', () => {
    expect(padlockDue(8, 4, 4, 0)).toBe(true);
    expect(padlockDue(8, 3, 3, 0)).toBe(false);
    expect(padlockDue(8, 5, 4, 0)).toBe(false);
    expect(padlockDue(8, 8, 8, 3)).toBe(false);
  });
});

describe('the buy bar', () => {
  const base = { coins: 0, nextBlasterPrice: 1000, padlocks: 0, freed: 0, blasterSeen: false };
  it('shows only MUSICIAN at first', () => {
    expect(buyBarShown(base)).toEqual({ musician: true, blaster: false });
  });
  it('shows the crate at 85% of its price, keeps it at 60% once seen, ignores padlocks', () => {
    expect(buyBarShown({ ...base, coins: 850 }).blaster).toBe(true);
    expect(buyBarShown({ ...base, coins: 849 }).blaster).toBe(false);
    expect(buyBarShown({ ...base, padlocks: 1 }).blaster).toBe(false);
    expect(buyBarShown({ ...base, coins: 600, blasterSeen: true }).blaster).toBe(true);
    expect(buyBarShown({ ...base, coins: 599, blasterSeen: true }).blaster).toBe(false);
  });
  it('never shows BLASTER when every blaster is owned', () => {
    expect(buyBarShown({ ...base, nextBlasterPrice: null, padlocks: 2 }).blaster).toBe(false);
  });
});

describe('the blaster crate shows only when it can be opened', () => {
  const g = { coins: 1000, price: 1000, paused: false, blockedByPlaceEnd: false };
  it('opens at the price and not a coin before', () => {
    expect(crateOpenable(g)).toBe(true);
    expect(crateOpenable({ ...g, coins: 999 })).toBe(false);
  });
  it('is never openable in the pause, at a place end, under a lock or with nothing left to buy', () => {
    expect(crateOpenable({ ...g, paused: true })).toBe(false);
    expect(crateOpenable({ ...g, blockedByPlaceEnd: true })).toBe(false);
    expect(crateOpenable({ ...g, locked: true })).toBe(false);
    expect(crateOpenable({ ...g, price: null })).toBe(false);
  });
  it('glows the counter once, at 80% of the price, and never persists or glows under a blocker', () => {
    expect(counterGlowDue({ ...g, coins: 700 }, null)).toBe(false);
    expect(counterGlowDue({ ...g, coins: 800 }, null)).toBe(true);
    expect(counterGlowDue({ ...g, coins: 900 }, 1000)).toBe(false);
    expect(counterGlowDue({ ...g, coins: 900 }, 500)).toBe(true);
    expect(counterGlowDue({ ...g, coins: 900, paused: true }, null)).toBe(false);
    expect(counterGlowDue({ ...g, coins: 900, blockedByPlaceEnd: true }, null)).toBe(false);
    expect(counterGlowDue({ ...g, coins: 900, price: null }, null)).toBe(false);
  });
});

describe('opening, next place and schedule inputs', () => {
  it('opens a fresh place with one musician and no padlocks', () => {
    expect(openingState('garden', undefined)).toEqual({ seats: 1, padlocks: 0 });
  });
  it('resumes saved seats, clamped to the place', () => {
    expect(openingState('garden', { seats: 3, padlocks: 1 })).toEqual({ seats: 3, padlocks: 1 });
    expect(openingState('garden', { seats: 99, padlocks: 1 }).seats).toBe(5);
  });
  it('opens a complete place with every seat', () => {
    expect(openingState('garden', { seats: 2, padlocks: 3 })).toEqual({ seats: 5, padlocks: 3 });
  });
  it('follows MAP_PLACES for the next place', () => {
    expect(nextPlaceId('garden')).toBe('kitchen');
    expect(nextPlaceId(MAP_PLACES[MAP_PLACES.length - 1].id)).toBeNull();
    expect(nextPlaceId('nowhere')).toBeNull();
  });
  it('reports the place index and whether the last padlock is next', () => {
    expect(scheduleInputs('kitchen', 6, 2)).toEqual({
      placeIndex: 1,
      seated: 6,
      lastPadlockDue: true,
    });
    expect(scheduleInputs('kitchen', 6, 1).lastPadlockDue).toBe(false);
  });
});

describe('concert state in the save', () => {
  let save: SaveData;
  beforeEach(() => {
    save = fresh();
  });
  it('a fresh save has empty concert fields', () => {
    expect(save.concert).toEqual({});
    expect(save.concertHelperLevel).toBe(0);
    expect(currentPlaceId(save)).toBe('garden');
  });
  it('an old save with no concert fields reads through the default-merge', () => {
    const { concert: _c, concertHelperLevel: _h, prizesClaimed: _p, ...rest } = save;
    void _c;
    void _h;
    void _p;
    localStorage.setItem('grannySpinSplash.save.v1', JSON.stringify(rest));
    const loaded = new SaveManager().load();
    expect(loaded.concert).toEqual({});
    expect(loaded.concertHelperLevel).toBe(0);
    expect(loaded.prizesClaimed).toEqual([]);
  });
  it('migrates an older save read from storage once, and never a fresh one', () => {
    const { concertMigrated: _m, concert: _c, ...older } = { ...fresh(), showStars: { garden: 3 } };
    void _m;
    void _c;
    localStorage.setItem('grannySpinSplash.save.v1', JSON.stringify({ ...older, vault: 5 }));
    const loaded = new SaveManager().load();
    expect(isComplete(loaded, 'garden')).toBe(true);
    expect(loaded.vault).toBe(5);
    expect(loaded.concertMigrated).toBe(true);
    localStorage.clear();
    expect(new SaveManager().load().concertMigrated).toBe(true);
  });
  it('adds seats up to the place total and breaks three padlocks', () => {
    for (let i = 0; i < 20; i += 1) save = addSeat(save, 'garden');
    expect(placeState(save, 'garden').seats).toBe(5);
    save = breakPadlock(breakPadlock(save, 'garden'), 'garden');
    expect(isComplete(save, 'garden')).toBe(false);
    save = breakPadlock(save, 'garden');
    expect(isComplete(save, 'garden')).toBe(true);
    expect(freedCount(save)).toBe(1);
    expect(currentPlaceId(save)).toBe('kitchen');
  });
  it('steps the helper level up once for each place freed, and not for a lock before the last', () => {
    save = breakPadlock(breakPadlock(save, 'garden'), 'garden');
    expect(save.concertHelperLevel).toBe(0);
    save = breakPadlock(save, 'garden');
    expect(save.concertHelperLevel).toBe(1);
    save = breakPadlock(save, 'garden');
    expect(save.concertHelperLevel).toBe(1);
    for (let i = 0; i < 3; i += 1) save = breakPadlock(save, 'kitchen');
    expect(save.concertHelperLevel).toBe(2);
  });
  it('caps helper levels', () => {
    for (let i = 0; i < HELPER_LEVEL_MAX + 3; i += 1) save = levelUpHelpers(save);
    expect(save.concertHelperLevel).toBe(HELPER_LEVEL_MAX);
  });
});

describe('the concert migration', () => {
  it('counts restored places as complete and caps the bank once', () => {
    const save: SaveData = {
      ...fresh(),
      concertMigrated: false,
      vault: 1_000_000,
      showStars: { garden: 3, kitchen: 1 },
    };
    const out = migrateConcert(save, 1000);
    expect(isComplete(out, 'garden')).toBe(true);
    expect(isComplete(out, 'kitchen')).toBe(true);
    expect(isComplete(out, 'workshop')).toBe(false);
    expect(out.vault).toBe(1500);
    expect(out.concertMigrated).toBe(true);
    expect(migrateConcert({ ...out, vault: 999_999 }, 1000).vault).toBe(999_999);
  });
  it('never raises a small bank and leaves the bank when no price is known', () => {
    expect(migrateConcert({ ...fresh(), concertMigrated: false, vault: 10 }, 1000).vault).toBe(10);
    expect(migrateConcert({ ...fresh(), concertMigrated: false, vault: 5000 }, null).vault).toBe(
      5000,
    );
  });
});

describe('warm openings for places 2 to 5', () => {
  it('opens the Garden with one, places 2 to 5 with three, later places with one', () => {
    expect(openingSeatsFor('garden')).toBe(1);
    const ids = MAP_PLACES.map((p) => p.id);
    for (const i of [1, 2, 3, 4]) expect(openingSeatsFor(ids[i] ?? '')).toBe(3);
    expect(openingSeatsFor(ids[5] ?? '')).toBe(1);
  });
  it('never opens above the place seats and keeps a saved band', () => {
    const id = MAP_PLACES[1]?.id ?? '';
    expect(openingState(id, undefined)).toEqual({ seats: 3, padlocks: 0 });
    expect(openingState(id, { seats: 4, padlocks: 0 }).seats).toBe(4);
  });
});
