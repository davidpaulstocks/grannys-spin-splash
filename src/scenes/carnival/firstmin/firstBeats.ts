/** The beats after wave 1 of a first-ever player's Garden: the breather is a blink, so wave 2 follows the win at once. */

import { first10Pending } from '../first10/first10Gate';
import type { FlowBeats } from '../verb/simpleRules';
import { FIRST_BREATHER_MS } from './firstmin.data';
import { firstminOn } from './firstminRules';

export function firstBeats(
  placeId: string,
  inRound: number,
  round: number,
  beats: FlowBeats,
): FlowBeats {
  if (!firstminOn() || inRound !== 1 || round !== 0 || !first10Pending(placeId)) return beats;
  return { ...beats, breatherMs: Math.min(beats.breatherMs, FIRST_BREATHER_MS) };
}
