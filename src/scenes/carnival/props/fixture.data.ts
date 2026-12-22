/** Every number of the three new props (hoop, rubber duck, see-saw): sizes, spots, pay and timing. */

import type { Slot } from './fixtureRules';

/** Gap kept between fixtures and between a fixture and a keep-clear zone, px. */
export const FIXTURE_PAD = 8;

export const HOOP = {
  /** Footprint half sizes (stand and net), px. */
  hw: 84,
  hh: 160,
  /** The rim: how far above the floor it hangs, and the opening's half width, px. */
  rimHeight: 215,
  rimHalfW: 52,
  /** A ball must be inside the opening by this much to count, px. */
  slack: 8,
  pay: 30,
  /** Where it may stand, best first. */
  slots: [
    { side: 'left', fromEdge: 300 },
    { side: 'left', fromEdge: 330 },
    { side: 'right', fromEdge: 110 },
    { side: 'right', fromEdge: 380 },
  ] as readonly Slot[],
} as const;

export const DUCK = {
  /** The small duck's width and the giant's (four times), px. */
  smallPx: 50,
  giantMul: 4,
  /** Footprint is the giant's (200 wide, 188 tall), so it always has room to grow. */
  slots: [
    { side: 'right', fromEdge: 320 },
    { side: 'right', fromEdge: 170 },
    { side: 'left', fromEdge: 330 },
  ] as readonly Slot[],
  /** Hit radius share of its width. */
  hitShare: 0.6,
  /** A squeak counts only this long after the last, ms. */
  gapMs: 200,
  /** The squeak that turns the duck giant. */
  giantAt: 10,
  /** Gold and coins when it turns giant. */
  giantPay: 60,
  giantCoins: 14,
  /** The giant goes back to a small duck after this many hits and the climb starts over. */
  giantHits: 10,
  /** Semitones of the rising scale a squeak climbs (a major scale, then up to its tenth). */
  scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16] as readonly number[],
  baseHz: 520,
} as const;

export const SEESAW = {
  hw: 95,
  hh: 60,
  /** Plank half length, px, and its tilt when an end is down (radians). */
  halfLen: 90,
  tilt: 0.3,
  /** An end's hit radius, px, and how long a press on it is ignored after a fling, ms. */
  endR: 38,
  cooldownMs: 700,
  /** The chick's flight: seconds in the air and how high it goes, px. */
  flightS: 1.05,
  apexPx: 230,
  /** Gold a fling pays from the second on, and the word shown from the third. */
  pay: 10,
  showFrom: 3,
  slots: [
    { side: 'right', fromEdge: 115 },
    { side: 'right', fromEdge: 420 },
    { side: 'left', fromEdge: 330 },
  ] as readonly Slot[],
} as const;

/** The ball's footprint when it rests at the left: it is a fixture too (it never moves its start). */
export const BALL_FOOTPRINT = { hw: 46, hh: 46 } as const;
