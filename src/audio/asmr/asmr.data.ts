/**
 * Tuning for the water that sounds like what it hits (impacts) and the
 * spinners that sing (hums). `ASMR_LEVEL` is the one master control: it scales
 * the impacts and the hums together.
 */

import type { Material } from './materials';

/** Master level for impacts and hums together (1 = as written below). */
export const ASMR_LEVEL = 1;

/** One partial of a struck resonance. */
export interface ImpactPartial {
  /** Frequency as a multiple of the fundamental. */
  readonly ratio: number;
  /** Level relative to the fundamental (1). */
  readonly level: number;
  /** Seconds to die away. */
  readonly decay: number;
}

export interface MaterialTuning {
  /** The pitch (midi) the fundamental sits nearest to, among the chord's tones. */
  readonly homeMidi: number;
  readonly partials: readonly ImpactPartial[];
  /** The noise burst that goes with the strike. */
  readonly noiseHz: number;
  readonly noiseLevel: number;
  readonly noiseSeconds: number;
}

export const MATERIAL_TUNING: Readonly<Record<Material, MaterialTuning>> = {
  brass: {
    homeMidi: 62,
    partials: [
      { ratio: 1, level: 1, decay: 0.55 },
      { ratio: 2, level: 0.7, decay: 0.45 },
      { ratio: 3, level: 0.5, decay: 0.4 },
      { ratio: 4, level: 0.35, decay: 0.32 },
      { ratio: 5, level: 0.2, decay: 0.25 },
    ],
    noiseHz: 3200,
    noiseLevel: 0.5,
    noiseSeconds: 0.02,
  },
  skin: {
    homeMidi: 48,
    partials: [
      { ratio: 1, level: 1, decay: 0.2 },
      { ratio: 1.59, level: 0.5, decay: 0.12 },
      { ratio: 2.14, level: 0.3, decay: 0.08 },
    ],
    noiseHz: 900,
    noiseLevel: 0.6,
    noiseSeconds: 0.03,
  },
  wood: {
    homeMidi: 72,
    partials: [
      { ratio: 1, level: 1, decay: 0.07 },
      { ratio: 2.76, level: 0.5, decay: 0.045 },
      { ratio: 5.4, level: 0.25, decay: 0.03 },
    ],
    noiseHz: 2400,
    noiseLevel: 0.7,
    noiseSeconds: 0.012,
  },
  string: {
    homeMidi: 64,
    partials: [
      { ratio: 1, level: 1, decay: 0.6 },
      { ratio: 2.003, level: 0.55, decay: 0.55 },
      { ratio: 3.006, level: 0.4, decay: 0.5 },
      { ratio: 4.011, level: 0.3, decay: 0.42 },
      { ratio: 5.017, level: 0.2, decay: 0.35 },
      { ratio: 6.024, level: 0.12, decay: 0.3 },
    ],
    noiseHz: 4200,
    noiseLevel: 0.25,
    noiseSeconds: 0.015,
  },
  metal: {
    homeMidi: 76,
    partials: [
      { ratio: 1, level: 1, decay: 0.9 },
      { ratio: 2.32, level: 0.55, decay: 0.7 },
      { ratio: 4.25, level: 0.35, decay: 0.55 },
      { ratio: 6.63, level: 0.2, decay: 0.4 },
    ],
    noiseHz: 6500,
    noiseLevel: 0.4,
    noiseSeconds: 0.02,
  },
  glass: {
    homeMidi: 84,
    partials: [
      { ratio: 1, level: 1, decay: 0.75 },
      { ratio: 2.76, level: 0.3, decay: 0.3 },
    ],
    noiseHz: 8000,
    noiseLevel: 0.15,
    noiseSeconds: 0.01,
  },
  key: {
    homeMidi: 72,
    partials: [
      { ratio: 1, level: 1, decay: 0.4 },
      { ratio: 2, level: 0.35, decay: 0.22 },
      { ratio: 4.01, level: 0.15, decay: 0.1 },
    ],
    noiseHz: 3000,
    noiseLevel: 0.2,
    noiseSeconds: 0.012,
  },
};

/** Peak of one impact at strength 1, before `ASMR_LEVEL`. */
export const IMPACT_LEVEL = 0.2;
/** A weak impact still sounds at this share of a strong one's level. */
export const IMPACT_MIN_STRENGTH = 0.35;
/** The strike rises over this long, seconds. */
export const IMPACT_ATTACK_SECONDS = 0.002;
/** No partial is built above this frequency. */
export const IMPACT_MAX_HZ = 12000;
/** One material may sound again after this long, ms. */
export const IMPACT_MIN_INTERVAL_MS = 85;
/** At most this many impacts sound at once, across materials. */
export const IMPACT_MAX_VOICES = 8;
/** Pitches offered to an impact run from this midi note ... */
export const CHORD_PITCH_LOW = 36;
/** ... to this one. */
export const CHORD_PITCH_HIGH = 96;
/** What an impact is tuned to when no chord is sounding: a C major triad's tones. */
export const FALLBACK_CHORD_PITCH_CLASSES: readonly number[] = [0, 4, 7];

/** The spinners that sing. */
export const HUM = {
  /** At most this many hums at once. */
  maxVoices: 4,
  /** A spinner keeps its voice this long after its last hit, ms. */
  hangMs: 800,
  /** Peak level of one hum, before `ASMR_LEVEL`. */
  level: 0.07,
  /** The triangle an octave up is this much quieter than the sine. */
  upperLevel: 0.45,
  /** The pitch the hum is tuned near (midi); it takes the chord tone nearest this. */
  homeMidi: 69,
  /** At rest the hum sits this many semitones below its chord tone. */
  restSemitones: 12,
  /** How fast the pitch follows a changing speed or chord, seconds (time constant). */
  glideSeconds: 0.06,
  vibratoHz: 4.6,
  /** Vibrato depth in cents at rest; it fades to nothing at full speed. */
  vibratoCents: 22,
  /** A charge at or above this counts as full speed: the pitch is exact and the vibrato still. */
  fullCharge: 0.98,
  attackSeconds: 0.12,
  releaseSeconds: 0.3,
} as const;
