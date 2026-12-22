/** What the player loses, softly and funnily: a thief's grab, its getaway, and a boss's missile. Never the end of the run. */

import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { MISSILE_COST_FLOOR, MISSILE_COST_SHARE, SILENCE_EVERY, SILENCE_MS } from './boss.data';
import type { CarnivalTarget } from './CarnivalTarget';
import { GOLD_PER_COIN } from './carnival.data';
import { missilePenalty, stealAmount } from './carnivalRules';
import { THIEF_ESCAPE_WORDS } from './reactions.data';
import type { HitCtx } from './CarnivalHits';

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;

export class CarnivalLosses {
  constructor(private readonly _c: HitCtx) {}

  /** A thief takes its share of the counter. */
  steal(t: CarnivalTarget): void {
    const c = this._c;
    const amount = stealAmount(c.state.gold);
    if (amount <= 0) return;
    c.state.gold -= amount;
    t.loot = amount;
    c.fx.coinsFromCounter(t.x, t.y, Math.min(8, 2 + Math.round(amount / GOLD_PER_COIN)));
    c.fx.float(c.fx.counter.x + 90, c.fx.counter.y + 30, `-${amount}`, '#E5383B');
    c.fx.float(t.x, t.y - t.size * 0.6, 'Mine!', '#E5383B');
  }

  /** A target left the wall alive. A thief gets away with it, comically. */
  escaped(t: CarnivalTarget): void {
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

  /** A boss's missile reached Granny: a splat, then a cost in coins or a hushed musician. Never the end. */
  missileLanded(x: number): void {
    const c = this._c;
    const s = c.state;
    s.missilesTaken++;
    const y = view.bottom - 90;
    c.fx.splash(x, y, 12, 1.4, COLOUR.heatOrange);
    c.fx.kick();
    const singer = c.field.list.find(
      (t) => t.def.kind === 'singer' && t.state === 'live' && t.silenceMs <= 0,
    );
    if (singer && s.missilesTaken % SILENCE_EVERY === 0) {
      singer.silenceMs = SILENCE_MS;
      s.silenceLeftMs = SILENCE_MS;
      c.fx.float(singer.x, singer.y - singer.size * 0.5, 'Shhh!', '#F5F2E8', true);
      return;
    }
    const cost = missilePenalty(s.gold, MISSILE_COST_SHARE, MISSILE_COST_FLOOR);
    if (cost <= 0) return c.fx.float(x, y - 40, 'Splat!', '#F5F2E8');
    s.gold -= cost;
    c.fx.coinsFromCounter(x, y, Math.min(6, 2 + Math.round(cost / GOLD_PER_COIN)));
    c.fx.float(x, y - 50, `-${cost}`, '#E5383B', true);
  }
}
