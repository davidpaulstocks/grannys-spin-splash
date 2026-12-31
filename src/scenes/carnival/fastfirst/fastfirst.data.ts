/**
 * FAST FIRST (docs/FAST_FIRST_2026-12-30.md). The owner, after playing on an iPhone: the Kitchen's blaster is "much
 * faster and more direct" than the Garden's, so "start with that one as the initial weapon, and then you kind of get used
 * to one after that is slower and has more curve to it". The cause was the Garden's calm, weighty flight (a bomb in the
 * air for 0.7 to 1.2 s on a high arc), not the blaster. Now the first launcher throws fast and nearly flat, and each
 * launcher up the ladder brings the Garden's own flight back a step. Every number of it is here.
 */

import type { ArcBand, ArcRow } from '../depthfire/depthfire.data';

/** The kill switch: false (or `?fastfirst=0` in a test-link build) is the Garden's flight as it was. */
export const FASTFIRST_ON = true;
export const FASTFIRST_PARAM = 'fastfirst';

/**
 * How direct each launcher's throw is, by its place on the ladder (0 is the Shark Soaker, 1 the Bubble Blitz ...): 1 is
 * the fast flat flight below, 0 the world's own. A launcher past the table (and one not on the ladder) is 0, so a player
 * who has climbed it gets today's weighty throw. Neighbours step down evenly, so each prize is a little slower and
 * curvier than the one before.
 */
export const DIRECT_BY_RANK: readonly number[] = [1, 0.75, 0.5, 0.25];

/** The fast flat flight: about a quarter of a second to mid-field and a low arc, as the Kitchen's bomb flies (240 ms, 4.5% lift). */
export const FAST_ARCS: Readonly<Record<ArcBand, ArcRow>> = {
  lob: { apex: 0.1, s: 0.22, perU: 0.1, splash: 1.3 },
  throw: { apex: 0.05, s: 0.2, perU: 0.1, splash: 1 },
  zinger: { apex: 0.03, s: 0.19, perU: 0.08, splash: 1 },
};

/** At full directness the bomb keeps this much less of its fast-off-the-pouch, slow-at-the-end pace (0.34 is the weighty throw's). */
export const PACE_CUT = 0.85;
/** At full directness the slow-motion before a hit dips this much less deep (0.6: it only slows to 0.8 instead of 0.5). */
export const SLOWMO_CUT = 0.6;

/**
 * Measured on a phone (tools/freeaim/flight-probe.mjs): past the fourth launcher the Garden's weighty flight comes back in full,
 * and Splash Jr's big lobbed ball spent 0.75 s in the air against the Shark Soaker's 0.21 s ("it takes so long to travel", the
 * owner). With `QUICK_LOBS_ON` (flight.data.ts) no launcher's calm flight takes more than this long a base and this much more
 * per unit of depth, seconds; the arc's height (apex) is untouched, so a lob still looks like a lob.
 */
export const QUICK_PACE = { s: 0.3, perU: 0.14 } as const;
