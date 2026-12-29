/** What a gang place's filler may draw (kept apart from `gangRules.ts`, which the target table itself imports). */

import { TARGET_DEFS, type TargetDef } from '../targets.data';
import type { PoolView } from '../waves/wavePools';
import { GANG_TARGETS } from './gangDefs';
import { gangSetOf } from './gangRules';
import { gangFor } from './gangSwitch';

/** The defs a gang place's filler may draw now (the gang and its loot), or null for a place with no gang. */
export function gangFiller(
  placeId: string,
  inRound: number,
  view: PoolView,
  early: boolean,
  on: boolean = gangFor(placeId),
): TargetDef[] | null {
  const set = gangSetOf(placeId);
  if (!on || !set) return null;
  const own = new Set(set.members.map((m) => m.id));
  const loot = TARGET_DEFS.filter((d) => set.loot.includes(d.id));
  return [...GANG_TARGETS.filter((d) => d.weight > 0 && own.has(d.id)), ...loot].filter(
    (d) =>
      (early ? set.early.includes(d.id) : d.minWave <= inRound) &&
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
}
