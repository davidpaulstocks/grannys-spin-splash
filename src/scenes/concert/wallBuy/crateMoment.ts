/** The crate's two moments: it drops in with a glow, a sparkle burst, a chime and a gold NEW tag the instant it can be opened; and it leaves in a puff if it can no longer be opened. */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../config';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { CRATE_ARRIVE, CRATE_DEPTH, CRATE_NEW_TAG, CRATE_PUFF } from './crate.data';
import { flash, sparkle } from './crateArt';
import type { CrateSpot } from './crateRules';

/** The crate (its container) swells in (CrateBuy adds the drop from above); a flash, sparks, a chime and a NEW tag mark the moment. */
export function playArrive(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container,
  spot: CrateSpot,
): void {
  root.setScale(0.6);
  scene.tweens.add({
    targets: root,
    scale: 1,
    duration: CRATE_ARRIVE.dropMs,
    ease: 'Back.easeOut',
  });
  const glow = flash(scene, spot.radius * 1.8)
    .setPosition(spot.x, spot.y)
    .setDepth(CRATE_DEPTH + 2);
  scene.tweens.add({
    targets: glow,
    alpha: { from: 1, to: 0 },
    scale: { from: 0.4, to: 1.6 },
    duration: CRATE_ARRIVE.flashMs,
    delay: CRATE_ARRIVE.dropMs * 0.6,
    onComplete: () => glow.destroy(),
  });
  glow.setAlpha(0);
  if (!LOW_POWER) spray(scene, spot, CRATE_ARRIVE.sparks, CRATE_ARRIVE.dropMs * 0.6);
  const tag = scene.add
    .text(
      spot.x,
      spot.y - spot.radius * 1.5,
      CRATE_NEW_TAG,
      textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold),
    )
    .setOrigin(0.5)
    .setDepth(CRATE_DEPTH + 3)
    .setAlpha(0);
  scene.tweens.add({
    targets: tag,
    alpha: { from: 0, to: 1 },
    y: tag.y - 8,
    scale: { from: 0.5, to: 1.15 },
    duration: CRATE_ARRIVE.tagMs / 4,
    delay: CRATE_ARRIVE.dropMs * 0.6,
    yoyo: false,
    onComplete: () =>
      scene.tweens.add({
        targets: tag,
        alpha: 0,
        duration: CRATE_ARRIVE.tagMs / 2,
        delay: CRATE_ARRIVE.tagMs / 4,
        onComplete: () => tag.destroy(),
      }),
  });
  audioOrchestra.accent('golden');
}

/** A small puff of gold where the crate was, as it fades: it cannot be opened any more. */
export function playPuff(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container | null,
  spot: CrateSpot,
): void {
  if (root) {
    scene.tweens.add({
      targets: root,
      alpha: 0,
      scale: 0.7,
      duration: CRATE_PUFF.ms,
      onComplete: () => root.setScale(1),
    });
  }
  spray(scene, spot, CRATE_PUFF.puffs, 0);
}

function spray(scene: Phaser.Scene, spot: CrateSpot, count: number, delay: number): void {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    const s = sparkle(scene, 8 + (i % 3) * 3, i % 2 === 0 ? COLOUR.sunnyGold : 0xffffff)
      .setPosition(spot.x, spot.y)
      .setDepth(CRATE_DEPTH + 2)
      .setAlpha(0);
    scene.tweens.add({
      targets: s,
      x: spot.x + Math.cos(a) * spot.radius * CRATE_PUFF.reach,
      y: spot.y + Math.sin(a) * spot.radius * CRATE_PUFF.reach,
      alpha: { from: 1, to: 0 },
      scale: { from: 0.5, to: 1.6 },
      duration: CRATE_PUFF.ms * 1.6,
      delay,
      onComplete: () => s.destroy(),
    });
  }
}
