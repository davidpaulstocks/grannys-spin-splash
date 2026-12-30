/** Which villains stand as 3D bodies (pure over the switch, unit-tested). */

import { featureOn } from '../../../systems/featureSwitch';
import type { RigId } from '../rigged.data';
import { BOSS3D_ON, BOSS3D_PARAM, BOSS_RIGS, type BossRig, type BossRigId } from './boss3d.data';

export const boss3dOn = (): boolean => featureOn(BOSS3D_PARAM, BOSS3D_ON);

/** Whether this creature id is a villain with a skeleton. */
export const isBossRig = (id: string): id is BossRigId => Object.hasOwn(BOSS_RIGS, id);

/** The villain of `place` who has a skeleton, or null. */
export function bossRigOf(place: string, on: boolean = boss3dOn()): BossRigId | null {
  if (!on) return null;
  const row = Object.entries(BOSS_RIGS).find(([, b]) => b.place === place);
  return row ? (row[0] as BossRigId) : null;
}

/** What is known of the villain who wears `rig`, or null for anyone else's skeleton. */
export function bossOfRig(rig: RigId): BossRig | null {
  return Object.values(BOSS_RIGS).find((b) => b.rig === rig) ?? null;
}

/** `chef_windup` is the villain `chef` in his pose `windup`; null for anything else. */
export function readBossPicture(id: string): { id: BossRigId; pose: string } | null {
  const cut = id.lastIndexOf('_');
  const who = id.slice(0, cut);
  return cut > 0 && isBossRig(who) ? { id: who, pose: id.slice(cut + 1) } : null;
}
