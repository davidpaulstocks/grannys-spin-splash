/**
 * The blaster slam. A blaster bought in the Concert is in Granny's hands the moment it is paid for;
 * this is only the flourish on top: a flash and a shake, the blaster's picture slamming in above
 * the band with a NEW flag and its name, a burst of confetti, and gone in under a second. It takes
 * no input and never covers the aim, so the water does not stop (the full reveal film lives in the
 * collection screen).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { LOW_POWER } from '../../config';
import type { GunDef } from '../../entities/gun/gun.types';
import { spawnConfetti } from '../../entities/waterParticle/splashVFX';
import { addRewardPicture } from '../../ui/RewardParts';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import {
  SLAM_DEPTH,
  SLAM_FLAG,
  SLAM_FLASH,
  SLAM_FROM_SCALE,
  SLAM_HOLD_MS,
  SLAM_IN_MS,
  SLAM_NAME_MAX_WIDTH,
  SLAM_NAME_Y,
  SLAM_OUT_MS,
  SLAM_PICTURE,
  SLAM_SHAKE,
  SLAM_Y_SHARE,
} from './blasterSlam.data';

const CONFETTI = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen] as const;

/** How long the slam lasts, ms. */
export const SLAM_TOTAL_MS = SLAM_IN_MS + SLAM_HOLD_MS + SLAM_OUT_MS;

/** Plays the slam for `gun` over `scene`; returns the container (it destroys itself). */
export function slamBlaster(scene: Phaser.Scene, gun: GunDef): Phaser.GameObjects.Container {
  const x = view.centreX;
  const y = view.top + view.height * SLAM_Y_SHARE;
  const card = scene.add.container(x, y).setDepth(SLAM_DEPTH).setScale(SLAM_FROM_SCALE);
  const flag = scene.add.graphics();
  flag.fillStyle(COLOUR.ink, 1);
  flag.fillRoundedRect(
    -SLAM_FLAG.width / 2 - 4,
    SLAM_FLAG.y - SLAM_FLAG.height / 2 - 4,
    SLAM_FLAG.width + 8,
    SLAM_FLAG.height + 8,
    SLAM_FLAG.radius + 4,
  );
  flag.fillStyle(COLOUR.sunnyGold, 1);
  flag.fillRoundedRect(
    -SLAM_FLAG.width / 2,
    SLAM_FLAG.y - SLAM_FLAG.height / 2,
    SLAM_FLAG.width,
    SLAM_FLAG.height,
    SLAM_FLAG.radius,
  );
  const flagText = scene.add
    .text(0, SLAM_FLAG.y, 'NEW', textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold))
    .setOrigin(0.5);
  const name = scene.add
    .text(0, SLAM_NAME_Y, gun.name, textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0.5);
  if (name.width > SLAM_NAME_MAX_WIDTH) name.setScale(SLAM_NAME_MAX_WIDTH / name.width);
  card.add([flag, flagText, name]);
  const picture = addRewardPicture(scene, 0, 0, SLAM_PICTURE.width, SLAM_PICTURE.height, {
    kind: 'gun',
    id: gun.id,
  });
  if (picture) card.add(picture);
  audioOrchestra.accent('golden');
  if (!LOW_POWER) {
    scene.cameras.main.flash(SLAM_FLASH.ms, SLAM_FLASH.red, SLAM_FLASH.green, SLAM_FLASH.blue);
    scene.cameras.main.shake(SLAM_SHAKE.ms, SLAM_SHAKE.power);
    spawnConfetti(scene, x, y, CONFETTI, SLAM_DEPTH - 1);
  }
  scene.tweens.add({
    targets: card,
    scale: 1,
    duration: SLAM_IN_MS,
    ease: EASE.bouncy,
    onComplete: () =>
      scene.tweens.add({
        targets: card,
        alpha: 0,
        delay: SLAM_HOLD_MS,
        duration: SLAM_OUT_MS,
        onComplete: () => card.destroy(),
      }),
  });
  return card;
}
