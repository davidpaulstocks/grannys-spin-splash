/** The Car's row in `light/lightRows.data.ts`: late in the afternoon of a long drive, honey sun through the windscreen, cool blue shade under the seats. */

import type { LightRow } from '../../light/lightRows.data';

export const CAR_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: 0.5, y: 0.7, z: 0.58 },
    keyColour: 0xffedc4,
    fill: 0xcfd6ff,
    rim: 0xffc87a,
    ground: 0xb8a6c4,
    fog: 0xf6dcb8,
    fogShare: 0.02,
    shadow: 0x4a3f6a,
    inkLit: 0x5a2f42,
    inkDeep: 0x232046,
  },
  stage: {
    sun: [1.05, 0.98, 0.88],
    sky: [1.04, 0.99, 0.9],
    haze: [0.98, 0.88, 0.76],
    shadow: [0.2, 0.17, 0.33],
    ray: [1.1, 0.9, 0.58],
  },
};
