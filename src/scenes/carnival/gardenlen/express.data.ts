/**
 * THE 40-SECOND GARDEN (docs/LAST_CHANCE_PLAN_2027-01-01.md, change 1): a player who has never freed anyone gets one
 * crowd, a villain who lands at 14 to 25 s, three hits and the Big Win, so the whole loop is seen inside a minute.
 * Every number of it is here. A Garden played again is the quick one (`gardenLen.data.ts`).
 */

import type { PlacePace } from '../waves/placePace.data';
import type { LockMarks } from './gardenLen.data';

/** The kill switch: false (or `?express=0` in a test build) is the Garden of `gardenLen.data.ts`, its duel and its lesson. */
export const EXPRESS_ON = true;
export const EXPRESS_PARAM = 'express';

/** One crowd: wave 2 is only there so that the lawn is never empty while the bar still fills (the full bar ends it). */
export const EXPRESS_PACE: PlacePace = {
  slots: [1, 2],
  lockAfter: [1, 2],
  quotaScale: 0.7,
  shadowLooms: true,
  timeoutMs: 26000,
};

/** The bar is full at 34 progress, never before 14.5 s; it fills by itself from 9 s, so a player who does nothing meets him at about 25 s too. */
export const EXPRESS_MARKS: LockMarks = {
  thresholds: [10, 22, 34],
  mercyFromMs: 9000,
  mercyPerS: 2.8,
  gateByWaves: false,
  earliestMs: [3000, 6000, 14500],
  holdMs: 700,
};

/** The villain: this many landed throws and he falls. He throws nothing, has no guard and asks no duel, so he cannot win. */
export const EXPRESS_BOSS = {
  hits: 3,
  /** Hits closer together than this are one throw (a fan of bombs, a splash and its chain), ms. */
  onceMs: 900,
} as const;

/** The crowd is there from the start: the wave does not stand back for the first lesson (`first30Rules`), and this many first throws chain wide. */
export const EXPRESS_OPEN = { megaThrows: 1 } as const;
