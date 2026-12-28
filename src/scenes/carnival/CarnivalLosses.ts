/**
 * What the player loses. With hearts on (`jeop`, the Carnival as it is played) the one loss is a heart,
 * and only the villain's bombs take one: a thief takes nothing and no coin ever leaves the counter.
 * With hearts off (the old arm) the losses are coins: a thief's grab, its getaway and a boss's missile.
 */

import { view } from '../../utils/view';
import {
  MISSILE_COST_FLOOR,
  MISSILE_COST_SHARE,
  ROUND_LOSS_CAP_SHARE,
  SILENCE_EVERY,
  SILENCE_MS,
} from './boss.data';
import type { CarnivalTarget } from './CarnivalTarget';
import { GOLD_PER_COIN, THIEF_GRAB_DELAY_MS } from './carnival.data';
import { stealAmount } from './carnivalRules';
import { cappedLoss, missileCost } from './missileRules';
import { HitFeedback } from './HitFeedback';
import { coinsCanBeLost } from './jeopardy/jeopardyRules';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
import { waterSound } from '../../audio/WaterSound';
import { THIEF_ESCAPE_WORDS } from './reactions.data';
import { noteEscaper } from './hold/holdState';
import type { HitCtx } from './CarnivalHits';

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;

export class CarnivalLosses {
  private _fb: HitFeedback | null = null;

  constructor(private readonly _c: HitCtx) {}

  /** A thief arrives: it takes its share of the counter only if it is left alone for a moment, and never while hearts are on. */
  steal(t: CarnivalTarget): void {
    if (!coinsCanBeLost(activeJeopardy() !== null)) return;
    this._c.fx.scene.time.delayedCall(THIEF_GRAB_DELAY_MS, () => {
      if (t.alive && t.state === 'live') this._grab(t);
    });
  }

  private _grab(t: CarnivalTarget): void {
    const c = this._c;
    const amount = stealAmount(c.state.gold);
    if (amount <= 0) return;
    c.state.gold -= amount;
    c.state.roundLost += amount;
    t.loot = amount;
    c.fx.coinsFromCounter(t.x, t.y, Math.min(8, 2 + Math.round(amount / GOLD_PER_COIN)));
    c.fx.float(c.fx.counter.x + 90, c.fx.counter.y + 30, `-${amount}`, '#E5383B');
    c.fx.float(t.x, t.y - t.size * 0.6, 'Mine!', '#E5383B');
  }

  /** A target left the wall alive. A thief gets away with it, comically. */
  escaped(t: CarnivalTarget): void {
    noteEscaper(t);
    if (t.loot > 0) {
      this._c.fx.float(
        Math.min(view.right - 80, Math.max(view.left + 80, t.x)),
        t.y,
        pick(THIEF_ESCAPE_WORDS),
        '#F5F2E8',
        true,
      );
      t.loot = 0;
    }
  }

  /** A boss's missile reached Granny: ink on the blaster, coins fly out of the counter, one big "-N". Never the end. */
  missileLanded(x: number, aimed = true): void {
    // Jeopardy on: a bomb costs a heart (or lands harmlessly), never coins or a hushed singer.
    const j = activeJeopardy();
    if (j) return j.missileLanded(x, aimed);
    const c = this._c;
    const s = c.state;
    s.missilesTaken++;
    const y = view.bottom - 90;
    this._fb ??= new HitFeedback(c.fx.scene, () => c.fx.counter);
    c.fx.splash(x, y, 14, 1.4, 0x151326);
    c.fx.kick(true);
    waterSound.impact('skin', 0, 1);
    waterSound.impact('metal', 0, 0.5);
    const singer = c.field.list.find(
      (t) => t.def.kind === 'singer' && t.state === 'live' && t.silenceMs <= 0,
    );
    if (singer && s.missilesTaken % SILENCE_EVERY === 0) {
      singer.silenceMs = SILENCE_MS;
      s.silenceLeftMs = SILENCE_MS;
      c.fx.float(singer.x, singer.y - singer.size * 0.5, 'Shhh!', '#F5F2E8', true);
      this._fb.oof(0, view.centreX);
      return;
    }
    const cost = cappedLoss(
      missileCost(s.gold, MISSILE_COST_SHARE, MISSILE_COST_FLOOR),
      s.gold,
      s.roundLost,
      ROUND_LOSS_CAP_SHARE,
    );
    s.gold -= cost;
    s.roundLost += cost;
    if (cost > 0)
      c.fx.coinsFromCounter(view.centreX, y, Math.min(10, 4 + Math.round(cost / GOLD_PER_COIN)));
    this._fb.oof(cost, view.centreX);
  }

  destroy(): void {
    this._fb?.destroy();
    this._fb = null;
  }
}
