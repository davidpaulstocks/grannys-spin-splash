/** Tuning for the second set's unpitched textures: wind, whip, tick, rattle and crowd. Levels are peaks at gain 1. */

import type { EnvelopeShape } from './synthKit';

/** Wind: a held band of noise whose centre wanders. */
export const WIND = {
  level: 1,
  shape: { attack: 0.5, decay: 1.8, release: 0.7 } satisfies EnvelopeShape,
  centreHz: 750,
  q: 1.6,
  /** Two slow wanderers add to the band's centre: rate, and how far (Hz) they move it. */
  wanderers: [
    { rateHz: 0.37, depthHz: 320 },
    { rateHz: 0.91, depthHz: 140 },
  ],
} as const;

/** Whip: a noise crack through a high-pass that rises fast. */
export const WHIP = {
  level: 0.45,
  shape: { attack: 0.001, decay: 0.06, release: 0.02 } satisfies EnvelopeShape,
  highpassStartHz: 1200,
  highpassEndHz: 9000,
  q: 1.5,
} as const;

/** Tick: a click of about twelve milliseconds, like a clock or an indicator. */
export const TICK = {
  level: 0.75,
  shape: { attack: 0.0005, decay: 0.012, release: 0.004 } satisfies EnvelopeShape,
  bandHz: 3100,
  q: 2.2,
  toneHz: 1900,
  toneLevel: 0.5,
} as const;

/** Rattle: a ratchet of quick clicks. */
export const RATTLE = {
  level: 2.2,
  shape: { attack: 0.001, decay: 0.25, release: 0.04 } satisfies EnvelopeShape,
  clicks: 8,
  spacingSeconds: 0.031,
  clickSeconds: 0.012,
  bandHz: 2500,
  q: 1.4,
} as const;

/** Crowd: a held roar of noise around 900 Hz that swells and falls at random. */
export const CROWD = {
  level: 1.0,
  shape: { attack: 0.3, decay: 1.8, release: 0.6 } satisfies EnvelopeShape,
  centreHz: 900,
  q: 0.7,
  swellSeconds: 0.35,
  swellFloor: 0.35,
} as const;
