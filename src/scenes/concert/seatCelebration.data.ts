/** The celebration when a musician is bought: sizes, counts, timings and the section colours of its sparks. */

import type { InstrumentFamily } from '../../audio/orchestra/families';
import { COLOUR } from '../../utils/colour';

/** Each section's spark colour (the burst of notes). */
export const SECTION_SPARK: Readonly<Record<InstrumentFamily, number>> = {
  strings: COLOUR.grannyPink,
  bass: COLOUR.waterBlue,
  woodwind: COLOUR.mintGreen,
  brass: COLOUR.heatOrange,
  plucked: COLOUR.sunnyGold,
  keys: COLOUR.waterBlue,
  percussion: COLOUR.heatOrange,
};

export const SEAT_CELEBRATION = {
  /** Sparks and coins thrown (halved on phones), and how far they fly in radii of the new musician. */
  sparks: 8,
  coins: 6,
  reachRadii: 2.6,
  flyMs: 720,
  /** The white flash: its size in radii, the growth and how long it lasts. */
  flashRadii: 1.3,
  flashGrow: 2.4,
  flashMs: 260,
  /** The gold and section-coloured shockwave rings. */
  ringMs: 560,
  ringGrow: 3.4,
  ringStroke: 6,
  /** The newcomer pops in from this share of its size with an overshoot. */
  popFrom: 0.2,
  popMs: 520,
  /** The camera nudge. */
  shakeMs: 90,
  shakeStrength: 0.003,
  /** The "+1 musician" cue: a plus badge over the instrument's picture, rising this far (radii) and fading. */
  cueRiseRadii: 1.8,
  cueMs: 1000,
  cuePicturePx: 56,
  cuePlusPx: 24,
  /** The counter dips to this scale and back. */
  counterDip: 0.88,
  counterDipMs: 130,
  depth: 23,
} as const;
