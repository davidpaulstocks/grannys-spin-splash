import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  RESTORE_MENUS_AFTER_PLACES,
  restoreMenusOpen,
} from '../../src/scenes/restore/restoreRouting';
import {
  clearRestoreResume,
  beginRestoreVisit,
  carryAcrossTurn,
  resumedStarted,
  resumedVisit,
} from '../../src/scenes/restore/restoreResume';
import { takeRide, type RideAds } from '../../src/scenes/restore/restoreRide';
import {
  stillMarksDue,
  stillnessMs,
  turnSnapshotOf,
} from '../../src/scenes/restore/restoreSessionRules';
import {
  currentRestorePlace,
  donePlaceCount,
  isPlaceDone,
  newRestoreRun,
  placeRecord,
  withPlaceRecord,
} from '../../src/scenes/restore/restoreState';
import {
  backBucket,
  firstBackBucket,
  firstColourBucket,
  giftBucket,
  stageBucket,
} from '../../src/systems/funnelRestore';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

const fresh = (): SaveData => new SaveManager().load();
const starter = GUN_DEFS[0];
if (!starter) throw new Error('no blasters');
const first = MAP_PLACES[0]?.id ?? 'garden';
const second = MAP_PLACES[1]?.id ?? 'kitchen';

describe('the restore record in the save', () => {
  it('a fresh save has an empty record and reads as nothing done', () => {
    const save = fresh();
    expect(save.restore).toEqual({});
    expect(placeRecord(save, first)).toEqual({ back: 0, padlocks: 0, done: false });
    expect(isPlaceDone(save, first)).toBe(false);
  });

  it('an older save with no restore field reads as empty', () => {
    const old = { ...fresh() } as Partial<SaveData>;
    delete old.restore;
    expect(placeRecord(old as SaveData, first).back).toBe(0);
    expect(isPlaceDone(old as SaveData, first)).toBe(false);
  });

  it('progress only grows and a done place stays done', () => {
    let save = withPlaceRecord(fresh(), first, { back: 5, padlocks: 2, wash: 'abc' });
    save = withPlaceRecord(save, first, { back: 3, padlocks: 1 });
    expect(placeRecord(save, first)).toEqual({ back: 5, padlocks: 2, done: false, wash: 'abc' });
    save = withPlaceRecord(save, first, { done: true });
    save = withPlaceRecord(save, first, { done: false });
    expect(placeRecord(save, first).done).toBe(true);
  });

  it('padlocks never pass three and blasters and the bank are untouched', () => {
    const base = fresh();
    const save = withPlaceRecord(base, first, { padlocks: 9 });
    expect(placeRecord(save, first).padlocks).toBe(3);
    expect(save.vault).toBe(base.vault);
    expect(save.unlockedGuns).toBe(base.unlockedGuns);
    expect(save.concert).toBe(base.concert);
    expect(save.showStars).toBe(base.showStars);
  });
});

describe('the done rule', () => {
  it('counts its own flag, a Concert place with all padlocks, or a Show star', () => {
    const base = fresh();
    expect(isPlaceDone(withPlaceRecord(base, first, { done: true }), first)).toBe(true);
    expect(isPlaceDone({ ...base, concert: { [first]: { seats: 8, padlocks: 3 } } }, first)).toBe(
      true,
    );
    expect(isPlaceDone({ ...base, showStars: { [first]: 1 } }, first)).toBe(true);
    expect(isPlaceDone({ ...base, concert: { [first]: { seats: 8, padlocks: 2 } } }, first)).toBe(
      false,
    );
  });

  it('a launch opens the first place not done', () => {
    const base = fresh();
    expect(currentRestorePlace(base)).toBe(first);
    const one = withPlaceRecord(base, first, { done: true });
    expect(currentRestorePlace(one)).toBe(second);
    expect(donePlaceCount(one)).toBe(1);
  });

  it('the pause screen offers menus only after three places', () => {
    let save = fresh();
    expect(restoreMenusOpen(save)).toBe(false);
    for (const p of MAP_PLACES.slice(0, RESTORE_MENUS_AFTER_PLACES)) {
      save = withPlaceRecord(save, p.id, { done: true });
    }
    expect(restoreMenusOpen(save)).toBe(true);
  });
});

describe('a run started from a record', () => {
  it('starts at the saved verse, cage and leader', () => {
    const save = withPlaceRecord(fresh(), first, { back: 4, padlocks: 2 });
    const run = newRestoreRun({
      placeId: first,
      firstEver: false,
      blaster: starter,
      record: placeRecord(save, first),
    });
    expect(run.padlocks).toBe(2);
    expect(run.stage).toBe(2);
    expect(run.leader).toBe('caged');
    const open = newRestoreRun({
      placeId: first,
      firstEver: false,
      blaster: starter,
      record: { back: 8, padlocks: 3, done: false },
    });
    expect(open.leader).toBe('open');
    const done = newRestoreRun({
      placeId: first,
      firstEver: false,
      blaster: starter,
      record: { back: 8, padlocks: 3, done: true },
    });
    expect(done.leader).toBe('back');
  });

  it('with no record it is the untouched place', () => {
    const run = newRestoreRun({ placeId: first, firstEver: true, blaster: starter });
    expect([run.stage, run.padlocks, run.leader]).toEqual([0, 0, 'caged']);
  });
});

