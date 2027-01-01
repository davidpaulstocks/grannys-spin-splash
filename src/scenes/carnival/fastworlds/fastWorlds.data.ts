/**
 * ONE-MINUTE WORLDS AND AN INSTANT ARRIVAL (docs/LAST_CHANCE_PLAN_2027-01-01.md, change 2): the second to fifth
 * worlds a player meets are two crowds and the villain (about 50 s for a slow player), and from the second world
 * on nobody stands between the landing and the first throw: the creatures are there on the first frame, the cage
 * already hangs in its corner, and the villain simply looms before his fight. Every number of it is here.
 */

import type { LockMarks } from '../gardenlen/gardenLen.data';
import type { PlacePace } from '../waves/placePace.data';

/** The kill switch: false (or `?fastworlds=0` in a test build) is the worlds and the warnings as they were. */
export const FASTWORLDS_ON = true;
export const FASTWORLDS_PARAM = 'fastworlds';

/** The stages (worlds freed before this one) that play the short round: worlds two to five. */
export const FAST_STAGES = { from: 1, to: 4 } as const;

/** Two crowds: the world's star opens the first, and the villain's shadow looms over the second. */
export const FAST_PACE: PlacePace = {
  slots: [1, 2],
  lockAfter: [1, 2],
  quotaScale: 0.7,
  pieceIn: 1,
  momentIn: 2,
  shadowLooms: true,
  timeoutMs: 14000,
};

/** What the two crowds throw in all in worlds two and three (the swarm's worlds; no more are on the stage at once than before, the wall is only refilled for longer): with the swarm's own 15 and 20 one lucky chain ended a crowd in 1.3 s. */
export const FAST_CROWDS = { portrait: [26, 28], landscape: [34, 36] } as const;

/** The bar: full at 34 progress and never before 13 s; from 12 s it fills by itself, so the villain is in by about 24 s whatever the player does. */
export const FAST_MARKS: LockMarks = {
  thresholds: [8, 20, 34],
  mercyFromMs: 12000,
  mercyPerS: 3,
  gateByWaves: false,
  earliestMs: [3000, 7000, 13000],
  holdMs: 700,
};
