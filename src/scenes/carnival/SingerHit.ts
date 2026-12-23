/** A splash on a friendly singer: its note joins the band, it pays a little, and enough splashes drench it into song for the big prize. */

import { COLOUR } from '../../utils/colour';
import { DRENCH_BONUS, DRENCH_POSE_MS } from './carnival.data';
import { goldMultiplier } from './carnivalRules';
import type { CarnivalTarget } from './CarnivalTarget';
import type { HitCtx } from './CarnivalHits';
import { softHitGold } from './splashRules';

const WORDS = ['La!', 'Fa la!', 'Do re mi!'];

/** `pay` adds gold at a point; `bigFreeze` is the hit-stop of the drench. */
export function singerHit(
  c: HitCtx,
  t: CarnivalTarget,
  px: number,
  py: number,
  pay: (gold: number, x: number, y: number) => void,
  bigFreeze: () => void,
): void {
  // Drenched already: it is singing its showpiece and leaving; more splashes pay nothing more.
  if (t.drenched) return;
  t.charge = Math.min(1, t.charge + 0.34);
  t.hp -= 1;
  c.fx.float(px, py - 40, WORDS[Math.floor(Math.random() * WORDS.length)] as string, '#FF6BA8');
  pay(softHitGold('singer'), px, py);
  if (t.hp > 0) return;
  t.drenched = true;
  c.state.drenches++;
  if (t.tf) t.tf.onCrown = (x, y) => c.fx.confetti(x, y, 2);
  t.m.life = t.m.age + DRENCH_POSE_MS / 1000;
  t.m.leaving = false;
  pay(Math.round(DRENCH_BONUS * goldMultiplier(c.combo.chain)), t.x, t.y);
  c.fx.confetti(t.x, t.y, 30);
  c.fx.ring(t.x, t.y, 2.5, COLOUR.sunnyGold);
  c.fx.float(t.x, t.y - t.size * 0.6, 'SINGING!', '#FFC93C', true);
  c.audio.accent('cheer');
  bigFreeze();
  c.fx.kick();
}
