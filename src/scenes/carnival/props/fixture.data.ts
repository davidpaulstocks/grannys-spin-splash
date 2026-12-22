/** Every number of the three new props (hoop, rubber duck, see-saw): sizes, spots, pay and timing. */

import type { Slot } from './fixtureRules';

/** Gap kept between fixtures and between a fixture and a keep-clear zone, px. */
export const FIXTURE_PAD = 8;

export const HOOP = {
  /** Footprint half sizes (backboard, rim and net), px. The rim is at the footprint's centre. */
  hw: 84,
  hh: 56,
  /** The rim's opening half width, px. */
  rimHalfW: 52,
  /** A ball must be inside the opening by this much to count, px. */
  slack: 8,
  pay: 30,
  /** Where it hangs (on the wall's edge), best first: `up` is the rim's height above the floor line. */
  slots: [
    { side: 'left', fromEdge: 130, up: 290 },
    { side: 'left', fromEdge: 130, up: 230 },
    { side: 'left', fromEdge: 130, up: 200 },
    { side: 'right', fromEdge: 130, up: 200 },
    { side: 'left', fromEdge: 130, up: 520 },
    { side: 'right', fromEdge: 130, up: 520 },
  ] as readonly Slot[],
} as const;

export const DUCK = {
  /** The small duck's width and the giant's (four times), px. */
  smallPx: 50,
  giantMul: 4,
  /** Footprint is the small duck's: the giant grows up and sideways from its perch, over whatever is there. */
  hw: 30,
  hh: 30,
  /** It sits on a shelf; `up` is the footprint centre's height above the floor line. */
  slots: [
    { side: 'right', fromEdge: 320, up: 180 },
    { side: 'right', fromEdge: 320, up: 280 },
    { side: 'right', fromEdge: 150, up: 700 },
    { side: 'left', fromEdge: 150, up: 800 },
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
  /** It sits on a shelf. */
  slots: [
    { side: 'left', fromEdge: 330, up: 150 },
    { side: 'left', fromEdge: 330, up: 250 },
    { side: 'right', fromEdge: 190, up: 560 },
    { side: 'left', fromEdge: 200, up: 600 },
  ] as readonly Slot[],
} as const;

/** The ball's footprint when it rests at the left: it is a fixture too (it never moves its start). */
export const BALL_FOOTPRINT = { hw: 46, hh: 46 } as const;
