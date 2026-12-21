/**
 * The pencil layer, drawn (the pure memory is `washGrid.ts`). A render texture over the backdrop
 * holds the picture as a pencil sketch, drawn once and never cleared; stamps only ERASE from it, so
 * colour shows through for good. Stamps queue as they land and are erased together, one batched
 * erase a redraw (every third frame on a slow device), from a fixed pool of blot pictures.
 */

import Phaser from 'phaser';

import { LOW_POWER, RENDER_SCALE } from '../../../config';
import { loadedBackgroundKey } from '../../../entities/world/worldBackgrounds';
import { textureIsLive } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { imageIsDrawable } from '../../show/blotFrame';
import { addSketchTexture, type PictureSource } from '../../show/sketchTexture';
import { RESTORE_DEPTH } from '../restore.data';
import { bakeBlobs, blobKey, blobsReady, removeBlobs } from './blobArt';
import {
  WASH_BLOB_HALF_PX,
  WASH_BLOB_VARIANTS,
  WASH_LOOK,
  WASH_MASK_SCALE,
  WASH_MIN_RADIUS_PX,
  WASH_POOL,
  WASH_REDRAW_FRAMES,
  WASH_REDRAW_FRAMES_LOW,
  WASH_SKETCH_KEY,
} from './wash.data';
import { blobScale } from './washRules';

/** One blot waiting to be erased: where (screen px) and how wide. */
export interface PendingStamp {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/** The most stamps kept waiting; the oldest go first past it (a flood never gets near). */
const MAX_PENDING = 3000;

export class WashLayer {
  private readonly _images: Phaser.GameObjects.Image[] = [];
  private _pending: PendingStamp[] = [];
  private _frame = 0;
  private _erases = 0;

  private constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _rt: Phaser.GameObjects.RenderTexture,
  ) {}

  /** Makes the layer for `worldId`'s loaded backdrop, or null where it is not loaded (the place then stays in colour). */
  static create(scene: Phaser.Scene, worldId: string): WashLayer | null {
    const key = loadedBackgroundKey(scene, worldId);
    if (!key || typeof document === 'undefined') return null;
    const source = scene.textures.get(key).getSourceImage() as PictureSource;
    const width = Math.round(view.width * WASH_MASK_SCALE);
    const height = Math.round(view.height * WASH_MASK_SCALE);
    if (!addSketchTexture(scene, WASH_SKETCH_KEY, source, width, height, 'cover', WASH_LOOK)) {
      return null;
    }
    bakeBlobs(scene);
    const rt = scene.add
      .renderTexture(view.left, view.top, width, height)
      .setOrigin(0, 0)
      .setScale(1 / WASH_MASK_SCALE)
      .setDepth(RESTORE_DEPTH.wash);
    rt.drawFrame(WASH_SKETCH_KEY, undefined, 0, 0);
    return new WashLayer(scene, rt);
  }

  /** How many batched erases have run (tests and the debug tools read it). */
  get erases(): number {
    return this._erases;
  }

  /** Stamps waiting for the next redraw. */
  get waiting(): number {
    return this._pending.length;
  }

  /** Queues a blot of `radius` px at (x, y), in screen px. */
  queue(x: number, y: number, radius: number): void {
    if (radius < WASH_MIN_RADIUS_PX) return;
    this._pending.push({ x, y, radius });
    if (this._pending.length > MAX_PENDING)
      this._pending.splice(0, this._pending.length - MAX_PENDING);
  }

  /** One frame: on a redraw frame, erases up to a pool's worth of waiting stamps in a single batch. */
  update(): void {
    this._frame++;
    if (this._pending.length === 0) return;
    if (this._frame % (LOW_POWER ? WASH_REDRAW_FRAMES_LOW : WASH_REDRAW_FRAMES) !== 0) return;
    this._eraseBatch(this._pending.splice(0, WASH_POOL));
  }

  /** Erases every stamp now, in as few batches as the pool allows (a rebuild after a restart). */
  flushAll(): void {
    while (this._pending.length > 0) this._eraseBatch(this._pending.splice(0, WASH_POOL));
  }

  /** Puts the pencil back (nothing is remembered) and drops what was waiting. */
  reset(): void {
    this._pending = [];
    if (textureIsLive(this._scene, WASH_SKETCH_KEY)) {
      this._rt.clear();
      this._rt.drawFrame(WASH_SKETCH_KEY, undefined, 0, 0);
    }
  }

  /** Takes the layer, its pictures and its textures off the scene. */
  destroy(): void {
    this._rt.destroy();
    for (const image of this._images) image.destroy();
    this._images.length = 0;
    if (this._scene.textures.exists(WASH_SKETCH_KEY)) this._scene.textures.remove(WASH_SKETCH_KEY);
    removeBlobs(this._scene);
  }

  private _eraseBatch(batch: readonly PendingStamp[]): void {
    if (!blobsReady(this._scene)) bakeBlobs(this._scene);
    const used: Phaser.GameObjects.Image[] = [];
    batch.forEach((stamp, i) => {
      let image: Phaser.GameObjects.Image | undefined = this._images[i];
      const key = blobKey(i % WASH_BLOB_VARIANTS);
      if (image && (!textureIsLive(this._scene, key) || !imageIsDrawable(image))) {
        image.destroy();
        image = undefined;
      }
      if (!image) {
        image = this._scene.make.image({ key }, false).setOrigin(0.5);
        this._images[i] = image;
      }
      image
        .setPosition(
          (stamp.x - view.left) * WASH_MASK_SCALE,
          (stamp.y - view.top) * WASH_MASK_SCALE,
        )
        .setScale(blobScale(stamp.radius, WASH_MASK_SCALE, WASH_BLOB_HALF_PX, RENDER_SCALE))
        .setRotation(i * 1.7);
      used.push(image);
    });
    if (used.length === 0) return;
    this._rt.erase(used);
    this._erases++;
  }
}
