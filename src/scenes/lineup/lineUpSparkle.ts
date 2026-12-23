/**
 * A rarity sparkle: a ring and a burst of four-pointed sparks in the launcher's tier colour, thrown
 * from a card (the newest launcher as the Line-Up opens, one just put in her hands, one just won).
 * Short-lived pictures, every one baked; nothing is left behind.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { CARD_KEY } from './lineUpCardArt';

const SPARKS = 10;
const MS = 520;

/** Sparkles around the card at (`x`, `y`) of side `size` in `colour`. */
export function sparkleAt(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  colour: number,
): void {
  const ring = scene.add
    .circle(x, y, size * 0.42)
    .setStrokeStyle(10, colour, 1)
    .setDepth(45);
  scene.tweens.add({
    targets: ring,
    scale: 1.6,
    alpha: 0,
    duration: MS,
    ease: 'Quad.Out',
    onComplete: () => ring.destroy(),
  });
  for (let i = 0; i < SPARKS; i++) {
    const a = (i / SPARKS) * Math.PI * 2 + Math.random() * 0.4;
    const reach = size * (0.55 + Math.random() * 0.25);
    const s = scene.add
      .image(x, y, CARD_KEY.spark)
      .setTint(i % 2 === 0 ? colour : 0xffffff)
      .setScale(BAKED_SCALE * (0.7 + Math.random() * 0.6))
      .setDepth(46);
    scene.tweens.add({
      targets: s,
      x: x + Math.cos(a) * reach,
      y: y + Math.sin(a) * reach,
      angle: 180,
      alpha: 0,
      scale: 0,
      duration: MS + Math.random() * 160,
      ease: 'Quad.Out',
      onComplete: () => s.destroy(),
    });
  }
}
