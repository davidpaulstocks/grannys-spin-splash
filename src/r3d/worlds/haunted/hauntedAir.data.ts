/** The air of the Haunted House: pale moonbeams from the window at the far end, a low mist along the floor, dust that glints as it falls. */

import type { AirSpec } from '../airSpec';

export const HAUNTED_AIR: AirSpec = {
  SUN: {
    colour: [0.72, 0.94, 1],
    glow: { x: 0, y: 0.62, size: 0.8, alpha: 0.26, z: -1.9 },
    beams: [
      { x: -0.12, w: 0.16, z: -1.7, a: 0.9, lean: -0.24 },
      { x: 0.02, w: 0.18, z: -1.4, a: 0.8, lean: 0.06 },
      { x: 0.16, w: 0.16, z: -1.7, a: 0.9, lean: 0.3 },
    ],
    alpha: 0.5,
    topShare: 0.74,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -1.95, h: 0.05, a: 0.34, speed: 0.004 },
      { z: -1.05, h: 0.035, a: 0.2, speed: -0.006 },
    ],
    colour: [0.78, 0.9, 0.98],
  },
  FLOATERS: {
    motes: { full: 34, low: 11, size: [3, 7] },
    petals: { full: 5, low: 2, size: [5, 8] },
    moteColour: [0.86, 1, 0.94],
    petalColours: [
      [0.62, 0.98, 0.8],
      [0.78, 0.66, 1],
      [1, 0.86, 0.56],
    ],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.08, 0.06, 0.2],
    warm: [1, 0.82, 0.56],
    warmAmount: 0.1,
    coolAmount: 0.17,
    grain: 0.018,
  },
};
