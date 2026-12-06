/**
 * The pictures that go in a choice card's slot: a granny's head and shoulders, a gun, a world's
 * thumbnail in a frame. Each is built centred on (0, 0) inside the picture area.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { fetchGunArt } from '../entities/gun/gunArtLoader';
import { COLOUR } from '../utils/colour';
import { CARD_PICTURE_HEIGHT, CARD_PICTURE_WIDTH } from './ChoiceCard';
import { ensureThumbTexture, VENUE_TILE_HEIGHT, VENUE_TILE_WIDTH } from './VenueTile';

/** How much of a granny's picture, from the top, shows: her head and shoulders. */
const HEAD_SHARE = 0.45;
const FRAME_PX = 4;
const FRAME_RADIUS = 12;
/** A world's thumbnail is this wide inside its frame. */
const THUMB_WIDTH = CARD_PICTURE_WIDTH;
const THUMB_HEIGHT = (THUMB_WIDTH * VENUE_TILE_HEIGHT) / VENUE_TILE_WIDTH;

/** The granny's head and shoulders: the top of her front pose, scaled to fill the picture area. */
export function addGrannyHead(
  scene: Phaser.Scene,
  slot: Phaser.GameObjects.Container,
  grannyId: string,
): void {
  const key = SPRITE_KEYS.grannyPose(grannyId, 'front');
  if (!scene.textures.exists(key)) return;
  const image = scene.add.image(0, -CARD_PICTURE_HEIGHT / 2, key).setOrigin(0.5, 0);
  const scale = CARD_PICTURE_WIDTH / image.width;
  const cropHeight = Math.min(image.height * HEAD_SHARE, CARD_PICTURE_HEIGHT / scale);
  image.setCrop(0, 0, image.width, cropHeight).setScale(scale);
  slot.add(image);
}

/** The gun's picture, as large as the area allows; a picture not loaded yet is fetched and added when it arrives. */
export function addGunPicture(
  scene: Phaser.Scene,
  slot: Phaser.GameObjects.Container,
  gunId: string,
): void {
  const key = SPRITE_KEYS.gun(gunId);
  const place = (): void => {
    if (!scene.textures.exists(key) || !slot.scene) return;
    const image = scene.add.image(0, 0, key);
    image.setScale(Math.min(CARD_PICTURE_WIDTH / image.width, CARD_PICTURE_HEIGHT / image.height));
    slot.add(image);
  };
  if (scene.textures.exists(key)) place();
  else fetchGunArt(scene, [gunId], place);
}

/** A world's thumbnail inside a 4 px Ink frame. */
export function addWorldThumb(
  scene: Phaser.Scene,
  slot: Phaser.GameObjects.Container,
  venueId: string,
): void {
  const key = ensureThumbTexture(scene, venueId);
  const frame = scene.add.graphics();
  frame.fillStyle(COLOUR.softSlate, 1);
  frame.fillRoundedRect(
    -THUMB_WIDTH / 2,
    -THUMB_HEIGHT / 2,
    THUMB_WIDTH,
    THUMB_HEIGHT,
    FRAME_RADIUS,
  );
  slot.add(frame);
  if (key) slot.add(scene.add.image(0, 0, key).setDisplaySize(THUMB_WIDTH, THUMB_HEIGHT));
  const ring = scene.add.graphics();
  ring.lineStyle(FRAME_PX, COLOUR.ink, 1);
  ring.strokeRoundedRect(
    -THUMB_WIDTH / 2,
    -THUMB_HEIGHT / 2,
    THUMB_WIDTH,
    THUMB_HEIGHT,
    FRAME_RADIUS,
  );
  slot.add(ring);
}
