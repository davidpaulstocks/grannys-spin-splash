/**
 * Every place that stands in 3D besides the Garden: one row each, naming the data it replaces (see `overlay.ts`).
 * To add a world: write its row in `<id>/<id>.data.ts`, add it here, and add its id to `LIGHT_ROWS` (already there for the planned ones).
 */

import { FUNFAIR_ROW } from './funfair/funfair.data';
import type { Overlay } from './overlay';

/** The kill switch: false and only the Garden has a stage (the others play as the painted pictures). `?stageworlds=0` in a test-link build does the same. */
export const STAGE_WORLDS_ON = true;
export const STAGE_WORLDS_PARAM = 'stageworlds';

export const STAGE_WORLDS: Readonly<Record<string, Overlay>> = {
  funfair: FUNFAIR_ROW,
};
