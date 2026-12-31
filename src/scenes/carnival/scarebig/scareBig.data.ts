/**
 * SCARE BIG (the owner, 2026-12-31, on his phone: "scarecrow boss in garden takes forever to kill. Make it
 * only 40% current hits and make those hits feel super powerful"). The Garden's boss alone: every hit takes
 * 1 / 0.4 of what it did, his stands (`bosspace/`) come 0.4 as late with 0.4 as many henchmen, and each hit
 * is a heavy blow. `SCARE_BIG_ON` false (or `?scarebig=0` where test links work) is the fight as it was.
 */

/** The kill switch. */
export const SCARE_BIG_ON = true;
export const SCARE_BIG_PARAM = 'scarebig';

export const SCARE_BIG = {
  places: ['garden'] as readonly string[],
  /** The share of the hits he used to take. */
  hits: 0.4,
  /** No single hit takes more than one part in this many of his health, so he never falls in fewer. */
  minHits: 3,
} as const;

/** How a heavy blow feels; times real ms, lengths logical px. */
export const BIG_BLOW = {
  /** The world stands still this long (none on a page whose frames are too slow to hold). */
  freezeMs: 80,
  /** He is held squashed, and white, this long. */
  holdMs: 170,
  whiteMs: 110,
  /** He is thrown back along the throw this far (times `RECOIL.px`), and takes this much longer to come back. */
  recoil: 2.4,
  recoilSlow: 1.7,
  /** The stamp where he was hit, against the ordinary one. */
  stamp: 1.35,
  /** Pieces that come off him with a hit that hurts him. */
  pieces: 2,
  /** The burst: droplets and their power, and the ring that opens out of it (px across at its end, ms). */
  drops: 26,
  power: 2.1,
  ringPx: 520,
  ringMs: 320,
  ringDepth: 43,
  /** The thump under the smack, against the one Granny takes, and the phone's buzz, ms. */
  thump: 1.2,
  buzzMs: 45,
} as const;
