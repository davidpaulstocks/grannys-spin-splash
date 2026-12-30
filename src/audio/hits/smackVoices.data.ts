/**
 * The four voices of the re-voiced hits (docs/COMBAT_FEEL_2026-12-30.md, U4), drawn by `hitSynth.ts` like the
 * others. Their bodies sit between 250 and 700 Hz with harmonics above, because a phone's speaker is weak
 * below that. Measured (tools/hitsound/), not heard.
 */

import type { HitRecipe } from './hitVoices.data';

export type SmackVoiceId = 'smack' | 'wet' | 'burst' | 'drum';
export const SMACK_VOICE_IDS: readonly SmackVoiceId[] = ['smack', 'wet', 'burst', 'drum'];

export const SMACK_RECIPES: Readonly<Record<SmackVoiceId, HitRecipe>> = {
  // "Tk-whap": a 12 ms click, and a body falling from 520 to 260 Hz with its second and third harmonics.
  smack: {
    lengthS: 0.24,
    noise: [
      { band: 'bandpass', hz: 4300, q: 0.8, level: 1, decayS: 0.005, attackS: 0.0003 },
      { band: 'bandpass', hz: 700, q: 0.8, level: 0.5, decayS: 0.022 },
    ],
    partials: [
      { hz: 260, fromHz: 520, glideS: 0.08, level: 0.9, decayS: 0.05, attackS: 0.001 },
      { hz: 520, fromHz: 1040, glideS: 0.08, level: 0.4, decayS: 0.036, attackS: 0.001 },
      { hz: 780, fromHz: 1560, glideS: 0.08, level: 0.2, decayS: 0.026, attackS: 0.001 },
    ],
  },
  // "Tshhh-plip": water thrown off, its band falling from 2.5 to 0.9 kHz, and two drips after it.
  wet: {
    lengthS: 0.45,
    noise: [
      {
        band: 'bandpass',
        hz: 2500,
        toHz: 900,
        sweepS: 0.2,
        q: 0.8,
        level: 1,
        decayS: 0.09,
        attackS: 0.002,
      },
    ],
    partials: [
      { hz: 1500, fromHz: 700, glideS: 0.035, level: 0.12, decayS: 0.03, delayS: 0.09 },
      { hz: 1900, fromHz: 950, glideS: 0.035, level: 0.09, decayS: 0.03, delayS: 0.16 },
    ],
  },
  // "Bwop!": only a kill has it: a body that jumps UP (300 to 620 Hz) through a burst of water. Its rate climbs the chain.
  burst: {
    lengthS: 0.4,
    noise: [
      {
        band: 'bandpass',
        hz: 1900,
        toHz: 650,
        sweepS: 0.09,
        q: 0.7,
        level: 1,
        decayS: 0.05,
        attackS: 0.0005,
      },
    ],
    partials: [
      { hz: 620, fromHz: 300, glideS: 0.06, level: 1, decayS: 0.1, attackS: 0.001 },
      { hz: 1240, fromHz: 600, glideS: 0.06, level: 0.4, decayS: 0.07, attackS: 0.001 },
    ],
  },
  // "Doomf": a boss's body: a drum falling from 480 to 160 Hz whose harmonics a phone can play, over a thick knock.
  drum: {
    lengthS: 0.48,
    noise: [
      { band: 'bandpass', hz: 2600, q: 1, level: 0.8, decayS: 0.006, attackS: 0.0004 },
      { band: 'bandpass', hz: 480, q: 0.8, level: 0.9, decayS: 0.045 },
    ],
    partials: [
      { hz: 160, fromHz: 480, glideS: 0.13, level: 0.8, decayS: 0.085, attackS: 0.001 },
      { hz: 320, fromHz: 960, glideS: 0.13, level: 0.8, decayS: 0.085, attackS: 0.001 },
      { hz: 480, fromHz: 1440, glideS: 0.13, level: 0.45, decayS: 0.07, attackS: 0.001 },
    ],
  },
};
