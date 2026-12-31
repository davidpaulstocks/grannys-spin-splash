/** The Haunted House's time of day: blue-green moonlight through the great window, warm where a candle stands (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const HAUNTED_LIGHT: LightRow = {
  time: 'dusk',
  near: {
    key: { x: 0.42, y: 0.62, z: 0.66 },
    keyColour: 0xfff4ea,
    fill: 0xc4cef8,
    rim: 0x9ff2e2,
    ground: 0xcdb6ea,
    fog: 0xbfb4e2,
    fogShare: 0.03,
    shadow: 0x342a5c,
    inkLit: 0x36284e,
    inkDeep: 0x1f2138,
  },
  stage: {
    sun: [0.98, 1.0, 1.08],
    sky: [1, 1, 1],
    haze: [0.6, 0.62, 0.86],
    shadow: [0.14, 0.11, 0.3],
    ray: [0.8, 1.02, 1.2],
  },
};
