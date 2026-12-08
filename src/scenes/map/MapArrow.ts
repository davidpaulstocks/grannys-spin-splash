/**
 * The arrow at the screen's edge that points toward the next place to play whenever that place is
 * off screen. It is the baked pointer turned toward the place, and it bobs toward it and back.
 * (Where it sits is `edgeArrow` in `walkRules.ts`.)
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import type { Point } from './mapRules';
import { POINTER_KEY } from './placeArt';
import { edgeArrow, type ScreenRect } from './walkExtras';

/** Above the map and the fade, under the controls' own parts. */
const DEPTH = 19;
const BOB_PX = 10;
const BOB_MS = 520;
/** The baked pointer points down; turned by this much plus the angle it points along that angle (0 is right). */
const POINTER_TURN = -Math.PI / 2;

export class MapArrow {
  private readonly _image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this._image = scene.add
      .image(0, 0, POINTER_KEY)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH)
      .setVisible(false);
  }

  /** Whether the arrow is showing. */
  get visible(): boolean {
    return this._image.visible;
  }

  /** Places the arrow for a target at `screen` (null for none) inside `rect`; it is hidden while the target is anywhere in `visible`. */
  update(timeMs: number, screen: Point | null, rect: ScreenRect, visible: ScreenRect): void {
    const arrow = screen ? edgeArrow(screen, rect, visible) : null;
    this._image.setVisible(arrow !== null);
    if (!arrow) return;
    const bob = Math.sin((timeMs / BOB_MS) * Math.PI * 2) * BOB_PX;
    this._image
      .setPosition(arrow.x + Math.cos(arrow.angle) * bob, arrow.y + Math.sin(arrow.angle) * bob)
      .setRotation(arrow.angle + POINTER_TURN);
  }

  destroy(): void {
    this._image.destroy();
  }
}
