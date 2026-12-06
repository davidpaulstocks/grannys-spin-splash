/**
 * Home's set dressing: the wordmark across the top, and Granny standing big and facing the player
 * with the gun she is using beside her right hand. A tap on her does what the GRANNY card does.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { COLOUR_HEX } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import type { Spot } from './homeLayout';

const GRANNY_BOB_PX = 10;
const GRANNY_BOB_MS = 900;

/** The gun is tilted this much (radians, about -12 degrees) and sits at her right hand. */
const GUN_TILT = -0.21;
const GUN_HAND_X = 0.34;
const GUN_HAND_Y = 0.13;
const GUN_WIDTH_SHARE = 0.4;

/** The wordmark, `height` tall, or the title in plain type when the picture is missing. */
export function buildTitle(scene: Phaser.Scene, at: Spot, height: number): void {
  if (!scene.textures.exists(SPRITE_KEYS.titleWordmark)) {
    scene.add
      .text(
        at.x,
        at.y,
        "GRANNY'S SPIN SPLASH",
        textStyle('displayL', COLOUR_HEX.grannyPink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    return;
  }
  const wordmark = scene.add.image(at.x, at.y, SPRITE_KEYS.titleWordmark);
  wordmark.setScale(height / wordmark.height);
}

/** What Home's Granny needs. */
export interface HomeGrannyConfig {
  readonly grannyId: string;
  readonly gunId: string;
  /** A tap on her opens the granny picker. */
  readonly onTap: () => void;
  /** Where she stands and how tall (homeLayout.ts). */
  readonly at: Spot & { readonly height: number };
}

/** The chosen granny's front pose, gently bobbing, with her gun; a tap on her opens the picker. */
export function buildGranny(scene: Phaser.Scene, config: HomeGrannyConfig): void {
  const key = SPRITE_KEYS.grannyPose(config.grannyId, 'front');
  if (!scene.textures.exists(key)) return;
  const { x, y, height } = config.at;
  const granny = scene.add.image(x, y, key);
  granny.setScale(height / granny.height);
  const gun = buildGun(
    scene,
    config.gunId,
    x + height * GUN_HAND_X,
    y + height * GUN_HAND_Y,
    height,
  );
  scene.tweens.add({
    targets: gun ? [granny, gun] : [granny],
    y: `-=${GRANNY_BOB_PX}`,
    duration: GRANNY_BOB_MS,
    ease: EASE.standardOut,
    yoyo: true,
    repeat: -1,
  });
  const zone = scene.add
    .zone(x, y, granny.displayWidth, height)
    .setInteractive({ useHandCursor: true });
  zone.on('pointerup', config.onTap);
}

/** The gun beside her hand; a picture not loaded yet is fetched and added when it arrives. */
function buildGun(
  scene: Phaser.Scene,
  gunId: string,
  x: number,
  y: number,
  grannyHeight: number,
): Phaser.GameObjects.Image | null {
  const key = SPRITE_KEYS.gun(gunId);
  const place = (): Phaser.GameObjects.Image => {
    const image = scene.add.image(x, y, key).setRotation(GUN_TILT);
    image.setScale((grannyHeight * GUN_WIDTH_SHARE) / image.width);
    return image;
  };
  if (scene.textures.exists(key)) return place();
  fetchGunArt(scene, [gunId], () => {
    if (scene.textures.exists(key)) place();
  });
  return null;
}
