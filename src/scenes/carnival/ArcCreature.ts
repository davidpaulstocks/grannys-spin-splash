/**
 * The creature in the cage. It is adopted as soon as its picture exists (the art gate can build the
 * stage while pictures are still arriving), stands inside the bars (above the cage's back layer, below
 * its front layer and padlocks) in every phase, pleads gently and hops when a padlock breaks.
 */

import Phaser from 'phaser';

import { leaderKey } from './carnivalLoad';
import { pleadPose, shouldAdopt } from './creatureRules';

export class ArcCreature {
  private _img: Phaser.GameObjects.Image | null = null;
  private _base = 1;
  private _sinceBreak = Infinity;
  private readonly _key: string;

  constructor(
    private readonly _scene: Phaser.Scene,
    placeId: string,
    private readonly _cageH: number,
    private readonly _share: number,
    private _depth: number,
  ) {
    this._key = leaderKey(placeId);
    this._adopt();
  }

  private _adopt(): void {
    if (!shouldAdopt(!!this._img, this._scene.textures.exists(this._key))) return;
    const img = this._scene.add.image(0, 0, this._key).setDepth(this._depth).setOrigin(0.5, 1);
    this._base = (this._cageH * this._share) / img.height;
    img.setScale(this._base);
    this._img = img;
  }

  /** A padlock broke: the creature hops for joy. */
  cheer(): void {
    this._sinceBreak = 0;
  }

  setDepth(d: number): void {
    this._depth = d;
    this._img?.setDepth(d);
  }

  /** One frame: standing on `floorY` at x, `m` the cage's swell, `hidden` while the cold open holds it back. */
  update(
    dt: number,
    age: number,
    x: number,
    floorY: number,
    m: number,
    cower: number,
    hidden: boolean,
  ): void {
    this._adopt();
    const img = this._img;
    if (!img) return;
    this._sinceBreak += dt;
    const p = pleadPose(age, this._sinceBreak, cower);
    img
      .setPosition(x + Math.sin(age * 31) * 3 * cower, floorY - p.lift * m)
      .setRotation(p.rotation)
      .setScale(this._base * m * p.sx, this._base * m * p.sy)
      .setAlpha(1)
      .clearTint()
      .setVisible(!hidden);
  }

  /** Dances after the cage bursts (the creature's celebration). */
  celebrate(age: number, x: number, floorY: number, m: number): void {
    const img = this._img;
    if (!img) return;
    img
      .setPosition(x, floorY - Math.abs(Math.sin(age * 8)) * 40)
      .setRotation(Math.sin(age * 5) * 0.14)
      .setScale(this._base * m)
      .setVisible(true);
  }

  get image(): Phaser.GameObjects.Image | null {
    return this._img;
  }

  destroy(): void {
    this._img?.destroy();
  }
}
