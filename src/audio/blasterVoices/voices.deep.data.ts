/**
 * The second half of the voices (voices.data.ts has the first): the low, rumbling and moving
 * ones. Levels are set by `window.__renderBlasterVoices()`, as there.
 */

import type { BlasterVoice } from './voices.types';

export const DEEP_VOICES = {
  // Flame roars softly.
  roar: {
    spray: {
      noise: 'brown',
      highpassHz: 80,
      centreHz: 700,
      q: 0.7,
      wobbleHz: 3.5,
      wobbleDepthHz: 200,
      pulse: { kind: 'steady', hz: 4, depth: 0.35 },
      level: 1.33,
    },
    blast: {
      noise: 'brown',
      fromHz: 900,
      toHz: 350,
      q: 0.8,
      seconds: 0.3,
      attack: 0.03,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      level: 0.71,
    },
  },
  // Lava, cannonballs and avalanches: thick and low.
  heavy: {
    spray: {
      noise: 'brown',
      highpassHz: 60,
      centreHz: 300,
      q: 1.2,
      wobbleHz: 1.5,
      wobbleDepthHz: 100,
      pulse: { kind: 'random', hz: 6, depth: 0.7 },
      level: 1.48,
    },
    blast: {
      noise: 'brown',
      fromHz: 260,
      toHz: 100,
      q: 1.2,
      seconds: 0.25,
      attack: 0.01,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      tone: { type: 'sine', fromHz: 120, toHz: 55, level: 0.7 },
      level: 0.31,
    },
  },
  // Tornadoes and vortexes whoosh in a slow cycle.
  whoosh: {
    spray: {
      noise: 'pink',
      highpassHz: 300,
      centreHz: 1800,
      q: 1.1,
      wobbleHz: 0.35,
      wobbleDepthHz: 1200,
      pulse: { kind: 'steady', hz: 0.35, depth: 0.5 },
      level: 1.83,
    },
    blast: {
      noise: 'pink',
      fromHz: 600,
      toHz: 2400,
      q: 1,
      seconds: 0.35,
      attack: 0.15,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      level: 0.63,
    },
  },
  // Lasers hum.
  hum: {
    spray: {
      noise: 'white',
      highpassHz: 800,
      centreHz: 2600,
      q: 0.8,
      wobbleHz: 4,
      wobbleDepthHz: 300,
      hum: { type: 'triangle', hz: 330, level: 0.5, vibratoHz: 5, vibratoDepthHz: 6 },
      level: 0.74,
    },
    blast: {
      noise: 'white',
      fromHz: 2800,
      toHz: 1400,
      q: 2,
      seconds: 0.22,
      attack: 0.004,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      tone: { type: 'sine', fromHz: 300, toHz: 900, level: 1.2 },
      level: 0.2,
    },
  },
  // Sprinklers tick in time with the band.
  sprinkler: {
    spray: {
      noise: 'white',
      highpassHz: 1200,
      centreHz: 3600,
      q: 0.9,
      wobbleHz: 0,
      wobbleDepthHz: 0,
      pulse: { kind: 'beat', hz: 2, depth: 0.85, shape: 'square' },
      level: 1.53,
    },
    blast: {
      noise: 'white',
      fromHz: 3600,
      toHz: 3000,
      q: 1.5,
      seconds: 0.03,
      attack: 0.002,
      grains: 3,
      gapSeconds: 0.06,
      climb: 1,
      level: 1.07,
    },
  },
  // Kettles and steam trains: a soft psst.
  steam: {
    spray: {
      noise: 'white',
      highpassHz: 2500,
      centreHz: 5200,
      q: 0.5,
      wobbleHz: 2,
      wobbleDepthHz: 600,
      pulse: { kind: 'steady', hz: 1.5, depth: 0.25 },
      level: 0.83,
    },
    blast: {
      noise: 'white',
      fromHz: 5000,
      toHz: 3500,
      q: 0.6,
      seconds: 0.3,
      attack: 0.08,
      grains: 1,
      gapSeconds: 0,
      climb: 1,
      level: 0.41,
    },
  },
} as const satisfies Readonly<Record<string, BlasterVoice>>;
