/**
 * The Carnival's per-world funnel, in the actions Poki's Game Events table counts (start, complete,
 * fail): `place/<bucket>/start|complete|fail` for the first three worlds and "later" (twelve
 * names; a boss that got away is the `fail`, so it is the "almost"), and for the first world only
 * `garden/wave-<1..5>/start` and `garden/boss-1/start` (six names), so the table shows where a new
 * player stops in the first minutes. Eighteen names, kept inside `MAX_EVENT_NAMES` with the rest
 * (tests/unit/experimentsFactorial.test.ts).
 */

import * as poki from '../poki';

/** The world the first-world marks are reported for. */
const FIRST_PLACE = 'garden';
/** Worlds reported by name; every other world is "later". */
const NAMED_PLACES = ['garden', 'kitchen', 'workshop'];
/** The first world's waves are named one by one up to this many (the last name is "this many or more"). */
const FIRST_WAVES_NAMED = 5;
/** Only the first boss of the first world is named. */
const FIRST_BOSS_NAMED = 1;

/** The bucket a world is reported under: its own name for the first three, else "later". */
export function placeBucket(placeId: string): string {
  return NAMED_PLACES.includes(placeId) ? placeId : 'later';
}

const _started = new Set<string>();
let _current = '';

/** A world is on screen and ready to play: once a session for each world (a turned phone rebuilds it, not a new start). */
export function placeStarted(placeId: string): void {
  _current = placeId;
  if (_started.has(placeId)) return;
  _started.add(placeId);
  poki.measure('place', placeBucket(placeId), 'start');
}

/** The boss was beaten and the creature freed. */
export function placeCompleted(placeId: string): void {
  poki.measure('place', placeBucket(placeId), 'complete');
}

/** The boss got away (a loss that sends the player round again): the world's `fail`, the "almost". */
export function placeLost(placeId: string): void {
  poki.measure('place', placeBucket(placeId), 'fail');
}

/** A wave began in the first world (1-based). */
export function firstPlaceWave(n: number): void {
  if (_current !== FIRST_PLACE) return;
  poki.measure(
    FIRST_PLACE,
    `wave-${Math.min(FIRST_WAVES_NAMED, Math.max(1, Math.floor(n)))}`,
    'start',
  );
}

/** A boss came out in the first world (1-based). */
export function firstPlaceBoss(n: number): void {
  if (_current === FIRST_PLACE && n <= FIRST_BOSS_NAMED)
    poki.measure(FIRST_PLACE, `boss-${n}`, 'start');
}

/** Forgets the session's marks (tests). */
export function resetPlaceFunnel(): void {
  _started.clear();
  _current = '';
}
