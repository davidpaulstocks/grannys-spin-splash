/** The golden burst when the gramophone is hit: a flash and coins thrown out (all baked pictures, tweened). */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { BUBBLE_DEPTH, POP_COINS, POP_FLASH_GROW, POP_MS, POP_REACH } from './gramophone.data';
import { coin, glow } from './wallBuy/wallBuyArt';

/** Plays the burst at (x, y) for a gramophone `size` px across. */
export function popGramophone(scene: Phaser.Scene, x: number, y: number, size: number): void {
  const flash = glow(scene, size * 0.5)
    .setPosition(x, y)
    .setDepth(BUBBLE_DEPTH - 1);
  scene.tweens.add({
    targets: flash,
    scale: flash.scale * POP_FLASH_GROW,
    alpha: 0,
    duration: POP_MS,
    onComplete: () => flash.destroy(),
  });
  const coins = LOW_POWER ? Math.ceil(POP_COINS / 2) : POP_COINS;
  for (let i = 0; i < coins; i++) {
    const a = (Math.PI * 2 * i) / coins;
    const c = coin(scene)
      .setPosition(x, y)
      .setDepth(BUBBLE_DEPTH - 1);
    scene.tweens.add({
      targets: c,
      x: x + Math.cos(a) * size * POP_REACH,
      y: y + Math.sin(a) * size * POP_REACH,
      alpha: 0,
      duration: POP_MS,
      ease: 'Quad.easeOut',
      onComplete: () => c.destroy(),
    });
  }
}
