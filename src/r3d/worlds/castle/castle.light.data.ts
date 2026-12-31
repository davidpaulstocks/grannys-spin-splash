/** The Castle's time of day: cool window light from the left across a hall lit by torches (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const CASTLE_LIGHT: LightRow = {
  time: 'dusk',
  near: {
    key: { x: -0.6, y: 0.58, z: 0.62 },
    keyColour: 0xfdf6ff,
    fill: 0xcbd6f6,
    rim: 0xffb065,
    ground: 0xe2b9b0,
    fog: 0xd8c9e0,
    fogShare: 0.03,
    shadow: 0x3d3560,
    inkLit: 0x3a2c4e,
    inkDeep: 0x1f2138,
  },
  stage: {
    sun: [1.03, 1.0, 1.02],
    sky: [1, 1, 1],
    haze: [0.72, 0.68, 0.84],
    shadow: [0.17, 0.13, 0.3],
    ray: [0.92, 1.0, 1.18],
  },
};
