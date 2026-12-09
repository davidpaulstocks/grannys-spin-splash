/** The show was lost: the cage clangs and the leader's box sags and tilts (kept out of ShowLeader for size). */

import type Phaser from 'phaser';

import type { Pt } from './cageRules';

/** Sags and tilts `box` a little. */
export function slumpBox(scene: Phaser.Scene, box: Phaser.GameObjects.Container): void {
  scene.tweens.killTweensOf(box);
  scene.tweens.add({
    targets: box,
    scaleY: box.scaleY * 0.9,
    angle: -4,
    duration: 260,
    ease: 'Quad.Out',
  });
}

/** The point over the box's head, `height` px above its feet. */
export function headOf(box: Phaser.GameObjects.Container, height: number): Pt {
  return { x: box.x, y: box.y - height };
}
