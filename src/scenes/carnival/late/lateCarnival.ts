/**
 * The Carnival's late chunk, loaded by `lateLoader.ts` after the first frame (in a build its own file,
 * `assets/lateCarnival-<hash>.js`, counted by `tools/budget-check.ts` as fetched on demand): the unlock
 * moment and the economy loop's late parts (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md, "Built on econ5").
 * Nothing here is needed in the first second of play; everything it hooks is restored by `destroy`.
 */

import type { ExtrasHost } from '../CarnivalExtras';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { LauncherShop } from '../shop/LauncherShop';
import { voiceNotches } from '../unlock/notchNotes';
import { voiceSpendCues } from '../unlock/spend/spendSound';
import { UnlockMoment } from '../unlock/UnlockMoment';
import { heard, installEconDebug } from './econDebug';

/** What the chunk built for one scene, and its clean-up. */
export interface LateParts {
  destroy(): void;
}

/** Builds the late parts on `h`'s scene, chained onto the shop's gate and the prize's show. */
export function buildLate(h: ExtrasHost, prize: LauncherPrize, shop: LauncherShop): LateParts {
  const unlock = new UnlockMoment(h, prize, shop);
  const quiet = [voiceSpendCues(heard), voiceNotches(heard)];
  installEconDebug();
  return {
    destroy: (): void => {
      for (const q of quiet) q();
      unlock.destroy();
    },
  };
}
