/** How a launcher's own shot flies and what it breaks into, where that is not its archetype's way. The shot's shape is in the launcher's file. */

import type { ProjectileSpec } from '../projectiles/projectile.types';

/** Its turn and wobble, and its bits: what they look like and their colours. */
export type ShotWay = Partial<Pick<ProjectileSpec, 'spin' | 'wobble' | 'bit' | 'bits'>>;

const SHOTS: Readonly<Record<string, ShotWay>> = {};

export const shotOf = (gunId: string): ShotWay =>
  Object.hasOwn(SHOTS, gunId) ? (SHOTS[gunId] ?? {}) : {};
