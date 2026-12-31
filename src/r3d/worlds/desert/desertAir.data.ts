/** The air of the Desert's stage: a red sun low on the dunes, long rose-gold beams, sand on the wind. */

import type { AirSpec } from '../airSpec';

export const DESERT_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.72, 0.46],
    glow: { x: -0.28, y: 0.44, size: 0.9, alpha: 0.5, z: -2.1 },
    beams: [
      { x: -0.5, w: 0.2, z: -0.95, a: 0.6, lean: 0.5 },
      { x: -0.12, w: 0.13, z: -0.6, a: 0.45, lean: 0.46 },
      { x: 0.36, w: 0.2, z: -0.8, a: 0.4, lean: 0.44 },
    ],
    alpha: 0.55,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -2.3, h: 0.04, a: 0.45, speed: 0.008 },
      { z: -1.1, h: 0.026, a: 0.24, speed: -0.006 },
    ],
    colour: [1, 0.82, 0.68],
  },
  FLOATERS: {
    motes: { full: 34, low: 10, size: [3, 7] },
    petals: { full: 7, low: 2, size: [4, 7] },
    moteColour: [1, 0.86, 0.58],
    petalColours: [
      [0.98, 0.8, 0.5],
      [0.94, 0.66, 0.46],
    ],
  },
  SCREEN: {
    edge: 0.42,
    shade: [0.2, 0.07, 0.24],
    warm: [1, 0.7, 0.5],
    warmAmount: 0.14,
    coolAmount: 0.14,
    grain: 0.02,
  },
};
