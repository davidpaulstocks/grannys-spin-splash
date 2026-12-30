/**
 * The show of a hit on a target: flash, shockwave, spray off it, camera nudge and the chain's number. Its
 * sound is the hit's own layered impact, played by `CarnivalAudio.hitTarget` (`hitsound/`): the low
 * "skin" thud that was here could not be heard on a laptop's or a phone's speaker.
 */

import { lowFeel } from '../../../systems/feelTier';
import { COLOUR } from '../../../utils/colour';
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
  // The count of hits close in time steps aside for the splash chain's own count, and when the screen is kept simple.
  if (chain >= CHAIN_POP_FROM && !chainOn() && !simpleOn())
    fx.float(
      px,
      py - CHAIN_POP_LIFT_PX,
      `x${chain}`,
      chain >= CHAIN_POP_BIG_FROM ? CHAIN_BIG_COLOUR : CHAIN_COLOUR,
      chain >= CHAIN_POP_BIG_FROM,
    );
  return hitStopMs(strength, lowFeel());
}
