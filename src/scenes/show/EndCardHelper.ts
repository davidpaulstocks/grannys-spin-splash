/**
 * The newly freed bandleader on the end card (2026-12-15): it hops in from the stage's middle to
 * the card's front-left corner and bobs there, a helper for the shows to come.
 */

import type Phaser from 'phaser';

import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { widthAtHeight } from '../../utils/onDemandArt';
import { EASE } from '../../utils/tween';
import { view } from '../../utils/view';

const HEIGHT = 130;
const HOP_MS = 520;
const BOB_PX = 8;
const BOB_MS = 420;
/** The helper's feet stand this far inside the card's left edge and above its bottom edge. */
export const HELPER_INSET = { x: 72, y: 16 } as const;

/** Builds the helper at (`x`, `y`) = its feet; returns what to destroy (empty when the picture is not loaded). */
export function buildEndCardHelper(
  scene: Phaser.Scene,
  worldId: string,
  x: number,
  y: number,
): Phaser.GameObjects.Image[] {
  const def = bandleaderFor(worldId);
  if (!def || !scene.textures.exists(def.spriteKey)) return [];
  const image = scene.add
    .image(view.centreX, view.bottom - HEIGHT / 2, def.spriteKey)
    .setOrigin(0.5, 1)
    .setDisplaySize(widthAtHeight(scene, def.spriteKey, HEIGHT), HEIGHT);
  image.once('destroy', () => scene.tweens.killTweensOf(image));
  scene.tweens.add({
    targets: image,
    x,
    y: { value: y, ease: EASE.standardOut },
    duration: HOP_MS,
    ease: 'Sine.easeOut',
    onUpdate: (tw) => {
      image.setAngle(Math.sin(tw.progress * Math.PI) * -10);
    },
    onComplete: () => {
      if (!image.active) return;
      image.setAngle(0);
      scene.tweens.add({
        targets: image,
        y: y - BOB_PX,
        duration: BOB_MS,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    },
  });
  return [image];
}

/** The helper for a card whose left edge is `left` and bottom edge `bottom`. */
export function cardHelper(
  scene: Phaser.Scene,
  worldId: string,
  left: number,
  bottom: number,
): Phaser.GameObjects.Image[] {
  return buildEndCardHelper(scene, worldId, left + HELPER_INSET.x, bottom - HELPER_INSET.y);
}
