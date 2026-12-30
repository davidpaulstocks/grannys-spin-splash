/** The Bowling Alley's time of day: its row of `light/lightRows.data.ts`, in a file of its own because every place's light is known from the start. */

import type { LightRow } from '../../light/lightRows.data';

/** The alley at league night: the lamps are warm, the neon pink and mint. */
export const BOWLING_LIGHT: LightRow = {
  time: 'night',
  near: {
    key: { x: -0.4, y: 0.8, z: 0.55 },
    keyColour: 0xffe9c8,
    fill: 0xc4e4ee,
    rim: 0xff9cc4,
    ground: 0xd9a468,
    fog: 0x5f9aa0,
    fogShare: 0.04,
    shadow: 0x2c3558,
    inkLit: 0x4c2c4a,
    inkDeep: 0x1d1c40,
  },
  stage: {
    sun: [1.02, 0.97, 0.93],
    sky: [1, 0.98, 1],
    haze: [0.42, 0.6, 0.62],
    shadow: [0.13, 0.12, 0.26],
    ray: [1.1, 0.85, 0.7],
  },
};
