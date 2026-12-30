/** The show of a chain pop in the lively Garden: confetti and a ring at the pop from the third link, a splash of drops from the fifth. */

import type { CarnivalFx } from '../CarnivalFx';
import { COLOUR } from '../../../utils/colour';
import { lightFx } from '../../../systems/lightFx';
import { SPECTACLE } from './spectacle.data';
import { chainConfetti, spectacleNow } from './spectacleRules';

/** Link `chain` of a chain popped something at (x, y). The effects budget (`fxBudget.ts`) still caps what lands. */
export function spectacleChain(fx: CarnivalFx, chain: number, x: number, y: number): void {
  if (!spectacleNow()) return;
  const c = SPECTACLE.chain;
  const n = chainConfetti(chain, lightFx());
  if (n > 0) fx.confetti(x, y, n);
  if (chain >= c.ringFrom) fx.ring(x, y, 1.1, COLOUR.sunnyGold);
  if (chain >= c.splashFrom) fx.splash(x, y, lightFx() ? c.splashDrops / 2 : c.splashDrops, 1.4);
}
