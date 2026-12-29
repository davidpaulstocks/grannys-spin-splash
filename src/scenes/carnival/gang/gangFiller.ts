/** What a gang place's filler may draw (kept apart from `gangRules.ts`, which the target table itself imports). */

import { TARGET_DEFS, type TargetDef } from '../targets.data';
import type { PoolView } from '../waves/wavePools';
import { rowOf } from '../worlds/gangRows';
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
  const row = on ? rowOf(placeId) : undefined;
  if (!row) return null;
  const loot = TARGET_DEFS.filter((d) => row.loot.includes(d.id));
  const mine = GANG_TARGETS.filter((d) => row.members.some((m) => m.id === d.id));
  return [...mine.filter((d) => d.weight > 0), ...loot].filter(
    (d) =>
      (early ? row.early.includes(d.id) : d.minWave <= inRound) &&
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
}
