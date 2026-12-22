/** The show of a hit on a target: flash, shockwave, spray off it, camera nudge, a thud and the chain's number. */

import { waterSound } from '../../../audio/WaterSound';
import { LOW_POWER } from '../../../config';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { CHAIN_POP_FROM, CHAIN_POP_BIG_FROM, IMPACT_TINT } from './impact.data';
import { hitStopMs } from './impactRules';
import { chainOn, simpleOn } from '../verb/verbArms';

const CHAIN_COLOUR = '#FF6BA8';
const CHAIN_BIG_COLOUR = '#FFC93C';
const CHAIN_POP_LIFT_PX = 38;
/** Shows a hit at (px, py) of `strength` (the bomb flew along (dx, dy)); returns the hit-stop to take, ms. */
export function showImpact(
  fx: CarnivalFx,
  px: number,
  py: number,
  dx: number,
  dy: number,
  strength: number,
  chain: number,
  bullseye: boolean,
): number {
  fx.impact.hit(px, py, dx, dy, strength, bullseye ? COLOUR.sunnyGold : IMPACT_TINT);
  waterSound.impact(
    bullseye ? 'glass' : 'skin',
    Math.max(-1, Math.min(1, ((px - view.left) / view.width) * 2 - 1)),
    Math.min(1, strength / 2),
  );
  // The count of hits close in time steps aside for the splash chain's own count, and when the screen is kept simple.
  if (chain >= CHAIN_POP_FROM && !chainOn() && !simpleOn())
    fx.float(
      px,
      py - CHAIN_POP_LIFT_PX,
      `x${chain}`,
      chain >= CHAIN_POP_BIG_FROM ? CHAIN_BIG_COLOUR : CHAIN_COLOUR,
      chain >= CHAIN_POP_BIG_FROM,
    );
  return hitStopMs(strength, LOW_POWER);
}
