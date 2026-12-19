/**
 * The pooled blot pictures Colour returning erases a dry layer with, shared by the Show's
 * backdrop and the map: set a picture up for each blot, erase them all from a low-resolution
 * render texture, and take the pictures and their baked textures away again.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, textureIsLive } from '../../utils/bake';
import { blotScale, type BlotSpec } from './bloomRules';
import { bakeBlots } from './blotArt';
import { imageIsDrawable } from './blotFrame';
import { BLOT_BODY_PX, BLOT_KEY_PREFIX, BLOT_VARIANTS, SEED_STEP } from './blotArt';

/** Blots turn slowly, so their outlines never freeze. */
const TURN_RATE = 0.00018;

/** Where blots land in a mask: its top-left corner in logical px, the share of logical size it is drawn at, and the clock. */
export interface BlotFrame {
  readonly originX: number;
  readonly originY: number;
  readonly maskScale: number;
  readonly time: number;
}

export class BlotPool {
  private readonly _images: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _max: number,
  ) {}

  /** Sets up one picture for each spec (up to the pool's size) and returns the ones in use. */
  place(specs: readonly BlotSpec[], frame: BlotFrame): Phaser.GameObjects.Image[] {
    const used: Phaser.GameObjects.Image[] = [];
    // Another scene's clean-up may have removed the shared blot textures: bake them again first.
    if (!textureIsLive(this._scene, `${BLOT_KEY_PREFIX}0`)) bakeBlots(this._scene);
    const count = Math.min(specs.length, this._max);
    for (let i = 0; i < count; i++) {
      const spec = specs[i] as BlotSpec;
      let image: Phaser.GameObjects.Image | undefined = this._images[i];
      const key = `${BLOT_KEY_PREFIX}${i % BLOT_VARIANTS}`;
      if (image && (!textureIsLive(this._scene, key) || !imageIsDrawable(image))) {
        image.destroy();
        image = undefined;
      }
      if (!image) {
        image = this._scene.make.image({ key }, false).setOrigin(0.5);
        this._images[i] = image;
      }
      const turn = (i % 2 === 0 ? 1 : -1) * frame.time * TURN_RATE;
      image
        .setPosition(
          (spec.x - frame.originX) * frame.maskScale,
          (spec.y - frame.originY) * frame.maskScale,
        )
        .setScale(blotScale(spec.radius, BLOT_BODY_PX, frame.maskScale, BAKED_SCALE))
        .setRotation(i * SEED_STEP + turn);
      used.push(image);
    }
    return used;
  }

  /** Destroys the pictures (the baked textures are removed by `removeBlotTextures`). */
  destroy(): void {
    for (const image of this._images) image.destroy();
    this._images.length = 0;
  }
}

/** Redraws a mask: clears it, stamps the dry picture and erases the blots, so colour shows through them. */
export function redrawDryMask(
  mask: Phaser.GameObjects.RenderTexture,
  dryKey: string,
  blots: readonly Phaser.GameObjects.Image[],
): void {
  mask.clear();
  // A removed dry picture (its scene is gone) leaves the layer empty rather than throwing.
  if (!textureIsLive(mask.scene, dryKey)) return;
  mask.drawFrame(dryKey, undefined, 0, 0);
  const drawable = blots.filter(imageIsDrawable);
  if (drawable.length > 0) mask.erase(drawable);
}

/** Takes the baked blot textures off the scene. */
export function removeBlotTextures(scene: Phaser.Scene): void {
  for (let v = 0; v < BLOT_VARIANTS; v++) {
    const key = `${BLOT_KEY_PREFIX}${v}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
}
