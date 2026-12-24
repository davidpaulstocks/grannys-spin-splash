/**
 * The Carnival's per-world funnel, in the actions Poki's Game Events table counts (start, complete,
 * fail): `place/<bucket>/start|complete|fail` for the first three worlds and "later" (twelve
 * names; a boss that got away is the `fail`, so it is the "almost"), the Garden's `wave-<1..3>/start|complete`
 * and `boss-1/start|complete|fail`, the Kitchen's `wave-<1..3>/start` and `boss-1/start|complete` and the
 * Workshop's `boss-1/start|complete`, so the table shows where a new player stops in the first minutes.
 * Names are counted and kept inside `MAX_EVENT_NAMES` with the rest
 * (tests/unit/experimentsFactorial.test.ts).
 */

import * as poki from '../poki';

/** The world whose waves and boss are named in full. */
const FIRST_PLACE = 'garden';
/** Worlds reported by name; every other world is "later". */
const NAMED_PLACES = ['garden', 'kitchen', 'workshop'];
/** Waves named one by one (`<place>/wave-<n>/start`): the Garden has three, so the later ones have no name. */
const WAVES_NAMED = 3;
/** Worlds whose waves are named, and the first world also reports each wave's clear. */
const WAVE_PLACES = ['garden', 'kitchen'];
/** Only the first boss of a world is named. */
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

let _lastWave = 0;
let _bossN = 0;
let _bossAt = 0;

/** A wave began (1-based): `garden|kitchen/wave-<1..3>/start`; the one before it is reported as cleared in the Garden. */
export function firstPlaceWave(n: number): void {
  const wave = Math.floor(n);
  if (!WAVE_PLACES.includes(_current) || wave < 1 || wave > WAVES_NAMED) return;
  _lastWave = wave;
  poki.measure(_current, `wave-${wave}`, 'start');
  if (_current === FIRST_PLACE && wave > 1)
    poki.measure(FIRST_PLACE, `wave-${wave - 1}`, 'complete');
}

/** A boss came out (1-based): `garden|kitchen|workshop/boss-1/start`; the last named wave of the Garden is cleared. */
export function firstPlaceBoss(n: number): void {
  if (_current === FIRST_PLACE && _lastWave >= 1 && _lastWave <= WAVES_NAMED)
    poki.measure(FIRST_PLACE, `wave-${_lastWave}`, 'complete');
  _lastWave = 0;
  _bossN = n;
  _bossAt = Date.now();
  if (NAMED_PLACES.includes(_current) && n <= FIRST_BOSS_NAMED)
    poki.measure(_current, `boss-${n}`, 'start');
}

/** The boss fight ended: its `complete` when beaten, and a console line with its length (read from the data file). */
export function bossFightEnded(placeId: string, won: boolean): void {
  if (_bossN === 0) return;
  const ms = Date.now() - _bossAt;
  console.info(`[pft] boss ${_bossN} in ${placeId} ${won ? 'won' : 'lost'} after ${ms} ms`);
  if (won && NAMED_PLACES.includes(placeId) && _bossN <= FIRST_BOSS_NAMED)
    poki.measure(placeId, `boss-${_bossN}`, 'complete');
  _bossN = 0;
}

/** Granny was knocked out in the first world's first boss fight: `garden/boss-1/fail`. */
export function bossKnockOut(): void {
  if (_current === FIRST_PLACE && _bossN === 1) poki.measure(FIRST_PLACE, 'boss-1', 'fail');
}

/** Forgets the session's marks (tests). */
export function resetPlaceFunnel(): void {
  _started.clear();
  _current = '';
  _lastWave = 0;
  _bossN = 0;
}
