/**
 * The chain's juice as sound (docs/CARNIVAL_JUICE_STRATEGY_2026-12-23.md): four short voices drawn once
 * by `hitSynth.ts` (no download), in the same recipe form as the hits. A bell chime that climbs the
 * chord with each link and resolves at a chain's end; the whoosh of a release; a low thwump with a
 * click a phone's speaker can carry; and the soft whiff of a near miss. Measured, not heard.
 */

import type { HitRecipe } from './hitVoices.data';

export type JuiceVoiceId = 'chime' | 'whoosh' | 'thwump' | 'whiff';

export const JUICE_VOICE_IDS: readonly JuiceVoiceId[] = ['chime', 'whoosh', 'thwump', 'whiff'];

export const JUICE_RECIPES: Readonly<Record<JuiceVoiceId, HitRecipe>> = {
  // "Ting-a": a glassy bell, its fundamental, a soft octave and a faint twelfth, ringing a third of a second.
  chime: {
    lengthS: 0.42,
    refMidi: 96,
    noise: [{ band: 'highpass', hz: 7000, q: 0.7, level: 0.08, decayS: 0.002 }],
    partials: [
      { hz: 2093, level: 1, decayS: 0.16, attackS: 0.0008 },
      { hz: 4186, level: 0.32, decayS: 0.07, attackS: 0.0008 },
      { hz: 6279, level: 0.12, decayS: 0.04, attackS: 0.0008 },
    ],
  },
  // "Fwoosh": air that rises from 700 Hz to 2.6 kHz as it swells and falls away.
  whoosh: {
    lengthS: 0.3,
    noise: [
      {
        band: 'bandpass',
        hz: 700,
        toHz: 2600,
        sweepS: 0.16,
        q: 1.1,
        level: 1,
        attackS: 0.05,
        decayS: 0.06,
      },
    ],
    partials: [],
  },
  // "Thwmp": a soft low sine that drops onto its note, a knock in the middle, and a click on top for a phone.
  thwump: {
    lengthS: 0.26,
    noise: [{ band: 'bandpass', hz: 3200, q: 1.4, level: 0.35, decayS: 0.004 }],
    partials: [
      { hz: 62, fromHz: 150, glideS: 0.06, level: 1, decayS: 0.07, attackS: 0.002 },
      { hz: 280, fromHz: 420, glideS: 0.025, level: 0.55, decayS: 0.025, attackS: 0.001 },
    ],
  },
  // "Fff": a breath of air that falls from 3 kHz to 1.2 kHz, quiet and short.
  whiff: {
    lengthS: 0.2,
    noise: [
      {
        band: 'bandpass',
        hz: 3000,
        toHz: 1200,
        sweepS: 0.12,
        q: 0.9,
        level: 1,
        attackS: 0.02,
        decayS: 0.05,
      },
    ],
    partials: [],
  },
};
