/** Whose skeletons a place shows (pure, unit-tested). */

import { polish2On } from '../../polish2/polish2';
import { villainOf } from '../../scenes/carnival/bosses/villains.data';
import { bossOf } from '../bossrig/bossB';
import { BOSS_RIGS } from '../rigged/boss/boss3d.data';
import { bossRigOf } from '../rigged/boss/bossRig';
import { rigallAsked } from '../rigged/riggedFlag';
import type { RigId } from '../rigged/rigged.data';
import { specsByPicture } from '../rigged/rigSpec';

/** The skeleton of `place`'s villain, or null while he is a painting. */
export function villainRig(place: string): RigId | null {
  const own = bossRigOf(place);
  if (own) return BOSS_RIGS[own].rig;
  const idle = polish2On('curtain') ? villainOf(place)?.poses.idle : undefined;
  return (idle && bossOf(`visitor_${idle}`)?.spec.rig) || null;
}

/** The skeletons `place` shows: its villain's first, then its gang's. */
export function rigsOf(place: string): readonly RigId[] {
  const boss = villainRig(place);
  const gang = rigallAsked() ? [...specsByPicture(place).values()].map((s) => s.rig) : [];
  return [...new Set([...(boss ? [boss] : []), ...gang])];
}
