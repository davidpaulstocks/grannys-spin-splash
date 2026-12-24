/**
 * The jeopardy's funnel (docs/CARNIVAL_JEOPARDY_DESIGN.md 3.11): thirteen short fixed names, never
 * invented elsewhere. The share that "Left" after a `jeo/ko/*` is the read that matters: under 20%
 * is a pratfall, over 30% means the knock-out is an exit.
 */

import * as poki from '../poki';
import { bossKnockOut } from './funnelPlace';
import { milestone } from './milestones';

/** The buckets of a knock-out by world: `jeo/ko/<bucket>`. */
export const KO_NAMES = ['w1', 'w2', 'w3-5', 'w6-12', 'w13'] as const;
export type KoBucket = (typeof KO_NAMES)[number];

/** A heart was lost in a wave or a boss fight: `jeo/hit/wave|boss`. */
export function heartLost(inBoss: boolean): void {
  poki.measure('jeo', 'hit', inBoss ? 'boss' : 'wave');
}

/** Hearts fell to one (once a world): `jeo/low/start`. */
export function heartsLow(): void {
  poki.measure('jeo', 'low', 'start');
}

/** A knock-out, by the world's bucket: `jeo/ko/<bucket>`. */
export function knockedOut(bucket: string): void {
  poki.measure('jeo', 'ko', bucket);
  bossKnockOut();
}

/** The free retry was taken (pressed or by itself): `jeo/revive/free`. */
export function reviveFree(): void {
  poki.measure('jeo', 'revive', 'free');
}

/** A rewarded revive was granted, only after the video was shown: `jeo/revive/ad`. */
export function reviveByAd(): void {
  poki.measure('jeo', 'revive', 'ad');
}

/** Gentle mode turned on (once a session): `jeo/gentle/start`. */
export function gentleStarted(): void {
  poki.measure('jeo', 'gentle', 'start');
}

/** A heart pickup was hit: `heart/got/complete`. */
export function heartGot(): void {
  milestone({ kind: 'heart' });
  poki.measure('heart', 'got', 'complete');
}

/** A heart balloon got away while hearts were below full: `heart/missed/complete`. */
export function heartMissed(): void {
  poki.measure('heart', 'missed', 'complete');
}
