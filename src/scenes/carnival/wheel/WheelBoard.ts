/**
 * The 5x5 board of the 25 worlds as a paper map: a tile for each, in the journey's order row by row,
 * showing the world's small picture in colour when it has been freed and as a grey pencil sketch when
 * not. Used for the wheel's map flight (camera, bus, trail) and, whole, as the collection board.
 */

import type Phaser from 'phaser';

import { worldThumbKey } from '../../../entities/world/worldBackgrounds';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { bakeTile } from './wheelArt';
import { BOARD_COLS, tileOf } from './wheelFrame';

/** One tile's pitch in the board's own units. */
export const PITCH = 100;
const PICTURE = 78;

/** A thumbnail cropped to a square (the pictures are 16:9), shown `side` px wide. */
export function squareThumb(
  scene: Phaser.Scene,
  id: string,
  side: number,
): Phaser.GameObjects.Image | null {
  const key = worldThumbKey(scene, id);
  if (!key) return null;
  const img = scene.add.image(0, 0, key);
  const h = img.height;
  img.setCrop((img.width - h) / 2, 0, h, h);
  img.setScale(side / h);
  return img;
}

export class WheelBoard {
  readonly root: Phaser.GameObjects.Container;
  private readonly _tiles: Phaser.GameObjects.Image[] = [];

  constructor(_scene: Phaser.Scene, done: ReadonlySet<string>) {
    this.root = _scene.add.container(0, 0);
    const half = ((BOARD_COLS - 1) * PITCH) / 2;
    MAP_PLACES.forEach((p, i) => {
      const t = tileOf(i);
      const x = t.col * PITCH - half;
      const y = t.row * PITCH - half;
      const isDone = done.has(p.id);
      this._tiles.push(
        _scene.add.image(x, y, bakeTile(_scene, PITCH * 0.92, isDone)).setScale(1 / 1),
      );
      this.root.add(this._tiles[i] as Phaser.GameObjects.Image);
      const pic = squareThumb(_scene, p.id, PICTURE);
      if (pic) {
        pic.setPosition(x, y);
        if (!isDone) pic.setTint(0x8a8798).setAlpha(0.55);
        this.root.add(pic);
      }
    });
  }

  /** Where tile column `col`, row `row` stands in the board's own units from its middle. */
  at(col: number, row: number): { x: number; y: number } {
    const half = ((BOARD_COLS - 1) * PITCH) / 2;
    return { x: col * PITCH - half, y: row * PITCH - half };
  }

  destroy(): void {
    this.root.destroy();
  }
}
