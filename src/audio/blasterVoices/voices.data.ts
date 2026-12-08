/**
 * The twelve voices a blaster can have, one per sound family (voiceFamilies.ts says who has which).
 * Each is a spray (the continuous sound while the water is on) and a blast (the tap's one-shot) in
 * the same character, made of shaped noise and a little pitch so it costs no download. They are
 * toy super-soakers: soft-edged and pleasant, never harsh. The `level` of each is set so every
 * family measures within a fifth of the plain water voice (`window.__renderBlasterVoices()`).
 */

import type { BlasterVoice, VoiceFamilyId } from './voices.types';
import { DEEP_VOICES } from './voices.deep.data';

type BrightFamily = Exclude<VoiceFamilyId, keyof typeof DEEP_VOICES>;

/** The spray's loudness at level 1, and the blast's: the plain water voice as it was before blasters had voices. */
export const SPRAY_BASE_LEVEL = 0.065;
export const BLAST_BASE_LEVEL = 0.18;

/** The first six voices: the plain jet and the light, bright ones. */
export const BRIGHT_VOICES: Readonly<Record<BrightFamily, BlasterVoice>> = {
  // The plain jet: exactly the hiss the game always had.
  water: {
    spray: {
      noise: 'white',
      highpassHz: 900,
      centreHz: 3200,
      q: 0.6,
      wobbleHz: 7,
      wobbleDepthHz: 500,
      level: 1,
    },
    blast: {
      noise: 'white',
      fromHz: 2600,
      toHz: 1100,
      q: 1.2,
      seconds: 0.14,
      attack: 0.006,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      level: 1,
    },
  },
  // Bubbles pop at random.
  bubbles: {
    spray: {
      noise: 'pink',
      highpassHz: 400,
      centreHz: 1300,
      q: 1.4,
      wobbleHz: 5,
      wobbleDepthHz: 400,
      pulse: { kind: 'random', hz: 11, depth: 0.85 },
      level: 2.57,
    },
    blast: {
      noise: 'pink',
      fromHz: 900,
      toHz: 1500,
      q: 2,
      seconds: 0.07,
      attack: 0.004,
      grains: 3,
      gapSeconds: 0.05,
      climb: 1.15,
      tone: { type: 'sine', fromHz: 420, toHz: 900, level: 0.6 },
      level: 0.34,
    },
  },
  // Slime glugs, low and thick.
  glug: {
    spray: {
      noise: 'brown',
      highpassHz: 120,
      centreHz: 420,
      q: 2,
      wobbleHz: 2.5,
      wobbleDepthHz: 150,
      pulse: { kind: 'random', hz: 5, depth: 0.8 },
      level: 2.1,
    },
    blast: {
      noise: 'brown',
      fromHz: 340,
      toHz: 150,
      q: 2,
      seconds: 0.2,
      attack: 0.012,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      tone: { type: 'sine', fromHz: 200, toHz: 90, level: 0.5 },
      level: 0.42,
    },
  },
  // Ice and crystals tinkle, high and light.
  tinkle: {
    spray: {
      noise: 'white',
      highpassHz: 3500,
      centreHz: 7000,
      q: 3,
      wobbleHz: 9,
      wobbleDepthHz: 1500,
      pulse: { kind: 'random', hz: 22, depth: 0.8 },
      level: 1.97,
    },
    blast: {
      noise: 'white',
      fromHz: 6500,
      toHz: 6500,
      q: 4,
      seconds: 0.05,
      attack: 0.002,
      grains: 4,
      gapSeconds: 0.035,
      climb: 1.12,
      tone: { type: 'sine', fromHz: 3200, toHz: 3200, level: 0.35 },
      level: 0.53,
    },
  },
  // Rainbows, glitter and stars shimmer upward.
  sparkle: {
    spray: {
      noise: 'white',
      highpassHz: 2000,
      centreHz: 5000,
      q: 1.5,
      wobbleHz: 0.9,
      wobbleDepthHz: 2000,
      wobbleShape: 'sawtooth',
      pulse: { kind: 'random', hz: 30, depth: 0.6 },
      level: 1.49,
    },
    blast: {
      noise: 'white',
      fromHz: 4200,
      toHz: 4200,
      q: 3,
      seconds: 0.06,
      attack: 0.003,
      grains: 5,
      gapSeconds: 0.04,
      climb: 1.18,
      tone: { type: 'triangle', fromHz: 1800, toHz: 1800, level: 0.3 },
      level: 0.59,
    },
  },
  // Lightning crackles.
  crackle: {
    spray: {
      noise: 'white',
      highpassHz: 1500,
      centreHz: 4500,
      q: 0.8,
      wobbleHz: 13,
      wobbleDepthHz: 1200,
      pulse: { kind: 'random', hz: 24, depth: 0.95 },
      level: 1.57,
    },
    blast: {
      noise: 'white',
      fromHz: 3600,
      toHz: 2400,
      q: 1,
      seconds: 0.035,
      attack: 0.002,
      grains: 5,
      gapSeconds: 0.022,
      climb: 0.95,
      level: 0.64,
    },
  },
};

export const VOICES: Readonly<Record<VoiceFamilyId, BlasterVoice>> = {
  ...BRIGHT_VOICES,
  ...DEEP_VOICES,
};

/** Every family, in the order the listening page plays them. */
export const VOICE_FAMILY_IDS = Object.keys(VOICES) as VoiceFamilyId[];