describe('every funnel bucket name', () => {
  it('first colour and first back', () => {
    expect([0, 1.9, 2, 4.9, 5, 9.9, 10, 60].map(firstColourBucket)).toEqual([
      'lt2',
      'lt2',
      'lt5',
      'lt5',
      'lt10',
      'lt10',
      'gt10',
      'gt10',
    ]);
    expect([0, 9.9, 10, 19.9, 20, 39.9, 40, 90].map(firstBackBucket)).toEqual([
      'lt10',
      'lt10',
      'lt20',
      'lt20',
      'lt40',
      'lt40',
      'gt40',
      'gt40',
    ]);
  });

  it('musicians back: the Garden one by one to eight, then later', () => {
    expect([1, 2, 8, 9].map((n) => backBucket('garden', n))).toEqual([
      'garden-1',
      'garden-2',
      'garden-8',
      'later',
    ]);
    expect(backBucket('kitchen', 1)).toBe('later');
    expect(backBucket('garden', 0)).toBe('later');
  });

  it('verses, gifts', () => {
    expect([1, 2, 3, 4, 0].map((n) => stageBucket('garden', n))).toEqual([
      'garden-1',
      'garden-2',
      'garden-3',
      'garden-3',
      'garden-1',
    ]);
    expect(stageBucket('kitchen', 2)).toBe('kitchen-2');
    expect(stageBucket('disco', 3)).toBe('later-3');
    expect(stageBucket('finale', 1)).toBe('finale-1');
    expect([1, 2, 3, 4, 5].map(giftBucket)).toEqual(['1', '2', '3', '4', 'later']);
  });
});

describe('stillness marks', () => {
  it('reports 15 and 30 once each and forgets when the player moves again', () => {
    const seen = new Set<15 | 30>();
    expect(stillMarksDue(5000, seen)).toEqual([]);
    expect(stillMarksDue(15000, seen)).toEqual([15]);
    expect(stillMarksDue(20000, seen)).toEqual([]);
    expect(stillMarksDue(31000, seen)).toEqual([30]);
    expect(stillMarksDue(100, seen)).toEqual([]);
    expect(stillMarksDue(16000, seen)).toEqual([15]);
  });

  it('stillness counts from the latest soak or input, and not before play', () => {
    const run = newRestoreRun({ placeId: first, firstEver: false, blaster: starter });
    expect(stillnessMs(run, 9000)).toBe(0);
    run.started = true;
    run.lastSoakAt = 2000;
    run.lastInputAt = 5000;
    expect(stillnessMs(run, 9000)).toBe(4000);
  });
});

describe('a turn of the phone', () => {
  beforeEach(() => clearRestoreResume());

  it('carries a continuation only for a turn, and only to the same place', () => {
    const run = newRestoreRun({ placeId: first, firstEver: false, blaster: starter });
    run.started = true;
    run.live = true;
    expect(turnSnapshotOf(run, false)).toBeNull();
    carryAcrossTurn(turnSnapshotOf(run, true));
    beginRestoreVisit(second);
    expect(resumedVisit()).toBe(false);
    carryAcrossTurn(turnSnapshotOf(run, true));
    beginRestoreVisit(first);
    expect(resumedVisit()).toBe(true);
    expect(resumedStarted()).toBe(true);
    beginRestoreVisit(first);
    expect(resumedVisit()).toBe(false);
  });

  it('carries nothing when the bus is leaving', () => {
    const run = newRestoreRun({ placeId: first, firstEver: false, blaster: starter });
    run.leaving = true;
    expect(turnSnapshotOf(run, true)).toBeNull();
  });
});

describe('the bus ride and its commercial break', () => {
  const fakeAds = (initialRuns: number) => {
    let runs = initialRuns;
    const played = vi.fn(async () => undefined);
    const ads: RideAds = {
      shouldShowCommercialBreak: () => runs >= 1,
      playCommercialBreak: played,
      recordRunCompleted: () => {
        runs += 1;
      },
    };
    return { ads, played };
  };

  it('the first ride has no break and the second does', async () => {
    const { ads, played } = fakeAds(0);
    await takeRide(ads, {});
    expect(played).toHaveBeenCalledTimes(0);
    await takeRide(ads, {});
    expect(played).toHaveBeenCalledTimes(1);
    await takeRide(ads, {});
    expect(played).toHaveBeenCalledTimes(2);
  });

  it('a failed ad never holds the ride', async () => {
    const { ads } = fakeAds(1);
    ads.playCommercialBreak = async () => {
      throw new Error('blocked');
    };
    await expect(takeRide(ads, {})).resolves.toBeUndefined();
  });
});
