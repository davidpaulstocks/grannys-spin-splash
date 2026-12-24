/**
 * The leftover pouring into the bar after a purchase (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 6.2, the
 * next target): coins fly from the bag to where the gold will end as the pour starts (half on a phone),
 * and a sparkle rides the gold's edge while it rises. Pictures are the effects' own pools.
 */

import { LOW_POWER } from '../../../config';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { launcherLayout } from '../hud/hudLayout';
import { NEXT } from './purse.data';
import type { Sparkles } from './Sparkles';

export class PourFx {
  private _pouring = false;
  private _glintIn = 0;

  constructor(
    private readonly _fx: CarnivalFx,
    private readonly _glints: Sparkles,
  ) {}

  /** One frame, real ms: `held`, the leftover's share of the next price; `pour`, how much of it is in the bar (0 to 1). */
  update(dtMs: number, held: number, pour: number): void {
    if (pour <= 0 || pour >= 1 || held <= 0) {
      this._pouring = false;
      return;
    }
    const l = launcherLayout(view);
    if (!this._pouring) {
      this._pouring = true;
      const n = LOW_POWER ? Math.ceil(NEXT.coins / 2) : NEXT.coins;
      this._fx.coinsFromCounter(l.barLeft + l.barW * held, l.barY, n);
    }
    if ((this._glintIn -= dtMs) > 0) return;
    this._glintIn = NEXT.glintEveryMs;
    this._glints.put(l.barLeft + l.barW * held * pour, l.barY, 1, NEXT.pourMs);
  }
}
