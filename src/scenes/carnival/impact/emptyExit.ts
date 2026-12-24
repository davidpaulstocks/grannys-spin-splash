/**
 * The one rule of an emptied drop row (owner, 2026-12-24, with a screenshot of the Kitchen's chef-cat
 * singer standing under four emptied drops: "when you get them to 0 drips they shouldn't just stay
 * there... They should spin off stage or explode or something visually impressive and rewarding"):
 * every creature whose last drop empties leaves at once, in a dramatic exit. A drenched singer used to
 * pose for 6.5 s on the spot; it now whirls, corks or cartwheels off the stage. Pure, unit-tested.
 */

import { reactionFor } from '../reactions';
import { FLIGHT, type Quality, type Reaction } from '../reactions.data';
import type { TargetKind } from '../targets.data';
import { chooseExit } from './exitRules';

/** A drenched singer's exits: a whirl off the side, a cork straight up, a cartwheel that bounces once. */
export const SINGER_EXITS: readonly Reaction[] = ['spinfly', 'popup', 'fling'];

/** A singer's exit, never `last` twice running (`r` is a 0..1 roll). */
export function singerExit(last: Reaction | null, r: number): Reaction {
  const pool = SINGER_EXITS.filter((e) => e !== last);
  return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))] ?? 'spinfly';
}

/** The exit a creature of `kind` takes the moment its row empties (quality `q`; `last` exit, roll `r`). */
export function emptyExit(
  kind: TargetKind,
  q: Quality,
  last: Reaction | null,
  r: number,
): Reaction {
  if (kind === 'singer') return singerExit(last, r);
  return chooseExit(kind, q === 'bullseye', last, r) ?? reactionFor(kind, q);
}

/** True for an exit in which the body flies right off the stage (the rest swell or sag away in a moment). */
export function fliesOff(e: Reaction): boolean {
  return e in FLIGHT;
}
