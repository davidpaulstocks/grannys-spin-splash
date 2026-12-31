/** The show and the pay of a bomb on the boss: the weak point, his body, or a guard that shrugs it off. (What it does to him: `CarnivalHits._hitBoss`.) */

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { bossRead } from '../bossread/bossReadOn';
import { BOSS_BODY_GOLD } from '../boss.data';
import { HITSTOP_KILL_MS } from '../carnival.data';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { HitCtx } from '../CarnivalHits';
import { goldMultiplier } from '../carnivalRules';
import { shownLand } from '../duel/window/openNow';
import { afterBlow } from '../hitfeel/hitState';
import { impacted } from '../hitfeel/hooks';
import { floatPaid, hitPay } from '../hitpay/hitPayRules';
import { askHitFreeze } from '../impact/hitFreeze';
import type { Pay } from '../impact/killShow';
import { bossShotGold } from '../skill/skillHits';
import { SOAK_HIT_GOLD } from '../splash.data';

export interface BossHit {
  readonly boss: CarnivalBoss;
  /** `muted`: he cannot be hurt now. */
  readonly land: 'muted' | 'weak' | 'body';
  readonly px: number;
  readonly py: number;
  readonly dx: number;
  readonly dy: number;
  readonly chain: number;
}

/** Plays it (the chain has already counted it). */
export function bossHitShow(c: HitCtx, h: BossHit, pay: Pay): void {
  const { boss, px, py, dx, dy, chain } = h;
  const land = shownLand(h.land);
  const t = boss.target;
  if (land !== 'muted') {
    const strike = (): void =>
      c.fx.blow.strike(
        t,
        land === 'weak' ? 'bossWeak' : 'bossBody',
        { x: px, y: py, dx, dy },
        c.field.bounds,
      );
    if (bossRead.show) bossRead.show.struck({ ...h, land }, strike);
    else strike();
  }
  if (land === 'muted') {
    c.audio.bossHit('muted', boss, px, view.width);
    c.fx.splash(px, py, 6, 1);
    floatPaid(c.fx, px, py - 20, pay(Math.max(SOAK_HIT_GOLD, hitPay(c.combo.chain)), px, py));
  } else if (land === 'weak') {
    c.audio.bossHit('weak', boss, px, view.width, chain);
    c.fx.splash(px, py, 10, 1.4, COLOUR.sunnyGold);
    c.fx.ring(px, py, 1, COLOUR.sunnyGold);
    afterBlow(c.fx, () => c.fx.float(px, py - 40, 'BULLSEYE!', '#FFC93C'));
    pay(Math.round(30 * goldMultiplier(c.combo.chain) * bossShotGold()), px, py, false);
    askHitFreeze(c.state, HITSTOP_KILL_MS, c.now());
    c.fx.kick();
  } else {
    const gold = Math.max(BOSS_BODY_GOLD, hitPay(c.combo.chain));
    floatPaid(c.fx, px, py - 20, pay(gold, px, py), '#FFC93C');
    c.audio.bossHit('body', boss, px, view.width);
  }
  const quality = land === 'weak' ? 'bullseye' : 'clean';
  impacted({ t, x: px, y: py, dx, dy, strength: 1, chain, quality, final: false, boss: land });
}
