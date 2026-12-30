/**
 * The sound of a splash landing on something (the owner, 2026-12-23: "I don't hear much impact when I
 * hit any of the enemies"). Six short voices, each drawn once as a buffer by `hitSynth.ts` (no
 * download) and layered per hit by the scene's plan: a wet splat, a hard tock, a pitched pop that is
 * tuned to the chord and climbs the chain, a thump for big things, a coin ting and a metal clang.
 * Measured, not heard: on 23 December the old hit sat 1 to 2 dB above the band in a live recording
 * of the Garden; the transient here is built bright (most of it above 1.5 kHz) so a phone's speaker,
 * which loses everything low, still carries it. Every number is here.
 */

import { SMACK_RECIPES, SMACK_VOICE_IDS, type SmackVoiceId } from './smackVoices.data';

export type HitVoiceId = 'splat' | 'tock' | 'pop' | 'thump' | 'ting' | 'clang' | SmackVoiceId;

export const HIT_VOICE_IDS: readonly HitVoiceId[] = [
  'splat',
  'tock',
  'pop',
  'thump',
  'ting',
  'clang',
  ...SMACK_VOICE_IDS,
];

/** One sine partial: its frequency (gliding from `fromHz` over `glideS`), level, decay, attack and start. */
export interface HitPartial {
  readonly hz: number;
  readonly fromHz?: number;
  readonly glideS?: number;
  readonly level: number;
  readonly decayS: number;
  readonly attackS?: number;
  readonly delayS?: number;
}

/** One burst of filtered noise (its filter's frequency sweeps from `hz` to `toHz` over `sweepS`). */
export interface HitNoise {
  readonly band: 'bandpass' | 'highpass' | 'lowpass';
  readonly hz: number;
  readonly toHz?: number;
  readonly sweepS?: number;
  readonly q: number;
  readonly level: number;
  readonly decayS: number;
  readonly attackS?: number;
  readonly delayS?: number;
}

export interface HitRecipe {
  readonly lengthS: number;
  readonly partials: readonly HitPartial[];
  readonly noise: readonly HitNoise[];
  /** The MIDI note the voice is drawn at; a pitched voice is played faster or slower to reach a chord tone. */
  readonly refMidi?: number;
}

export const HIT_RECIPES: Readonly<Record<HitVoiceId, HitRecipe>> = {
  ...SMACK_RECIPES,
  // "Tsh-plip": a bright burst whose band falls from 4.2 to 1.3 kHz, a soft low body, and a rising drip after it.
  splat: {
    lengthS: 0.18,
    noise: [
      { band: 'bandpass', hz: 4200, toHz: 1300, sweepS: 0.05, q: 0.9, level: 1, decayS: 0.03 },
      { band: 'lowpass', hz: 420, q: 0.7, level: 0.4, decayS: 0.035 },
    ],
    partials: [{ hz: 1900, fromHz: 900, glideS: 0.04, level: 0.3, decayS: 0.024, delayS: 0.03 }],
  },
  // "Tok": a wood block's two partials over a short click, and a knock under them.
  tock: {
    lengthS: 0.12,
    noise: [{ band: 'bandpass', hz: 3200, q: 2.2, level: 0.8, decayS: 0.007 }],
    partials: [
      { hz: 1750, level: 0.7, decayS: 0.022, attackS: 0.0006 },
      { hz: 1750 * 2.76, level: 0.3, decayS: 0.012, attackS: 0.0006 },
      { hz: 420, level: 0.4, decayS: 0.03 },
    ],
  },
  // "Bloop": a sine that falls onto its note (from nearly an octave above) with two harmonics and a click.
  pop: {
    lengthS: 0.26,
    refMidi: 72,
    noise: [{ band: 'highpass', hz: 3000, q: 0.7, level: 0.25, decayS: 0.003 }],
    partials: [
      { hz: 523.25, fromHz: 968, glideS: 0.022, level: 1, decayS: 0.06, attackS: 0.0012 },
      { hz: 1046.5, fromHz: 1936, glideS: 0.022, level: 0.5, decayS: 0.04, attackS: 0.0012 },
      { hz: 1569.75, fromHz: 2904, glideS: 0.022, level: 0.25, decayS: 0.022, attackS: 0.0012 },
    ],
  },
  // "Boom-k": a falling low sine for weight, a knock a phone can play, and a click on top.
  thump: {
    lengthS: 0.32,
    noise: [{ band: 'bandpass', hz: 2600, q: 1.2, level: 0.5, decayS: 0.006 }],
    partials: [
      { hz: 52, fromHz: 170, glideS: 0.07, level: 1, decayS: 0.095, attackS: 0.001 },
      { hz: 300, fromHz: 480, glideS: 0.03, level: 0.8, decayS: 0.03, attackS: 0.001 },
    ],
  },
  // "Ka-ching": a bell's struck note and its overtones, and a second strike a fourth above.
  ting: {
    lengthS: 0.5,
    refMidi: 96,
    noise: [{ band: 'highpass', hz: 6000, q: 0.7, level: 0.12, decayS: 0.003 }],
    partials: [
      { hz: 2093, level: 1, decayS: 0.2, attackS: 0.0005 },
      { hz: 2093 * 2.76, level: 0.35, decayS: 0.07, attackS: 0.0005 },
      { hz: 2793.8, level: 0.7, decayS: 0.22, attackS: 0.0005, delayS: 0.06 },
      { hz: 2793.8 * 2.76, level: 0.25, decayS: 0.06, attackS: 0.0005, delayS: 0.06 },
    ],
  },
  // "Clang": a shield or a boss who cannot be hurt yet: inharmonic metal partials over a hiss.
  clang: {
    lengthS: 0.35,
    noise: [{ band: 'highpass', hz: 4500, q: 0.7, level: 0.4, decayS: 0.005 }],
    partials: [
      { hz: 760, level: 1, decayS: 0.14, attackS: 0.0005 },
      { hz: 1230, level: 0.6, decayS: 0.11, attackS: 0.0005 },
      { hz: 1820, level: 0.45, decayS: 0.09, attackS: 0.0005 },
      { hz: 2650, level: 0.3, decayS: 0.06, attackS: 0.0005 },
      { hz: 3510, level: 0.2, decayS: 0.04, attackS: 0.0005 },
    ],
  },
};

/** The level of a layer of gain 1 on the hit bus (its buffer peaks at 1; the master's own 0.65 follows). */
export const HIT_LEVEL = 0.5;

/** The tail every voice fades out over, so a buffer never ends on a click, seconds. */
export const HIT_FADE_S = 0.004;

/** The sub-bus the hits play on (in front of the master, so mute and the ads' fade cover them). */
export const HIT_BUS = 'hits';

/** How soon after "now" a hit is scheduled, seconds. */
export const HIT_LEAD_S = 0.004;

/**
 * The hits' voice cap: none closer than `minGapS` to the last, at most `maxVoices` sounding (fewer on a
 * slow phone), and each new one quieter by the voices it lands on (a formation is a patter, never a roar).
 */
export const HIT_GATE = {
  minGapS: 0.03,
  maxVoices: 5,
  maxVoicesLowPower: 3,
  stack: 0.6,
  /** A hit takes a place for at most this long: its wet tail rings on without keeping the next hit out. */
  busyS: 0.22,
} as const;
