/**
 * The road between two places (a line of small gold dots along a curve, pooled baked images) and
 * the bouncing pointer over the next place. The road lights up one dot after another.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { RING_SIZE } from './mapMarks';
import { DOT_KEY, POINTER_KEY } from './placeArt';
import { ROAD_MAX_DOTS, dotLight, roadDots, type Point } from './mapRules';

/** The pointer over the next place bounces this far, and sits this far above the ring. */
const POINTER_BOUNCE = 26;
const POINTER_GAP = 34;
/** The pointer is drawn this many times its baked size: big enough to be seen across the screen. */
const POINTER_SCALE = 1.7;
const POINTER_MS = 480;
const DOT_SCALE = 0.9;

export class MapRoad {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _pointer: Phaser.GameObjects.Image;
  private _pointerTween: Phaser.Tweens.Tween | null = null;
  private _count = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
  ) {
    for (let i = 0; i < ROAD_MAX_DOTS; i++) {
      const dot = _scene.add
        .image(0, 0, DOT_KEY)
        .setVisible(false)
        .setScale(BAKED_SCALE * DOT_SCALE);
      this._dots.push(dot);
      parent.add(dot);
    }
    this._pointer = _scene.add
      .image(0, 0, POINTER_KEY)
      .setScale(BAKED_SCALE * POINTER_SCALE)
      .setVisible(false);
    parent.add(this._pointer);
  }

  /** Lays the road's dots from `a` to `b`, all lit by `progress` (1 = all of them). */
  show(a: Point, b: Point, progress: number): void {
    const dots = roadDots(a, b);
    this._count = dots.length;
    this._dots.forEach((image, i) => {
      const at = dots[i];
      image.setVisible(at !== undefined);
      if (at) image.setPosition(at.x, at.y);
    });
    this.light(progress);
  }

  /** Lights the dots one after another: 0 none, 1 all. */
  light(progress: number): void {
    for (let i = 0; i < this._count; i++) {
      const lit = dotLight(i, this._count, progress);
      this._dots[i]
        ?.setAlpha(lit * 0.95 + (1 - lit) * 0.18)
        .setScale(BAKED_SCALE * DOT_SCALE * (0.6 + 0.4 * lit));
    }
  }

  /** Hides the road. */
  hide(): void {
    this._count = 0;
    for (const dot of this._dots) dot.setVisible(false);
  }

  /** The bouncing pointer above a place (null takes it away). */
  pointAt(place: Point | null): void {
    this._pointerTween?.stop();
    this._pointerTween = null;
    if (!place) {
      this._pointer.setVisible(false);
      return;
    }
    const y = place.y - RING_SIZE / 2 - POINTER_GAP - POINTER_BOUNCE;
    this._pointer.setPosition(place.x, y).setVisible(true);
    this._pointerTween = this._scene.tweens.add({
      targets: this._pointer,
      y: y - POINTER_BOUNCE,
      duration: POINTER_MS,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
  }

  destroy(): void {
    this._pointerTween?.stop();
    for (const dot of this._dots) dot.destroy();
    this._pointer.destroy();
    this._dots.length = 0;
  }
}
