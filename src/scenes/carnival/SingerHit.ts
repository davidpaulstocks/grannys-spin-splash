/**
 * A splash on a friendly singer: its note joins the band, it pays (at least the hit's own coins), a drop
 * of its row fills over its head, and enough splashes drench it into song for the big prize. A splash on
 * one already singing still pays the hit's coins and shows them (no splash may do nothing).
 */

import { COLOUR } from '../../utils/colour';
import { DRENCH_BONUS, DRENCH_POSE_MS } from './carnival.data';
import { goldMultiplier } from './carnivalRules';
import type { CarnivalTarget } from './CarnivalTarget';
import type { HitCtx } from './CarnivalHits';
import { floatPaid } from './hitpay/hitPayRules';
import { softHitGold } from './splashRules';

const WORDS = ['La!', 'Fa la!', 'Do re mi!'];

/** `pay` adds gold at a point (at least the hit's own coins) and returns what the counter gained; `bigFreeze` is the hit-stop of the drench. */
export function singerHit(
  c: HitCtx,
  t: CarnivalTarget,
  px: number,
  py: number,
  pay: (gold: number, x: number, y: number) => number,
  bigFreeze: () => void,
): void {
  const soak = c.fx.impact.soak;
  if (t.drenched) {
    // Singing its showpiece on the way off: the hit's coins, and the row stays full and gold.
    floatPaid(c.fx, px, py - 40, pay(0, px, py), '#FFC93C');
    soak.pips(t, t.maxHp, t.maxHp);
    return;
  }
  t.charge = Math.min(1, t.charge + 0.34);
  t.hp -= 1;
  c.fx.float(px, py - 70, WORDS[Math.floor(Math.random() * WORDS.length)] as string, '#FF6BA8');
  floatPaid(c.fx, px, py - 34, pay(softHitGold('singer'), px, py));
  soak.pips(t, t.maxHp - Math.max(0, t.hp), t.maxHp);
  if (t.hp > 0) return;
  t.drenched = true;
  c.state.drenches++;
  if (t.tf) t.tf.onCrown = (x, y) => c.fx.confetti(x, y, 2);
  t.m.life = t.m.age + DRENCH_POSE_MS / 1000;
  t.m.leaving = false;
  const bonus = pay(Math.round(DRENCH_BONUS * goldMultiplier(c.combo.chain)), t.x, t.y);
  floatPaid(c.fx, t.x, t.y - t.size * 0.25, bonus, '#FFC93C', true);
  c.fx.confetti(t.x, t.y, 30);
  c.fx.ring(t.x, t.y, 2.5, COLOUR.sunnyGold);
  c.fx.float(t.x, t.y - t.size * 0.6, 'SINGING!', '#FFC93C', true);
  c.audio.accent('cheer');
  bigFreeze();
  c.fx.kick();
}
