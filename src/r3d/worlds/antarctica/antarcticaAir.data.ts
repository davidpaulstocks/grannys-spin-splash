/** The air of Antarctica's stage: the last of the sun low on the left, mist along the ice's edge, snow coming down. */

import type { AirSpec } from '../airSpec';

export const ANTARCTICA_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.76, 0.66],
    glow: { x: -0.5, y: 0.26, size: 0.7, alpha: 0.24, z: -2.05 },
    beams: [{ x: -0.7, w: 0.2, z: -1.0, a: 0.24, lean: 0.5 }],
    alpha: 0.14,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -1.9, h: 0.035, a: 0.34, speed: 0.006 },
      { z: -1.5, h: 0.022, a: 0.18, speed: -0.004 },
    ],
    colour: [0.9, 0.96, 1],
  },
  FLOATERS: {
    motes: { full: 14, low: 4, size: [3, 6] },
    petals: { full: 44, low: 16, size: [6, 12] },
    moteColour: [0.8, 1, 0.96],
    petalColours: [
      [1, 1, 1],
      [0.9, 0.96, 1],
    ],
  },
  SCREEN: {
    edge: 0.3,
    shade: [0.06, 0.1, 0.3],
    warm: [1, 0.8, 0.66],
    warmAmount: 0.05,
    coolAmount: 0.14,
    grain: 0.02,
  },
};
