/** The Great Gong's strike on screen: three gold shockwave rings swelling past the screen's edges and a flash of gold light. All objects are made once per strike and destroyed when it ends. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { SHOCK_RING_HALF, SHOCK_RING_KEY } from './greatGongArt';
import {
  GG_FLASH_ALPHA,
  GG_FLASH_MS,
  GG_RING_COUNT,
  GG_RING_MS,
  GG_RING_STAGGER_MS,
  GG_SHAKE,
  GG_SHAKE_MS,
} from './greatGong.data';

const DEPTH = 60;
const GOLD = 0xffd23c;

/** Plays the shockwave from (x, y): rings, a flash and a camera shake (none of the last two on slow devices). */
export function playShockwave(scene: Phaser.Scene, x: number, y: number): void {
  const cover = Math.hypot(view.width, view.height);
  for (let i = 0; i < GG_RING_COUNT; i++) {
    const ring = scene.add
      .image(x, y, SHOCK_RING_KEY)
      .setBlendMode('ADD')
      .setDepth(DEPTH)
      .setAlpha(0)
      .setScale(0.05);
    const end = ((cover * 1.1) / (2 * SHOCK_RING_HALF)) * BAKED_SCALE;
    scene.tweens.add({
      targets: ring,
      delay: i * GG_RING_STAGGER_MS,
      duration: GG_RING_MS,
      ease: 'Quad.easeOut',
      scale: end * (1 - 0.12 * i),
      alpha: { from: 0.95 - 0.15 * i, to: 0 },
      onStart: () => ring.setAlpha(0.95 - 0.15 * i),
      onComplete: () => ring.destroy(),
    });
  }
  if (lightFx()) return;
  const flash = scene.add
    .rectangle(view.centreX, view.centreY, view.width * 2, view.height * 2, GOLD, 1)
    .setBlendMode('ADD')
    .setDepth(DEPTH + 1)
    .setAlpha(GG_FLASH_ALPHA);
  scene.tweens.add({
    targets: flash,
    alpha: 0,
    duration: GG_FLASH_MS,
    ease: 'Quad.easeOut',
    onComplete: () => flash.destroy(),
  });
  scene.cameras.main.shake(GG_SHAKE_MS, GG_SHAKE);
}
