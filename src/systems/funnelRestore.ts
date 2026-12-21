/**
 * The Colour-In Tour's funnel events (reported to Poki through `measure`; short fixed names, since
 * Poki never forgets a name). Buckets are pure functions so every name is unit-tested. Places use
 * the funnel's own `placeBucket` (garden, kitchen, workshop, toyshop, later, finale).
 *
 * Names: place/<bucket>/start, back/<garden-1..8|later>/complete, stage/<bucket>-<1..3>/complete,
 * gift/<1..4|later>/open, busstop/<bucket>/arrive, twist/<dry|boss|creature>/start|complete,
 * first/colour/<lt2|lt5|lt10|gt10>, first/back/<lt10|lt20|lt40|gt40>, still/<15|30>/start. The
 * leader, bus, place-complete and minute events reuse `leaderRescued`, `busCompleted`,
 * `placeCompleted` and `minuteReached` (funnel.ts, funnelConcert.ts).
 */

import * as poki from '../poki';
import { measureTagged } from './experiments';
import { placeBucket } from './funnel';

/** The Garden's musicians are counted back one by one up to this many; after it, "later". */
export const NAMED_BACKS = 8;
/** Gifts opened in a session are reported one by one up to this many; after it, "later". */
export const NAMED_GIFTS = 4;
/** Seconds of stillness reported (the guide's hint comes first; these mark who goes quiet). */
export const STILL_MARKS = [15, 30] as const;

export type TwistReport = 'dry' | 'boss' | 'creature';

/** The first colour, in seconds since the scene's first frame: `lt2`, `lt5`, `lt10` or `gt10`. */
export function firstColourBucket(seconds: number): string {
  if (seconds < 2) return 'lt2';
  if (seconds < 5) return 'lt5';
  return seconds < 10 ? 'lt10' : 'gt10';
}

/** The first musician back, in seconds since the scene's first frame: `lt10`, `lt20`, `lt40` or `gt40`. */
export function firstBackBucket(seconds: number): string {
  if (seconds < 10) return 'lt10';
  if (seconds < 20) return 'lt20';
  return seconds < 40 ? 'lt40' : 'gt40';
}

/** The bucket of the nth musician back (1 is the first) in `placeId`: "garden-3", or "later" elsewhere and past the eighth. */
export function backBucket(placeId: string, nth: number): string {
  const n = Math.floor(nth);
  return placeId === 'garden' && n >= 1 && n <= NAMED_BACKS ? `garden-${n}` : 'later';
}

/** The bucket of a verse (1 to 3) of a place: "garden-2", "later-3". */
export function stageBucket(placeId: string, stage: number): string {
  return `${placeBucket(placeId)}-${Math.min(3, Math.max(1, Math.floor(stage)))}`;
}

/** The bucket of the nth gift opened in a session: "1" to "4", then "later". */
export function giftBucket(nth: number): string {
  const n = Math.floor(nth);
  return n >= 1 && n <= NAMED_GIFTS ? String(n) : 'later';
}

/** A place began (once a visit, not on a phone turn): `place/<bucket>/start`. */
export function placeStarted(placeId: string): void {
  poki.measure('place', placeBucket(placeId), 'start');
}

/** The session's first colour made: `first/colour/<bucket>`. */
export function firstColoured(seconds: number): void {
  const bucket = firstColourBucket(seconds);
  poki.measure('first', 'colour', bucket);
  measureTagged('first-colour', bucket);
}

/** The session's first musician back: `first/back/<bucket>`. */
export function firstBacked(seconds: number): void {
  const bucket = firstBackBucket(seconds);
  poki.measure('first', 'back', bucket);
  measureTagged('first-back', bucket);
}

/** The nth musician of a place came back: `back/<garden-1..8|later>/complete`. */
export function musicianBack(placeId: string, nth: number): void {
  poki.measure('back', backBucket(placeId, nth), 'complete');
}

/** A verse of a place was finished: `stage/<bucket>-<1..3>/complete`. */
export function stageCompleted(placeId: string, stage: number): void {
  poki.measure('stage', stageBucket(placeId, stage), 'complete');
}

/** A wrapped gift was opened (the nth this session): `gift/<1..4|later>/open`. */
export function giftOpened(nth: number): void {
  poki.measure('gift', giftBucket(nth), 'open');
}

/** The bus pulled in at a place: `busstop/<bucket>/arrive`. */
export function busStopArrived(placeId: string): void {
  poki.measure('busstop', placeBucket(placeId), 'arrive');
}

/** A creature, Dry-ling or boss came or was soaked off: `twist/<kind>/<start|complete>`. */
export function twistReported(kind: TwistReport, phase: 'start' | 'complete'): void {
  poki.measure('twist', kind, phase);
}

/** The player has gone quiet for `seconds` (15 or 30): `still/<n>/start`. */
export function stillStarted(seconds: (typeof STILL_MARKS)[number]): void {
  poki.measure('still', String(seconds), 'start');
}
