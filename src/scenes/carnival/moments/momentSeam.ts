/** The moments' seams in the game's own code, each a call that does nothing when no moments are attached: a pop, a chain link, what the water can reach. */

import type { Hittable } from '../controls/fire.types';
import type { MomentDirector } from './MomentDirector';

let active: MomentDirector | null = null;

export function setActiveMoments(d: MomentDirector | null): void {
  active = d;
}

export const activeMoments = (): MomentDirector | null => active;

/** A creature popped at (x, y). */
export function momentPop(x: number, y: number): void {
  active?.pop(x, y);
}

/** The chain is now `chain` long. */
export function momentChain(chain: number): void {
  active?.chain(chain);
}

/** What the blaster may hit: `base` with the chest runner. */
export function withMoments(base: Hittable[]): Hittable[] {
  const extra = active?.hittables() ?? [];
  return extra.length > 0 ? [...base, ...extra] : base;
}
