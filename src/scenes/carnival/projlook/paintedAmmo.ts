/**
 * A launcher's painted projectile (its new art, `public/sprites/launchers/ammo/<id>.webp`, flying right)
 * worn by its bombs in flight and by the shot in the pouch or the cup, in place of the baked balloon,
 * and sized as the baked body of its shape is. Null keeps the baked one: no projectile painted, or its
 * picture not in yet (it is then fetched, and the next bomb wears it).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, textureIsLive } from '../../../utils/bake';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { newArtAmmo, paintedTexR, type Picture } from '../launchers/art/newArtRules';
import type { ShapeId } from './look.types';
import { SHAPES } from './shapes.data';

export interface PaintedAmmo {
  readonly key: string;
  /** The body radius the picture stands for (`paintedTexR`), as a baked body's `r`. */
  readonly r: number;
}

/** Pictures already asked for, so a bomb thrown while one is on its way does not ask again. */
const asked = new Set<string>();

function fetchOnce(scene: Phaser.Scene, pic: Picture): void {
  if (asked.has(pic.key)) return;
  asked.add(pic.key);
  addPictureDecoded(scene, pic.key, pic.path, () => {
    queuePicture(scene, pic.key, pic.path);
    if (!scene.load.isLoading()) scene.load.start();
  });
}

/** Launcher `gunId`'s painted projectile, sized for a bomb of baked shape `shape`, or null (see the file's note). */
export function paintedAmmoFor(
  scene: Phaser.Scene,
  gunId: string,
  shape: ShapeId,
): PaintedAmmo | null {
  const pic = newArtAmmo(gunId);
  if (!pic) return null;
  if (!textureIsLive(scene, pic.key)) {
    fetchOnce(scene, pic);
    return null;
  }
  const src = scene.textures.get(pic.key).getSourceImage() as { width: number; height: number };
  return {
    key: pic.key,
    r: paintedTexR(Math.max(src.width, src.height), SHAPES[shape].reach, BAKED_SCALE),
  };
}
