/**
 * The 3D shots, for the integrator. One call: `projectileFor(archetype)`.
 *
 *   const batch = projectileFor('bomb').create(scene, LOW_POWER);
 * and each frame, in place of `Bomb3d`:
 *   batch.begin(dtS, view); for each bolt batch.shot({ id, at, r, dir }); batch.end();
 * with `at` from `bombAt`. In the frame the game's own impact plays, `batch.land(id, at, r)`: the bits
 * fly toward the eye for under half a second while the painted splash carries on. Two launchers that
 * share a shot (`spec.id`) can share a batch.
 */

import type { Scene } from 'three';

import type { LauncherId } from '../../scenes/carnival/launchers/launcher.types';
import { PROJECTILES, PROJECTILE_BY_LAUNCHER } from './projectile.data';
import type { ProjectileSpec } from './projectile.types';
import { ProjectileBatch, type ShotShape } from './ProjectileBatch';

export interface Projectile {
  readonly spec: ProjectileSpec;
  create(scene: Scene, lowPower: boolean): ProjectileBatch;
}

/** `own`: a launcher's own shot, its shape and what sets it apart; the archetype gives the rest. */
export function projectileFor(
  archetype: LauncherId,
  own?: { readonly shape: ShotShape } & Partial<ProjectileSpec>,
): Projectile {
  const { shape = null, ...ways } = own ?? {};
  const spec = { ...PROJECTILES[PROJECTILE_BY_LAUNCHER[archetype]], ...ways };
  return {
    spec,
    create: (scene, lowPower) => new ProjectileBatch(spec, scene, lowPower, Math.random, shape),
  };
}
