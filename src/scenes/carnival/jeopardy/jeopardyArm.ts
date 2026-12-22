/** The `jeop` factor (hearts, knock-outs, heart balloons): on for a bare `?verb=carnival` link, `?arm=jeop:off` for today's coin losses. */

import { btOn } from '../../../systems/btFactors';

/** Whether this player has jeopardy. */
export function jeopOn(): boolean {
  return btOn('jeop');
}
