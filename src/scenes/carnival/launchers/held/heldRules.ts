/**
 * Health scaled to the launcher held, as pure rules (unit-tested in `tests/unit/oneGoal.test.ts`): three
 * rungs a world puts a stronger launcher in her hands sooner, so a hit on a villain counts as much as the
 * launcher a player used to hold there would have done, and a wave comes in groups of that launcher's size.
 */

import { RARITY_ORDER } from '../../../../entities/gun/gun.types';
import { LADDER } from '../../shop/launcherEconomy';
import { formationFor, type Formation } from '../../waves/formationRules';
import type { LauncherSpec } from '../launcher.types';
import { launcherDef } from '../launcherDefs';
import { burstCount, fanLandings, fanOffsets, launcherFor } from '../launcherRules';
import { VOLLEY } from '../payloads/payload.data';
import { volleyLandings } from '../payloads/volley';
import { BEFORE_RUNG, HELD } from './held.data';

/** The launcher a middling player used to hold at the villain of the world at journey index `world`. */
export function beforeLauncher(world: number): string {
  const i = Math.max(0, Math.min(BEFORE_RUNG.length - 1, Math.floor(world)));
  return LADDER[BEFORE_RUNG[i] ?? 0] ?? LADDER[0] ?? '';
}

/** Launcher `id` as it throws, or null for one not in the catalogue. */
export function specOf(id: string, pay = true): LauncherSpec | null {
  const gun = launcherDef(id);
  if (!gun) return null;
  const rarityRank = RARITY_ORDER.indexOf(gun.rarity);
  return launcherFor({ id: gun.id, rarityRank, powerRating: gun.powerRating }, pay);
}

/** How many bombs of one throw meet a villain's body (a splash never reaches him: `areaHit.ts`). */
export function boltsOnBoss(spec: LauncherSpec): number {
  const at = { x: 0, y: -HELD.throwPx };
  const up = -Math.PI / 2;
  const row =
    spec.id === 'volley'
      ? volleyLandings(at, up, spec.count ?? VOLLEY.countByStage[0] ?? 1)
      : fanLandings({ x: 0, y: 0 }, up, HELD.throwPx, fanOffsets(spec.fan, spec.fanStep));
  const on = row.filter((p) => Math.abs(p.x) <= HELD.bodyPx).length;
  return Math.max(1, on) * burstCount(spec, HELD.pull);
}

/** What a hit on the villain of `world` with launcher `held` is multiplied by. */
export function heldScale(world: number, held: string): number {
  const now = specOf(held);
  const was = specOf(beforeLauncher(world));
  if (!now || !was) return 1;
  return Math.min(HELD.max, Math.max(HELD.min, boltsOnBoss(was) / boltsOnBoss(now)));
}

/** The group a wave of `world` brings to a launcher that throws `f`: its own shape at the size it used to have there (a long line up the stage would not fit, so that is a crowd). */
export function heldFormation(f: Formation, world: number, portrait: boolean): Formation {
  const was = specOf(beforeLauncher(world));
  if (!was) return f;
  const size = formationFor(was.id, portrait).size;
  const long = f.shape === 'column' && size > 4;
  return { ...f, shape: long ? 'cluster' : f.shape, size };
}
