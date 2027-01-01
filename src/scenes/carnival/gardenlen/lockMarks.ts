/** The padlock marks the stage reads now: the quick Garden's while it is on the stage, else the plain game's (`arc.data.ts`). */

import { LOCK_THRESHOLDS, MERCY_FROM_MS, MERCY_PER_S } from '../arc.data';
import { BARFULL } from '../barfull/barfull.data';
import { QUICK_MARKS, type LockMarks } from './gardenLen.data';
import { EXPRESS_MARKS } from './express.data';
import { expressNow } from './express';
import { quickPace } from './gardenLen';
import { fastWorld } from '../fastworlds/fastWorlds';
import { FAST_MARKS } from '../fastworlds/fastWorlds.data';

export const PLAIN_MARKS: LockMarks = {
  thresholds: LOCK_THRESHOLDS,
  mercyFromMs: MERCY_FROM_MS,
  mercyPerS: MERCY_PER_S,
  gateByWaves: true,
  earliestMs: [],
  holdMs: BARFULL.holdMs,
};

let current: LockMarks = PLAIN_MARKS;

/** The marks the padlock and bar rules use. */
export function lockMarks(): LockMarks {
  return current;
}

/** The marks `placeId` plays by (pure; the quick Garden's only where its rules are on). */
export function marksFor(placeId: string): LockMarks {
  if (expressNow(placeId)) return EXPRESS_MARKS;
  if (fastWorld(placeId)) return FAST_MARKS;
  return quickPace(placeId) ? QUICK_MARKS : PLAIN_MARKS;
}

/** A scene opens on `placeId`: its marks stand until the next scene says otherwise. */
export function useMarksFor(placeId: string): void {
  current = marksFor(placeId);
}
