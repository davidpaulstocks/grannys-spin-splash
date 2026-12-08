/**
 * One place on the map: its round picture in a ring (baked, `placeArt.ts`), its three small stars,
 * and the motions a place has: it swells when selected, breathes when it is the next to play, pops
 * when it opens and shakes its head when it is locked. A pure picture: the scene decides what is
 * tapped.
 */

import type Phaser from 'phaser';

import {
  MAP_STARS,
  PLACE_SIZE,
  PLACE_SIZE_LOCKED,
  STAR_ROW_HALF_HEIGHT,
  ensurePlaceTexture,
  ensureStarsTexture,
  type PlaceLook,
} from './placeArt';

/** How far under a place's centre its stars sit, and how big the stars are drawn. */
const STARS_DROP = 12;
const STARS_SCALE = 1.1;
/** A selected place swells to this scale. */
const SELECTED_SCALE = 1.18;
const SWELL_MS = 160;
/** The next place breathes between 1 and this scale. */
const BREATHE_SCALE = 1.07;
const BREATHE_MS = 640;
/** A tap on a place counts a little beyond its ring. */
const TAP_REACH = PLACE_SIZE / 2 + 8;
const POP_MS = 420;
const SHAKE_DEG = 7;
const SHAKE_MS = 60;

export class MapPlace {
  readonly container: Phaser.GameObjects.Container;
  private readonly _picture: Phaser.GameObjects.Image;
  private readonly _stars: Phaser.GameObjects.Image;
  private readonly _swell: Phaser.GameObjects.Container;
  private readonly _breath: Phaser.GameObjects.Container;
  private _breathing: Phaser.Tweens.Tween | null = null;
  private _look: PlaceLook;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    readonly id: string,
    readonly x: number,
    readonly y: number,
    look: PlaceLook,
    stars: number,
  ) {
    this._look = look;
    this._picture = _scene.add.image(0, 0, ensurePlaceTexture(_scene, id, look));
    this._stars = _scene.add.image(0, 0, ensureStarsTexture(_scene, stars)).setScale(STARS_SCALE);
    this._swell = _scene.add.container(0, 0, [this._picture]);
    this._breath = _scene.add.container(0, 0, [this._swell]);
    this.container = _scene.add.container(x, y, [this._breath, this._stars]);
    parent.add(this.container);
    this._apply(look, stars);
  }

  /** What the place looks like now. */
  get look(): PlaceLook {
    return this._look;
  }

  /** True when a point in map space is on this place (a little beyond its ring). */
  contains(px: number, py: number): boolean {
    return Math.hypot(px - this.x, py - this.y) <= TAP_REACH;
  }

  /** Changes the look and the stars shown: a restored place takes its gold ring, an opened one its colour. */
  setLook(look: PlaceLook, stars: number): void {
    this._look = look;
    this._picture.setTexture(ensurePlaceTexture(this._scene, this.id, look));
    this._stars.setTexture(ensureStarsTexture(this._scene, stars));
    this._apply(look, stars);
  }

  /** The place swells (selected) or settles. */
  setSelected(selected: boolean): void {
    this._scene.tweens.add({
      targets: this._swell,
      scale: selected ? SELECTED_SCALE : 1,
      duration: SWELL_MS,
      ease: 'Back.Out',
    });
  }

  /** The next place to play breathes gently; any other stands still. */
  setBreathing(on: boolean): void {
    if (on === (this._breathing !== null)) return;
    if (!on) {
      this._breathing?.stop();
      this._breathing = null;
      this._breath.setScale(1);
      return;
    }
    this._breathing = this._scene.tweens.add({
      targets: this._breath,
      scale: BREATHE_SCALE,
      duration: BREATHE_MS,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
  }

  /** A pop: the place springs in from nothing. */
  pop(): void {
    this.container.setScale(0);
    this._scene.tweens.add({
      targets: this.container,
      scale: 1,
      duration: POP_MS,
      ease: 'Back.Out',
    });
  }

  /** A locked place wobbles to say not yet. */
  shake(): void {
    this.container.setAngle(0);
    this._scene.tweens.add({
      targets: this.container,
      angle: SHAKE_DEG,
      duration: SHAKE_MS,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.container.setAngle(0),
    });
  }

  /** Where the pointer over the next place hangs, a little above the place. */
  get top(): number {
    return this.y - PLACE_SIZE / 2;
  }

  destroy(): void {
    this._breathing?.stop();
    this._scene.tweens.killTweensOf([this._swell, this._breath, this.container]);
    this.container.destroy();
  }

  private _apply(look: PlaceLook, stars: number): void {
    const size = look === 'locked' ? PLACE_SIZE_LOCKED : PLACE_SIZE;
    this._picture.setDisplaySize(size, size);
    this._stars.setY(size / 2 + STARS_DROP + STAR_ROW_HALF_HEIGHT * STARS_SCALE);
    this._stars.setVisible(look !== 'locked' || stars > MAP_STARS);
  }
}
