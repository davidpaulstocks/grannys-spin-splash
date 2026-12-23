/**
 * Every launcher of the catalogue as the blaster definition the Carnival's code reads (how it shoots,
 * its colours, its pictures): the 78 that were blasters keep their own mechanics and pictures and take
 * the catalogue's name, place and tier; the twelve new borrow an older launcher's mechanics and pictures
 * (`artId`) and wear their own colours until they are painted. The Show's `GUN_DEFS` is untouched.
 */

import { SPRITE_KEYS } from '../../../assets/keys';
import { GUN_LADDER_DEFS } from '../../../entities/gun/gun.data';
import type { GunDef } from '../../../entities/gun/gun.types';
import { LAUNCHER_CATALOG, artIdOf } from './catalogRules';
import type { LauncherRow } from './catalog.types';

/** The POWER the first launcher carries, and how much each one up the ladder carries more (it widens splashes a little). */
export const LAUNCHER_POWER_BASE = 200;
export const LAUNCHER_POWER_STEP = 1.15;

/** The POWER of the launcher at `order` (1-based), to two figures. */
export function launcherPowerAt(order: number): number {
  const v = LAUNCHER_POWER_BASE * LAUNCHER_POWER_STEP ** Math.max(0, order - 1);
  const m = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / m) * m;
}

function build(row: LauncherRow): GunDef | null {
  const base = GUN_LADDER_DEFS.find((g) => g.id === row.artId);
  if (!base) return null;
  const [main, accent] = row.colours;
  return {
    ...base,
    id: row.id,
    name: row.name,
    order: row.order,
    rarity: row.rarity,
    powerRating: launcherPowerAt(row.order),
    spriteKey: SPRITE_KEYS.gun(row.artId),
    ...(row.isNew ? { particleColour: main, accentColour: accent } : {}),
  };
}

/** The ninety, in ladder order. */
export const LAUNCHER_DEFS: readonly GunDef[] = LAUNCHER_CATALOG.map(build).filter(
  (d): d is GunDef => d !== null,
);

const BY_ID: ReadonlyMap<string, GunDef> = new Map(LAUNCHER_DEFS.map((d) => [d.id, d]));

/** The definition of launcher `id`, or undefined for an id not in the catalogue. */
export function launcherDef(id: string | undefined): GunDef | undefined {
  return id === undefined ? undefined : BY_ID.get(id);
}

/** The side-on picture that stands for launcher `id` (its own blaster's, or the one it borrows). */
export function sideKey(id: string): string {
  return SPRITE_KEYS.gun(artIdOf(id));
}
export function sidePath(id: string): string {
  return SPRITE_KEYS.gunPath(artIdOf(id));
}
