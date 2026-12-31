/** Antarctica's time of day: the long blue dusk, a last low sun behind on the left, the snow's cold light from below and the hut's lamps (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const ANTARCTICA_LIGHT: LightRow = {
  time: 'dusk',
  near: {
    key: { x: -0.5, y: 0.66, z: 0.62 },
    keyColour: 0xfff0dc,
    fill: 0xb9d4ff,
    rim: 0x8dffd2,
    ground: 0x9fc4ec,
    fog: 0xbcd6f4,
    fogShare: 0.02,
    shadow: 0x33457e,
    inkLit: 0x2c2f5c,
    inkDeep: 0x181a3a,
  },
  stage: {
    sun: [1.0, 0.99, 1.02],
    sky: [0.98, 0.98, 1.02],
    haze: [0.78, 0.86, 1.0],
    shadow: [0.14, 0.24, 0.48],
    ray: [0.7, 1.0, 0.9],
  },
};
