/** Where a hovering mouse is on the screen, and the spare backdrop the view needs round it to lean. */

import type Phaser from 'phaser';

import { view } from '../../utils/view';
import { BAND, CAM } from '../r3d.data';

/** The mouse from the middle to the edges (-1 to 1 each way); null for a finger or a mouse that has not moved. */
export function mouseAim(scene: Phaser.Scene): { x: number; y: number } | null {
  const p = scene.input.activePointer;
  if (p.wasTouch || p.moveTime === 0) return null;
  return { x: (p.x / scene.scale.width) * 2 - 1, y: (p.y / scene.scale.height) * 2 - 1 };
}

/** How far the lesson's demonstration pull is drawn (0 to 1), from its pouch's travel and the room below the muzzle. */
export function demoPull(backPx: number, muzzleY: number): number {
  return Math.max(0, Math.min(1, backPx / Math.max(1, (view.bottom - muzzleY) * BAND.demoShare)));
}

/** The painted backdrop fits the view exactly; this lets it out a little so a lean never shows its edge. */
export class SpareBackdrop {
  private _image: Phaser.GameObjects.Image | null = null;
  private _fit = 0;
  private _wide = 0;

  /** Checked each frame (a refit or a new picture sets the scale afresh); returns the px to spare. */
  keep(scene: Phaser.Scene): number {
    const back = scene.children.list[0] as Phaser.GameObjects.Image | undefined;
    if (!back || !('displayWidth' in back)) return 0;
    if (back !== this._image || back.scaleX !== this._wide) {
      this._image = back;
      this._fit = back.scaleX;
      const need = CAM.roomPx * 2;
      const k = Math.max(
        (view.width + need) / back.displayWidth,
        (view.height + need) / back.displayHeight,
        1,
      );
      back.setScale(this._fit * k);
      this._wide = back.scaleX;
    }
    return Math.min(back.displayWidth - view.width, back.displayHeight - view.height) / 2;
  }

  /** Puts the backdrop back to its fit. */
  restore(): void {
    if (this._image?.active && this._image.scaleX === this._wide) this._image.setScale(this._fit);
    this._image = null;
  }
}
