/** When each picture of a baked turn shows (pure, unit-tested). */

import { PORTRAIT as P } from './creatures.data';

/** Which of the baked turns shows at `ms`: there and back, slowing at the ends. */
export const portraitFrame = (ms: number, phase: number): number =>
  Math.round((P.frames - 1) * (0.5 + 0.5 * Math.sin(((ms / 1000) * P.hz + phase) * Math.PI * 2)));
