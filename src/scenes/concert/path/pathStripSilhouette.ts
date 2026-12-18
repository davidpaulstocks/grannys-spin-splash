/** The silhouette of the prize a record holds: the blaster's own picture in Ink when it is loaded, else the kind's drawn shape. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { GUN_LADDER } from '../../../entities/gun/gun.data';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { PrizeContents } from '../prizePath.data';
import { PATH_ART } from './pathStripArt';

/** The shape's drawn size (see `pathStripArt`). */
const ICON_DRAW = 48;

/** The next blaster up the ladder that `owned` does not hold, or null. */
function nextBlasterId(owned: readonly string[]): string | null {
  return GUN_LADDER.find((g) => !owned.includes(g.id))?.id ?? null;
}

/** A silhouette picture of `prize`, `size` px across, centred on (0, 0) until placed. */
export function addSilhouette(
  scene: Phaser.Scene,
  prize: PrizeContents,
  size: number,
  ownedGuns: readonly string[],
): Phaser.GameObjects.Image {
  if (prize.kind === 'blaster') {
    const id = nextBlasterId(ownedGuns);
    const key = id === null ? null : SPRITE_KEYS.gun(id);
    if (key !== null && scene.textures.exists(key)) {
      const image = scene.add.image(0, 0, key).setTintFill(COLOUR.ink);
      return image.setScale(size / Math.max(image.width, image.height));
    }
  }
  return scene.add
    .image(0, 0, PATH_ART.icon(prize.kind))
    .setScale((size / ICON_DRAW) * BAKED_SCALE);
}
