/** The Gold Record as a picture of a given size: the painted one when loaded, else the drawn stand-in. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { uiKey } from '../uiArt';
import { PATH_ART } from './pathStripArt';

/** The painted record's disc fills this share of its picture (the rest is sparkles). */
const PAINTED_DISC_SHARE = 0.84;
/** The stand-in's disc is drawn this wide in logical px. */
const STAND_IN_DIAMETER = 126;

/** A record whose disc measures `size` px across, centred on (0, 0) until placed. */
export function addRecord(scene: Phaser.Scene, size: number): Phaser.GameObjects.Image {
  const painted = uiKey(scene, 'record');
  if (painted) {
    const image = scene.add.image(0, 0, painted);
    return image.setScale(size / PAINTED_DISC_SHARE / Math.max(image.width, image.height));
  }
  return scene.add.image(0, 0, PATH_ART.record).setScale((size / STAND_IN_DIAMETER) * BAKED_SCALE);
}
