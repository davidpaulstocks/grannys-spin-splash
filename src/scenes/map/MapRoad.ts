/**
 * The road between two places (a line of small gold dots along a curve, pooled baked images) and
 * Granny, who stands beside the next place and hops along the road to it. The road lights up one
 * dot after another; Granny's hops follow the same curve.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { BAKED_SCALE } from '../../utils/bake';
import { RING_SIZE } from './mapMarks';
import { DOT_KEY, POINTER_KEY } from './placeArt';
import { ROAD_MAX_DOTS, dotLight, hopHeight, roadDots, roadPoint, type Point } from './mapRules';

/** Granny's height on the map, logical px. */
const GRANNY_HEIGHT = 110;
/** How far from a place's centre she stands, sideways. */
const GRANNY_BESIDE = RING_SIZE / 2 + 40;
/** Her feet stand this share of a place's size below its centre. */
const GRANNY_DROP = 0.3;
/** The hop along a road: how many, how high, and how long the whole walk takes, ms. */
const HOPS = 6;
const HOP_HEIGHT = 34;
export const HOP_MS = 1500;
/** The pointer over the next place bounces this far, and sits this far above the ring. */
const POINTER_BOUNCE = 14;
const POINTER_GAP = 40;
const POINTER_MS = 480;
const DOT_SCALE = 0.9;

export class MapRoad {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _granny: Phaser.GameObjects.Image | null;
  private readonly _pointer: Phaser.GameObjects.Image;
  private _pointerTween: Phaser.Tweens.Tween | null = null;
  private _count = 0;
  private _walk: Phaser.Tweens.Tween | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    grannyId: string,
  ) {
    for (let i = 0; i < ROAD_MAX_DOTS; i++) {
      const dot = _scene.add
        .image(0, 0, DOT_KEY)
        .setVisible(false)
        .setScale(BAKED_SCALE * DOT_SCALE);
      this._dots.push(dot);
      parent.add(dot);
    }
    const key = SPRITE_KEYS.grannyPose(grannyId, 'front');
    this._granny = _scene.textures.exists(key)
      ? _scene.add.image(0, 0, key).setOrigin(0.5, 1)
      : null;
    if (this._granny) {
      this._granny.setScale(GRANNY_HEIGHT / this._granny.height).setVisible(false);
      parent.add(this._granny);
    }
    this._pointer = _scene.add.image(0, 0, POINTER_KEY).setScale(BAKED_SCALE).setVisible(false);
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

  /** Granny stands beside a place: on the side with more room (`towards` is the map's middle across the axis). */
  standBeside(place: Point, side: 1 | -1): void {
    this._granny
      ?.setPosition(place.x + side * GRANNY_BESIDE, place.y + RING_SIZE * GRANNY_DROP)
      .setVisible(true);
  }

  /**
   * The side of a place Granny stands on, so she is never off the map: on the wide map to its left
   * (to its right at the far left); on the tall map toward the middle of the map's width.
   */
  static sideFor(wide: boolean, place: Point, thickness: number): 1 | -1 {
    if (wide) return place.x > GRANNY_BESIDE * 2 ? -1 : 1;
    return place.x < thickness / 2 ? 1 : -1;
  }

  /** Granny hops from beside `a` to beside `b` along the road, then `onDone`. */
  hopAlong(a: Point, b: Point, sideA: 1 | -1, sideB: 1 | -1, onDone: () => void): void {
    const granny = this._granny;
    if (!granny) {
      onDone();
      return;
    }
    const to = { x: b.x + sideB * GRANNY_BESIDE, y: b.y + RING_SIZE * GRANNY_DROP };
    const t = { v: 0 };
    this._walk?.stop();
    this._walk = this._scene.tweens.add({
      targets: t,
      v: 1,
      duration: HOP_MS,
      ease: 'Sine.InOut',
      onUpdate: () => {
        const at = roadPoint(a, b, t.v);
        const side = sideA + (sideB - sideA) * t.v;
        granny.setPosition(
          at.x + side * GRANNY_BESIDE,
          at.y + RING_SIZE * GRANNY_DROP - hopHeight(t.v, HOPS, HOP_HEIGHT),
        );
      },
      onComplete: () => {
        granny.setPosition(to.x, to.y);
        onDone();
      },
    });
  }

  /** The bouncing pointer above a place (null takes it away). */
  pointAt(place: Point | null): void {
    this._pointerTween?.stop();
    this._pointerTween = null;
    if (!place) {
      this._pointer.setVisible(false);
      return;
    }
    const y = place.y - RING_SIZE / 2 - POINTER_GAP;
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
    this._walk?.stop();
    this._pointerTween?.stop();
    for (const dot of this._dots) dot.destroy();
    this._granny?.destroy();
    this._pointer.destroy();
    this._dots.length = 0;
  }
}
