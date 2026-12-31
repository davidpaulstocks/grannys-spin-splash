/**
 * What the duel sounds like (package D6): six short voices drawn by arithmetic (`audio/hits/hitSynth.ts`),
 * no download. Shut and open are told apart with the eyes closed: the shield's clang lives above 2 kHz and
 * is short, the open window's thump has its body where a phone's speaker can play it (200 to 800 Hz) and a
 * wet tail (`DUEL_VOICE`). The return is a bat's crack, dry and bright, like nothing else in the game.
 */

import type { HitRecipe } from '../../../audio/hits/hitVoices.data';

export type ReturnVoiceId = 'crack' | 'bell' | 'bonk' | 'thump' | 'clang';

export const RETURN_VOICES: Readonly<Record<ReturnVoiceId, HitRecipe>> = {
  // "Tock!": a hard click, two wood partials that are gone at once, no tail.
  crack: {
    lengthS: 0.11,
    noise: [
      { band: 'highpass', hz: 2600, q: 0.7, level: 1, decayS: 0.005 },
      { band: 'bandpass', hz: 1700, q: 1.4, level: 1, decayS: 0.012 },
    ],
    partials: [
      { hz: 1180, level: 0.75, decayS: 0.018, attackS: 0.0005 },
      { hz: 2870, level: 0.4, decayS: 0.009, attackS: 0.0005 },
    ],
  },
  // A small bell, played at the chord's own notes: the perfect return's rising chime and the stars' twinkle.
  bell: {
    lengthS: 0.42,
    refMidi: 84,
    noise: [],
    partials: [
      { hz: 1046.5, level: 1, decayS: 0.12, attackS: 0.001 },
      { hz: 2093, level: 0.35, decayS: 0.07, attackS: 0.001 },
      { hz: 2888, level: 0.18, decayS: 0.035, attackS: 0.001 },
    ],
  },
  // "Bonk": a hollow coconut that drops in pitch.
  bonk: {
    lengthS: 0.24,
    noise: [{ band: 'bandpass', hz: 1500, q: 1.2, level: 0.35, decayS: 0.006 }],
    partials: [
      { hz: 430, fromHz: 980, glideS: 0.045, level: 1, decayS: 0.055, attackS: 0.001 },
      { hz: 720, fromHz: 1500, glideS: 0.045, level: 0.4, decayS: 0.03, attackS: 0.001 },
    ],
  },
  // "Doompf-shh": a small low knock, the body a phone can play, and water running off after it.
  thump: {
    lengthS: 0.42,
    noise: [
      { band: 'bandpass', hz: 460, q: 0.9, level: 0.7, decayS: 0.06 },
      {
        band: 'bandpass',
        hz: 720,
        toHz: 380,
        sweepS: 0.2,
        q: 1.1,
        level: 0.55,
        decayS: 0.1,
        attackS: 0.03,
        delayS: 0.06,
      },
    ],
    partials: [
      { hz: 95, fromHz: 210, glideS: 0.06, level: 0.35, decayS: 0.07, attackS: 0.001 },
      { hz: 265, fromHz: 560, glideS: 0.05, level: 1, decayS: 0.075, attackS: 0.001 },
      { hz: 430, fromHz: 760, glideS: 0.04, level: 0.55, decayS: 0.05, attackS: 0.001 },
    ],
  },
  // "Ting-k": thin plate, every partial over 2 kHz, and the water skipping off it.
  clang: {
    lengthS: 0.38,
    noise: [{ band: 'highpass', hz: 5200, q: 0.7, level: 0.35, decayS: 0.004 }],
    partials: [
      { hz: 2240, level: 1, decayS: 0.1, attackS: 0.0005 },
      { hz: 3390, level: 0.75, decayS: 0.08, attackS: 0.0005 },
      { hz: 4870, level: 0.45, decayS: 0.05, attackS: 0.0005 },
      { hz: 6420, level: 0.25, decayS: 0.03, attackS: 0.0005 },
      { hz: 3900, level: 0.4, decayS: 0.06, attackS: 0.0005, delayS: 0.08 },
    ],
  },
};

/** One voice of a sound: how fast it is played (2 is an octave up), its peak before the master, and when, s. */
export interface ReturnLayer {
  readonly voice: ReturnVoiceId;
  readonly rate: number;
  readonly gain: number;
  readonly delayS: number;
}

const L = (voice: ReturnVoiceId, gain: number, delayS = 0, rate = 1): ReturnLayer => ({
  voice,
  gain,
  delayS,
  rate,
});

/** The sounds, peaks before the master's 0.65. The thump takes the old one's place under the smack of a heavy blow. */
export const RETURN_SOUNDS = {
  return: [L('crack', 0.8)],
  perfect: [L('crack', 0.9)],
  struck: [L('bonk', 0.55)],
  thumpWeak: [L('thump', 1)],
  thumpBody: [L('thump', 0.8, 0, 1.12)],
  clang: [L('clang', 0.6)],
  /** The shield's last hit: the clang twice, the second higher. */
  shatter: [L('clang', 0.62), L('clang', 0.5, 0.05, 1.26)],
} as const satisfies Record<string, readonly ReturnLayer[]>;

/** The bell's runs over the band's chord: how many notes, how far apart, how loud, and the lowest note (MIDI). */
export const BELL_RUN = {
  chime: { notes: 4, gapS: 0.055, gain: 0.22, floor: 76, fromS: 0.04 },
  twinkle: { notes: 5, gapS: 0.07, gain: 0.1, floor: 88, fromS: 0.16 },
} as const;
