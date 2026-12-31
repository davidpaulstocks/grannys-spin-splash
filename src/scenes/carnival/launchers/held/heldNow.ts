/** Health scaled to the launcher held, for the running game: what `heldRules.ts` says for the launcher in the save (1 with the new win and wheel off). */

import { saveManager } from '../../../../systems/SaveManager';
import { rewardOn } from '../../reward/rewardSwitch';
import type { Formation } from '../../waves/formationRules';
import { heldFormation, heldScale } from './heldRules';

let last = { key: '', k: 1 };
let world = -1;

/** The waves now are those of the world at journey index `index` (-1: off the journey). */
export function setHeldWorld(index: number): void {
  world = index;
}

/** What a hit of `damage` on the villain of world number `number` (1-based) does now. */
export function heldDamage(damage: number, number: number): number {
  if (!rewardOn()) return damage;
  const held = saveManager.load().selectedGunId;
  const key = `${number}|${held}`;
  if (last.key !== key) last = { key, k: heldScale(number - 1, held) };
  return damage * last.k;
}

/** The group a wave brings now (off the journey: as it was). */
export function heldFormationNow(f: Formation, portrait: boolean): Formation {
  return rewardOn() && world >= 0 ? heldFormation(f, world, portrait) : f;
}
