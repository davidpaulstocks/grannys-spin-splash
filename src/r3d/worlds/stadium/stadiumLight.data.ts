/** The Football Stadium's time of day: the last gold of the evening from the left, the lamps already lit (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const STADIUM_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.66, y: 0.56, z: 0.62 },
    keyColour: 0xffefd0,
    fill: 0xcfdcff,
    rim: 0xffc98a,
    ground: 0xa9cf8f,
    fog: 0xf0d2b0,
    fogShare: 0.03,
    shadow: 0x2c4466,
    inkLit: 0x54304c,
    inkDeep: 0x201d48,
  },
  stage: {
    sun: [1.05, 1.0, 0.92],
    sky: [1.03, 0.98, 0.95],
    haze: [0.97, 0.86, 0.75],
    shadow: [0.1, 0.18, 0.28],
    ray: [1.15, 1.0, 0.8],
  },
};
