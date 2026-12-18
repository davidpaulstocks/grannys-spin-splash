/** The crate bursting open: a flash, gold shards, a spray of coins, a camera nudge, and the blaster's picture flying into Granny's hands. All baked pictures, gone in under a second. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { shard, flash } from './crateArt';
import {
  CRATE_BURST_MS,
  CRATE_COINS,
  CRATE_DEPTH,
  CRATE_FLASH_MS,
  CRATE_FLIGHT_MS,
  CRATE_SHAKE,
  CRATE_SHARDS,
} from './crate.data';
import { coin } from './wallBuyArt';

const SHARD_REACH = 2.4;
const COIN_RISE = 1.8;
const FLASH_GROW = 3;
const FLIGHT_SCALE = 0.45;

/** Where the burst happens and where the blaster's picture goes. */
export interface BurstPlan {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /** The blaster's loaded picture, or null (nothing flies). */
  readonly pictureKey: string | null;
  /** Granny's hands. */
  readonly to: { readonly x: number; readonly y: number };
}

/** Plays the burst over `scene`. */
export function burstCrate(scene: Phaser.Scene, p: BurstPlan): void {
  const depth = CRATE_DEPTH + 30;
  const f = flash(scene, p.radius * 1.2)
    .setPosition(p.x, p.y)
    .setDepth(depth);
  scene.tweens.add({
    targets: f,
    scale: f.scale * FLASH_GROW,
    alpha: 0,
    duration: CRATE_FLASH_MS,
    onComplete: () => f.destroy(),
  });
  for (let i = 0; i < CRATE_SHARDS; i++) {
    const a = (Math.PI * 2 * i) / CRATE_SHARDS + (i % 2) * 0.2;
    const s = shard(scene)
      .setPosition(p.x, p.y)
      .setDepth(depth)
      .setAngle(i * 37);
    scene.tweens.add({
      targets: s,
      x: p.x + Math.cos(a) * p.radius * SHARD_REACH,
      y: p.y + Math.sin(a) * p.radius * SHARD_REACH + p.radius,
      angle: s.angle + 240,
      alpha: 0,
      duration: CRATE_BURST_MS,
      ease: 'Quad.easeOut',
      onComplete: () => s.destroy(),
    });
  }
  const coins = LOW_POWER ? Math.ceil(CRATE_COINS / 2) : CRATE_COINS;
  for (let i = 0; i < coins; i++) {
    const c = coin(scene).setPosition(p.x, p.y).setDepth(depth).setScale(1.3);
    const dx = (i - (coins - 1) / 2) * p.radius * 0.42;
    scene.tweens.add({
      targets: c,
      x: p.x + dx,
      y: p.y - p.radius * COIN_RISE,
      duration: CRATE_BURST_MS * 0.55,
      ease: 'Quad.easeOut',
      onComplete: () =>
        scene.tweens.add({
          targets: c,
          y: p.y + p.radius * 0.8,
          alpha: 0,
          duration: CRATE_BURST_MS * 0.5,
          ease: 'Quad.easeIn',
          onComplete: () => c.destroy(),
        }),
    });
  }
  if (!LOW_POWER) scene.cameras.main.shake(CRATE_SHAKE.ms, CRATE_SHAKE.strength);
  if (!p.pictureKey) return;
  const pic = scene.add.image(p.x, p.y, p.pictureKey).setDepth(depth + 1);
  const fit = (p.radius * 3) / Math.max(pic.width, pic.height);
  pic.setScale(fit);
  scene.tweens.add({
    targets: pic,
    scale: fit * 1.2,
    duration: CRATE_FLIGHT_MS * 0.3,
    ease: 'Back.easeOut',
    onComplete: () =>
      scene.tweens.add({
        targets: pic,
        x: p.to.x,
        y: p.to.y,
        scale: fit * FLIGHT_SCALE,
        alpha: 0.2,
        duration: CRATE_FLIGHT_MS,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          const g = flash(scene, p.radius * 0.8)
            .setPosition(p.to.x, p.to.y)
            .setDepth(depth);
          scene.tweens.add({
            targets: g,
            alpha: 0,
            scale: g.scale * 1.6,
            duration: CRATE_FLASH_MS,
            onComplete: () => g.destroy(),
          });
          pic.destroy();
        },
      }),
  });
}
