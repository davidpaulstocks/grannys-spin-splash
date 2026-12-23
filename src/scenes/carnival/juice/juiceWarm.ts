/** The chain counter's extra colours (`juiceRules.linkCss`), for the warm-up to draw ahead: with the juice on, an "x5" in blue must not be drawn in the chain's own frame. */

import { LINK_CSS } from './juice.data';
import { juiceOn } from './juiceArm';

const COUNT_CHARS = 'x0123456789';

/** [colour, characters] the warm-up should bake for the juice's counters (none with the juice off). */
export function juiceWordSets(): (readonly [string, string])[] {
  return juiceOn() ? LINK_CSS.map((c) => [c, COUNT_CHARS] as const) : [];
}
