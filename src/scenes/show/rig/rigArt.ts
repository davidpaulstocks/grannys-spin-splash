/**
 * Which picture the barrel view shows for a blaster (moved out of BarrelRig.ts, which re-exports it):
 * in the Carnival a launcher's own new rest frame once its art is in (launchers/art/newArtRules.ts),
 * else its old painted launcher; elsewhere the blaster's own rear view, else the generic one for its
 * rarity. Every loader asks here, so a launcher's new pictures are the ones fetched.
 */

import { newArtOf, newRigRest } from '../../carnival/launchers/art/newArtRules';
import { LAUNCHER_ART } from '../../carnival/rig/launcherArt.data';
import { launcherArt } from '../../carnival/rig/launcherRules';
import { LAUNCHER_STATES } from '../../carnival/rig/launcherStates.data';
import type { RigKind } from './rigRules';
import { RIG_MUZZLE_X } from './rigMuzzles.data';

export interface RigArt {
  key: string;
  path: string;
  muzzleX: number;
  /** Room above the picture's own top (a launcher painted in frames), as a share of its height. */
  top?: number;
}

export const RIG_ART: Readonly<Record<RigKind, RigArt>> = {
  pistol: { key: 'rig_pistol', path: 'sprites/rig/pistol.webp', muzzleX: 0.514 },
  soaker: { key: 'rig_soaker', path: 'sprites/rig/soaker.webp', muzzleX: 0.509 },
  cannon: { key: 'rig_cannon', path: 'sprites/rig/cannon.webp', muzzleX: 0.523 },
};

/** The launcher picture of `gunId` in the Carnival: its new rest frame once its art is in, else its old one (null: none). */
export function launcherRigArt(gunId: string): RigArt | null {
  const fresh = newArtOf(gunId);
  if (fresh) return newRigRest(gunId, fresh);
  return launcherArt(gunId, LAUNCHER_ART, LAUNCHER_STATES);
}

/** The picture for a blaster: its own if painted, else the generic one for its rarity. */
export function rigArtFor(gunId: string, kind: RigKind, launcher = false): RigArt {
  const painted = launcher ? launcherRigArt(gunId) : null;
  if (painted) return painted;
  const own = RIG_MUZZLE_X[gunId];
  if (own !== undefined && gunId !== kind) {
    return { key: `rig_${gunId}`, path: `sprites/rig/${gunId}.webp`, muzzleX: own };
  }
  return RIG_ART[kind];
}
