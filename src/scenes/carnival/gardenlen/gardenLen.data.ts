/** The Garden's length (docs/GARDEN_FIRST30_2026-12-29.md, B): the long path is the game; the quick one is an alternative to compare. */

import type { PlacePace } from '../waves/placePace.data';

/** Everyone plays the quick Garden (the long one is the default). */
export const GARDEN_QUICK = false as boolean;
/** Deal `gardenlen` 50/50 to every player and report it (one fit test's switch; off, nobody is dealt and nothing is sent). */
export const GARDENLEN_DEALT = false as boolean;

export const GARDENLEN_PLACE = 'garden';

/**
 * The long path less its last and biggest wave: two crowds, the golden parade, one more crowd, then the
 * villain. (Three waves alone model at 87 s for a casual player, under the 100 to 120 s wanted.) The
 * crowds' sizes are `GARDEN_WAVES` in `swarm.data.ts`: `quotaScale` counts only with the swarm off.
 */
export const QUICK_PACE: PlacePace = {
  slots: [1, 2, 3, 4],
  lockAfter: [1, 3],
  quotaScale: 0.7,
  shadowLooms: true,
  timeoutMs: 26000,
};
