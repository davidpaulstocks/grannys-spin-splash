/** The clear Garden's seams in the game's own code: what the water can reach, and the one-big-thing-at-a-time gate. */

import { bigStarted, mayStart } from '../moments/busyBudget';
import type { Hittable } from '../controls/fire.types';

/** The live extra (the pigeon on the fence), set by the director. */
export const clarityThings: { list: () => readonly Hittable[] } = { list: () => [] };

/** What the blaster may hit: `base` with the fence runner. */
export function withClarity(base: Hittable[]): Hittable[] {
  const extra = clarityThings.list();
  return extra.length > 0 ? [...base, ...extra] : base;
}

/**
 * Whether something may take the eye now, and that it has. Always yes here; the calm Garden's busy budget
 * takes its place where that is built (two lines in `attachClarity`: see the doc's merge notes).
 */
export const clarityGate = {
  may: (): boolean => mayStart('runner'),
  began: (): void => bigStarted('runner'),
};
