/** The Jungle's time of day: morning, a warm sun from the upper left and green light thrown back from the leaves (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const JUNGLE_LIGHT: LightRow = {
  time: 'morning',
  near: {
    key: { x: -0.58, y: 0.62, z: 0.6 },
    keyColour: 0xfff4d8,
    fill: 0xd2ecdf,
    rim: 0xfff0a0,
    ground: 0xb4d694,
    fog: 0xd6f2cc,
    fogShare: 0.03,
    shadow: 0x24503f,
    inkLit: 0x2c3a44,
    inkDeep: 0x1b2238,
  },
  stage: {
    sun: [1.04, 1.02, 0.98],
    sky: [1.02, 1.03, 0.98],
    haze: [0.84, 0.96, 0.8],
    shadow: [0.06, 0.24, 0.2],
    ray: [1.12, 1.08, 0.74],
  },
};
