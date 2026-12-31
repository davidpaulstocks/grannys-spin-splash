/** The air of the Beach's stage: high summer, the sun up on the left, sea glitter, a little blown sand and spray. */

import type { AirSpec } from '../airSpec';

export const BEACH_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.95, 0.76],
    glow: { x: -0.55, y: 0.46, size: 0.8, alpha: 0.3, z: -2.05 },
    beams: [
      { x: -0.85, w: 0.2, z: -0.9, a: 0.5, lean: 0.6 },
      { x: -0.4, w: 0.13, z: -0.7, a: 0.34, lean: 0.55 },
    ],
    alpha: 0.3,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -3.4, h: 0.03, a: 0.3, speed: 0.002 },
    ],
    colour: [0.95, 0.99, 1],
  },
  FLOATERS: {
    motes: { full: 34, low: 10, size: [3, 7] },
    petals: { full: 0, low: 0, size: [9, 15] },
    moteColour: [1, 0.98, 0.88],
    petalColours: [[1, 1, 0.96]],
  },
  SCREEN: {
    edge: 0.3,
    shade: [0.1, 0.16, 0.26],
    warm: [1, 0.86, 0.56],
    warmAmount: 0.08,
    coolAmount: 0.1,
    grain: 0.02,
  },
};
