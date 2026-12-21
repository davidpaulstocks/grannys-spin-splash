/**
 * Turning the phone mid-place (model: concert/resume/concertResume.ts): the scene restarts to lay
 * itself out again. Musicians back, padlocks and the colour layer's strokes are saved as they
 * change, so what is carried here is only that this visit is a continuation: no second "place
 * start" event and play carries straight on if it was on. Loose strokes since the last save may
 * be lost on a turn and nothing else.
 */

import type { TurnSnapshot } from './restoreSessionRules';

let pending: TurnSnapshot | null = null;
let current: TurnSnapshot | null = null;

/** Called at shutdown with the snapshot of a turn (or null): kept for the next visit. */
export function carryAcrossTurn(snapshot: TurnSnapshot | null): void {
  pending = snapshot;
}

/** Called when a visit begins: the carried snapshot belonging to `placeId` becomes this visit's (and is spent). */
export function beginRestoreVisit(placeId: string): void {
  current = pending !== null && pending.placeId === placeId ? pending : null;
  pending = null;
}

/** True when this visit continues one a turn of the phone interrupted. */
export function resumedVisit(): boolean {
  return current !== null;
}

/** True when the interrupted visit had already begun play (so it begins again at once). */
export function resumedStarted(): boolean {
  return current?.started === true;
}

/** Dev and tests: forgets everything carried. */
export function clearRestoreResume(): void {
  pending = null;
  current = null;
}
