/**
 * When a show tells the player the next blaster has become affordable (the owner, 2026-12-09:
 * "should we reveal and unlock guns as they become affordable in place during play?"). Pure and
 * unit-tested. The bank is the coins held plus this show's haul not yet banked; the cue is the
 * blaster the player would be able to buy at the end of the show. The one-blaster-a-show lock is
 * ignored here on purpose: a show finished lifts it before the end card.
 */

import { GUN_DEFS } from '../../entities/gun/gun.data';
import type { GunDef } from '../../entities/gun/gun.types';
import type { SaveData } from '../../types/save';

/** The next blaster up the ladder if `vault` plus `haul` reaches its price, else null. Free blasters never cue. */
export function affordCueGun(
  save: Pick<SaveData, 'unlockedGuns' | 'vault'>,
  haul: number,
): GunDef | null {
  const next = GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id));
  if (!next || next.cost <= 0) return null;
  return save.vault + Math.max(0, haul) >= next.cost ? next : null;
}

/** True when the cue should play now: not yet played this show, and the blaster is within reach. */
export function affordCueDue(
  save: Pick<SaveData, 'unlockedGuns' | 'vault'>,
  haul: number,
  alreadyShown: boolean,
): GunDef | null {
  return alreadyShown ? null : affordCueGun(save, haul);
}
