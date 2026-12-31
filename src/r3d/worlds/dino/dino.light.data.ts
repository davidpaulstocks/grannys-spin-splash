/** Dinosaur Valley's time of day: a long warm evening, with the river's glow coming up from the ground (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const DINO_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.66, y: 0.52, z: 0.62 },
    keyColour: 0xfff0d2,
    fill: 0xcfdcf6,
    rim: 0xffa86a,
    ground: 0xeab28e,
    fog: 0xf4d2b8,
    fogShare: 0.035,
    shadow: 0x4c3a56,
    inkLit: 0x4a2c40,
    inkDeep: 0x221d40,
  },
  stage: {
    sun: [1.05, 1.0, 0.94],
    sky: [1.02, 1.0, 0.97],
    haze: [0.97, 0.84, 0.78],
    shadow: [0.26, 0.17, 0.28],
    ray: [1.16, 0.98, 0.74],
  },
};
