/** Where `CarnivalHits` asks whether a throw was stopped: the villain's stand, and a creature's silver shell. */

import type Phaser from 'phaser';

import { BOSS_BODY_GOLD } from '../boss.data';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { HitCtx } from '../CarnivalHits';
import { hitPay } from '../hitpay/hitPayRules';
import type { Pay } from '../impact/killShow';
import { blockOn, blockShow } from './BlockShow';
import { bounceBack } from './blockRules';

interface Stopped {
  readonly boss: CarnivalBoss;
  readonly px: number;
  readonly py: number;
  readonly dx: number;
  readonly dy: number;
}

/** Asked before the throw counts; `stopped()` after it: he was making a stand and his health did not move. */
export function standBlocks(boss: CarnivalBoss): { stopped(): boolean } {
  const up = boss.dmg.pace.stand.up;
  const hp = boss.hp;
  return { stopped: () => blockOn() && up && boss.hp === hp };
}

/** The stand took the throw: it bounces off, and its gold is banked without a word (the chain goes on as it did). */
export function showStandBlock(c: HitCtx, h: Stopped, pay: Pay): void {
  c.combo.hit(c.now());
  pay(Math.max(BOSS_BODY_GOLD, hitPay(c.combo.chain)), h.px, h.py, false);
  // He keeps moving: the outline goes with him from where the throw landed.
  const t = h.boss.target;
  const [ox, oy] = [h.px - t.x, h.py - t.y];
  const on = (): { x: number; y: number } => ({ x: t.x + ox, y: t.y + oy });
  blockShow(t.scene).play({ x: h.px, y: h.py, ...bounceBack(h.dx, h.dy), on });
}

/** A creature's shell took the throw. */
export function shellBlock(
  scene: Phaser.Scene,
  x: number,
  y: number,
  dx: number,
  dy: number,
): void {
  if (blockOn()) blockShow(scene).play({ x, y, ...bounceBack(dx, dy), small: true });
}
