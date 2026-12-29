/** What a gang place's filler may draw (kept apart from `gangRules.ts`, which the target table itself imports). */

import { TARGET_DEFS, type TargetDef } from '../targets.data';
import type { PoolView } from '../waves/wavePools';
import { GARDEN_EARLY, GARDEN_LOOT } from './gang.data';
import { GANG_TARGETS } from './gangDefs';
import { gangFor } from './gangSwitch';

/** The defs a gang place's filler may draw now (the gang and its loot), or null for a place with no gang. */
export function gangFiller(
  placeId: string,
  inRound: number,
  view: PoolView,
  early: boolean,
  on: boolean = gangFor(placeId),
): TargetDef[] | null {
  if (!on) return null;
  const loot = TARGET_DEFS.filter((d) => GARDEN_LOOT.includes(d.id));
  return [...GANG_TARGETS.filter((d) => d.weight > 0), ...loot].filter(
    (d) =>
      (early ? GARDEN_EARLY.includes(d.id) : d.minWave <= inRound) &&
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
}
