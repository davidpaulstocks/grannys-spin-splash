/** Two little exits of the cage's parts: a padlock falling away, and the cage swelling as it fades. */

import type Phaser from 'phaser';

const FALL_PX = 120;
const FALL_MS = 520;
const SWELL_K = 1.4;
const SWELL_MS = 600;

/** The padlock `l` drops, spins and fades, then hides. */
export function dropAway(scene: Phaser.Scene, l: Phaser.GameObjects.Image): void {
  scene.tweens.add({
    targets: l,
    y: l.y + FALL_PX,
    alpha: 0,
    angle: 40,
    duration: FALL_MS,
    onComplete: () => l.setVisible(false),
  });
}

/** The picture swells and fades, then hides. */
export function swellAway(scene: Phaser.Scene, img: Phaser.GameObjects.Image): void {
  scene.tweens.add({
    targets: img,
    alpha: 0,
    scale: img.scale * SWELL_K,
    duration: SWELL_MS,
    onComplete: () => img.setVisible(false),
  });
}
