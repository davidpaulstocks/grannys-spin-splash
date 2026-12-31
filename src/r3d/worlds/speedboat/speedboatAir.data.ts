/** The air of the Speedboat's stage: a low gold sun ahead, haze on the horizon, spray blowing past. */

import type { AirSpec } from '../airSpec';

export const SPEEDBOAT_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.8, 0.5],
    glow: { x: -0.1, y: 0.3, size: 0.8, alpha: 0.34, z: -2.05 },
    beams: [
      { x: -0.8, w: 0.18, z: -0.9, a: 0.4, lean: 0.6 },
      { x: -0.36, w: 0.12, z: -0.7, a: 0.28, lean: 0.55 },
    ],
    alpha: 0.24,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [{ z: -3.4, h: 0.03, a: 0.3, speed: 0.004 }],
    colour: [1, 0.88, 0.76],
  },
  FLOATERS: {
    motes: { full: 40, low: 12, size: [3, 8] },
    petals: { full: 0, low: 0, size: [9, 15] },
    moteColour: [0.94, 1, 1],
    petalColours: [[1, 1, 0.96]],
  },
  SCREEN: {
    edge: 0.3,
    shade: [0.12, 0.1, 0.26],
    warm: [1, 0.8, 0.5],
    warmAmount: 0.1,
    coolAmount: 0.1,
    grain: 0.02,
  },
};
