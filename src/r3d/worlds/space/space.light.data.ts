/** The light at the moon base: a hard white sun from the upper left, blue Earthlight filling the shade and a pink edge from the nebula (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const SPACE_LIGHT: LightRow = {
  time: 'night',
  near: {
    key: { x: -0.5, y: 0.72, z: 0.6 },
    keyColour: 0xfffaf0,
    fill: 0xb6c4ff,
    rim: 0xff9ff0,
    ground: 0xb8a8ea,
    fog: 0x4a3f96,
    fogShare: 0.03,
    shadow: 0x2a2468,
    inkLit: 0x2a2258,
    inkDeep: 0x130f36,
  },
  stage: {
    sun: [1.0, 0.98, 1.06],
    sky: [1, 1, 1],
    haze: [0.38, 0.32, 0.72],
    shadow: [0.08, 0.05, 0.26],
    ray: [0.7, 0.86, 1.2],
  },
};
