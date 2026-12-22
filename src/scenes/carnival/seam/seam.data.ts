/** Every number of the seam thief (docs/BREAKTHROUGH_STRATEGY.md M3): who he is, how long each beat is, what getting the prize back pays. */

import type { VisitorId } from '../../../entities/visitor/visitor.types';

/** The painted thief: the saloon's magpie, a bird that takes shiny things. */
export const THIEF_ID: VisitorId = 'magpie';

export const SEAM = {
  /** The prize pops up where the cage was, ms it is admired before he comes. */
  prizeShowMs: 1000,
  /** His dash in from the left, grab and run off to the right, ms; the grab is this share of the way. */
  runMs: 1700,
  grabShare: 0.4,
  /** In the next round he waits this long after play begins before he perches on his signpost, ms. */
  perchDelayMs: 1800,
  /** He is always dealt with (shot, or he gives up and drops it) within this long of perching, ms. */
  recoverWithinMs: 15000,
  /** Picture sizes, px (longest side), and his hit radius. */
  thiefPx: 150,
  prizePx: 78,
  hitRadius: 78,
  /** Shot down: the coins and gold. Given up: the same, halved. */
  coinShower: 26,
  pay: 150,
  /** The wink: a twinkle at his head this often while perched, ms. */
  winkEveryMs: 3200,
} as const;

/** Candidate perches in the next round, best first: side, distance from the edge and height as a share of the playfield. */
export const PERCH_SPOTS: readonly {
  side: 'left' | 'right';
  fromEdge: number;
  heightShare: number;
}[] = [
  { side: 'right', fromEdge: 120, heightShare: 0.5 },
  { side: 'left', fromEdge: 120, heightShare: 0.5 },
  { side: 'right', fromEdge: 120, heightShare: 0.7 },
  { side: 'left', fromEdge: 120, heightShare: 0.7 },
  { side: 'right', fromEdge: 120, heightShare: 0.3 },
  { side: 'left', fromEdge: 120, heightShare: 0.3 },
];
