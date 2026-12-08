/**
 * Tuning for the 8-bit voices, the synthesised drums and the effects. Levels
 * are peaks at gain 1; times in seconds, frequencies in hertz.
 */

import type { EnvelopeShape } from './synthKit';

export const CHIP_SQUARE = {
  level: 0.3,
  shape: { attack: 0.001, decay: 0.2, release: 0.02 } satisfies EnvelopeShape,
  duty: 0.5,
} as const;

export const CHIP_TRI = {
  level: 0.5,
  shape: { attack: 0.001, decay: 0.25, release: 0.02 } satisfies EnvelopeShape,
} as const;

/** Stepped noise: random values held for several samples, like a noise channel at a low clock. */
export const CHIP_NOISE = {
  level: 0.32,
  shape: { attack: 0.001, decay: 0.1, release: 0.02 } satisfies EnvelopeShape,
  clockHz: 6000,
  bufferSeconds: 1,
  /** The pitch (midi) at which the noise plays at its natural clock. */
  referenceMidi: 60,
} as const;

/** 808 kick: a long sine falling in pitch. */
export const KICK_808 = {
  level: 0.8,
  startHz: 160,
  endHz: 44,
  dropSeconds: 0.14,
  decay: 0.9,
} as const;

/** 909 kick: short, with a click. */
export const KICK_909 = {
  level: 0.75,
  startHz: 220,
  endHz: 52,
  dropSeconds: 0.05,
  decay: 0.32,
  clickLevel: 0.35,
  clickHz: 2200,
  clickSeconds: 0.008,
} as const;

/** Snare: a tone and band-passed noise. */
export const SNARE = {
  toneLevel: 0.4,
  toneHz: 190,
  toneDropHz: 140,
  toneDecay: 0.1,
  noiseLevel: 0.5,
  noiseHz: 2400,
  noiseQ: 0.8,
  noiseDecay: 0.2,
} as const;

/** Clap: three quick bursts, then a tail. */
export const CLAP = {
  // Measured with __renderSynths: 0.6 peaked at 0.23.
  level: 1.1,
  hz: 1250,
  q: 0.9,
  burstOffsets: [0, 0.012, 0.026],
  burstDecay: 0.012,
  tailDecay: 0.16,
} as const;

/** Hats: short noise through a high-pass. */
export const HAT = { level: 0.3, highpassHz: 7200, decay: 0.05 } as const;
export const HAT_OPEN = { level: 0.3, highpassHz: 6800, decay: 0.38 } as const;

/** Tom: a sine that drops a little; takes a pitch. */
export const TOM = {
  level: 0.7,
  /** Pitch used when the note is unpitched (midi 0). */
  fallbackMidi: 50,
  dropFactor: 1.5,
  dropSeconds: 0.09,
  decay: 0.42,
  noiseLevel: 0.08,
  noiseHz: 900,
} as const;

/** Cowbell: two squares at 540 and 800 Hz, band-passed. */
export const COWBELL = {
  level: 0.5,
  hz: [540, 800],
  bandHz: 1500,
  bandQ: 1.4,
  /** Level at the strike, then it falls to the ringing level and decays. */
  fastDecay: 0.015,
  ringLevel: 0.35,
  decay: 0.32,
} as const;

/** Zap: a fast downward sweep. */
export const ZAP = {
  level: 0.4,
  startHz: 2600,
  endHz: 90,
  sweepSeconds: 0.2,
  decay: 0.22,
} as const;

/** Riser: noise through a rising band-pass; its length is the note's hold. */
export const RISER = {
  level: 0.45,
  defaultSeconds: 2,
  startHz: 300,
  endHz: 7000,
  q: 2.5,
  releaseSeconds: 0.05,
} as const;
