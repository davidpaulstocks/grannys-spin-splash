/** The old fun things a Garden wave may draw beside the gang (pure over the table). */

import { TARGET_DEFS, type TargetDef } from '../targets.data';
import { SPECTACLE } from './spectacle.data';
import { spectacleFor } from './spectacleRules';

/** The gang members that fly: their swap flies too. */
const FLY_FUN: ReadonlySet<string> = new Set(['gang_crowling', 'gang_magpie', 'gang_wasp']);
const FLY_MOVES: readonly string[] = [
  'arc',
  'zigzag',
  'rise',
  'drift',
  'ghost',
  'orbit',
  'sway',
  'hover',
];

/** One-hit plain, treat and baddie defs of the fun list that may be drawn at wave `inRound` (the opening ones only while `early`). */
export function funFodder(placeId: string, early: boolean, inRound: number): TargetDef[] {
  if (!spectacleFor(placeId)) return [];
  const ids = early ? SPECTACLE.fun.early : SPECTACLE.fun.ids;
  return TARGET_DEFS.filter(
    (d) =>
      ids.includes(d.id) &&
      d.hp <= 1 &&
      d.kind !== 'thief' &&
      d.kind !== 'blocker' &&
      (early || d.minWave <= inRound),
  );
}

/**
 * A themed wave's draw `id`, now and then one of the fun things instead (the share in `SPECTACLE.fun`); only a gang
 * member is swapped (loot stays), and a flying one is swapped for something that flies.
 */
export function funSwap(id: string, placeId: string, inRound: number, rng: () => number): string {
  if (!id.startsWith('gang_') || !spectacleFor(placeId) || rng() >= SPECTACLE.fun.share) return id;
  const fun = funFodder(placeId, false, inRound);
  const flies = FLY_FUN.has(id) ? fun.filter((d) => FLY_MOVES.includes(d.behaviour)) : fun;
  const from = flies.length > 0 ? flies : fun;
  return from[Math.floor(rng() * from.length)]?.id ?? id;
}
