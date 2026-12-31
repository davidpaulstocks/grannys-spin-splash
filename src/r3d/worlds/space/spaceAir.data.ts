/** The "air" of the moon base: there is none, so the light is hard and clean; blue Earthlight over the hills, moon dust that rises and never quite comes down, a violet edge to the screen. */

import type { AirSpec } from '../airSpec';

export const SPACE_AIR: AirSpec = {
  SUN: {
    colour: [0.52, 0.8, 1],
    glow: { x: -0.12, y: 0.24, size: 0.7, alpha: 0.42, z: -2.45 },
    beams: [
      { x: -0.5, w: 0.1, z: -1.5, a: 0.3, lean: 0.5 },
      { x: 0.2, w: 0.14, z: -1.7, a: 0.26, lean: -0.3 },
    ],
    alpha: 0.5,
    topShare: 0.7,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -2.1, h: 0.03, a: 0.34, speed: 0.003 },
      { z: -1.2, h: 0.022, a: 0.18, speed: -0.004 },
    ],
    colour: [0.7, 0.66, 1],
  },
  FLOATERS: {
    motes: { full: 52, low: 16, size: [3, 8] },
    petals: { full: 0, low: 0, size: [6, 10] },
    moteColour: [0.92, 0.88, 1],
    petalColours: [[0.8, 0.8, 1]],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.06, 0.03, 0.24],
    warm: [0.8, 0.9, 1],
    warmAmount: 0.08,
    coolAmount: 0.18,
    grain: 0.015,
  },
};
