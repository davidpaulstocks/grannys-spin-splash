/** The record's small effects on the path strip: a burst of shaking and a rising sparkle. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { STRIP } from './path.data';
import { PATH_ART } from './pathStripArt';

const SHAKE_STEPS = 3;
const SHAKE_STEP_MS = 45;
const SPARKLE_RISE = 22;
const SPARKLE_MS = 600;

/** Shakes `targets` sideways about `x` by `px` for a moment. */
export function shakeRecord(
  scene: Phaser.Scene,
  targets: Phaser.GameObjects.Image[],
  x: number,
  px: number,
): void {
  scene.tweens.add({
    targets,
    x: { from: x - px, to: x + px },
    duration: SHAKE_STEP_MS,
    yoyo: true,
    repeat: SHAKE_STEPS,
    onComplete: () => targets.forEach((t) => t.setX(x)),
  });
}

/** A sparkle rises off a circle of `radius` about (`cx`, `cy`) and fades. */
export function sparkleAt(scene: Phaser.Scene, cx: number, cy: number, radius: number): void {
  const a = Math.random() * Math.PI * 2;
  const star = scene.add
    .image(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, PATH_ART.spark)
    .setScale(BAKED_SCALE * 0.6)
    .setDepth(STRIP.depth + 3);
  scene.tweens.add({
    targets: star,
    y: star.y - SPARKLE_RISE,
    alpha: 0,
    duration: SPARKLE_MS,
    onComplete: () => star.destroy(),
  });
}
