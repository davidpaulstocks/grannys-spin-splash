/** The air of the Pirate Ship's stage: late gold light from low on the right, sea haze on the horizon, spray and dust in the beams. */

import type { AirSpec } from '../airSpec';

export const SHIP_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.74, 0.48],
    glow: { x: 0.62, y: 0.36, size: 0.8, alpha: 0.32, z: -2.05 },
    beams: [
      { x: 0.72, w: 0.2, z: -0.9, a: 0.55, lean: -0.6 },
      { x: 0.36, w: 0.13, z: -0.7, a: 0.36, lean: -0.55 },
    ],
    alpha: 0.32,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: { cards: [], colour: [1, 0.94, 0.84] },
  FLOATERS: {
    motes: { full: 32, low: 9, size: [3, 7] },
    petals: { full: 0, low: 0, size: [9, 15] },
    moteColour: [1, 0.94, 0.76],
    petalColours: [[1, 1, 0.96]],
  },
  SCREEN: {
    edge: 0.36,
    shade: [0.18, 0.1, 0.24],
    warm: [1, 0.76, 0.42],
    warmAmount: 0.1,
    coolAmount: 0.1,
    grain: 0.02,
  },
};
