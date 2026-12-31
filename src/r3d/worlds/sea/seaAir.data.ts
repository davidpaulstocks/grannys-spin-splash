/** The air of the stage Under the Sea is water: shafts of light standing down from the surface, blue haze over the floor, plankton and small bubbles drifting. */

import type { AirSpec } from '../airSpec';

export const SEA_AIR: AirSpec = {
  SUN: {
    colour: [0.78, 0.97, 1],
    glow: { x: -0.08, y: 0.62, size: 0.95, alpha: 0.5, z: -2.1 },
    beams: [
      { x: -0.62, w: 0.13, z: -1.2, a: 0.8, lean: 0.2 },
      { x: -0.3, w: 0.2, z: -1.6, a: 0.9, lean: 0.12 },
      { x: 0.06, w: 0.11, z: -0.9, a: 0.62, lean: 0.06 },
      { x: 0.3, w: 0.22, z: -1.5, a: 0.8, lean: -0.05 },
      { x: 0.66, w: 0.12, z: -1.05, a: 0.66, lean: -0.13 },
    ],
    alpha: 0.72,
    topShare: 0.94,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -2.2, h: 0.09, a: 0.62, speed: 0.004 },
      { z: -1.3, h: 0.04, a: 0.26, speed: -0.003 },
    ],
    colour: [0.42, 0.78, 0.96],
  },
  FLOATERS: {
    motes: { full: 46, low: 14, size: [3, 9] },
    petals: { full: 0, low: 0, size: [6, 10] },
    moteColour: [0.86, 1, 0.98],
    petalColours: [[0.7, 0.95, 0.9]],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.02, 0.1, 0.28],
    warm: [0.72, 0.97, 1],
    warmAmount: 0.12,
    coolAmount: 0.16,
    grain: 0.015,
  },
};
