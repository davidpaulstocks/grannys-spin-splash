/**
 * The blaster's stand beside the cage: a small plinth holding a pencil sketch of the next blaster
 * on the ladder, from the place's first frame. When the box opens the sketch pops into colour; a
 * moment later the next sketch fades in. Baked plinth, one picture, one bob tween.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { fetchGunArt } from '../../../entities/gun/gunArtLoader';
import { bakeGraphicsRect, addBaked } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { RESTORE_DEPTH } from '../restore.data';
import type { Point } from '../restore.types';
import { STAND, STAND_POP } from './gifts.data';

const PLINTH_KEY = 'restore-stand-plinth';

export class BlasterStand {
  private readonly _box: Phaser.GameObjects.Container;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _id: string | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _at: Point,
  ) {
    bakeGraphicsRect(
      _scene,
      PLINTH_KEY,
      STAND.plinthHalfWidth + 4,
      STAND.plinthHeight / 2 + 4,
      (g) => {
        g.fillStyle(COLOUR.cloud, 0.9).fillRoundedRect(
          -STAND.plinthHalfWidth,
          -STAND.plinthHeight / 2,
          STAND.plinthHalfWidth * 2,
          STAND.plinthHeight,
          8,
        );
        g.lineStyle(3, COLOUR.softSlate, 1).strokeRoundedRect(
          -STAND.plinthHalfWidth,
          -STAND.plinthHeight / 2,
          STAND.plinthHalfWidth * 2,
          STAND.plinthHeight,
          8,
        );
      },
    );
    this._box = _scene.add.container(_at.x, _at.y).setDepth(RESTORE_DEPTH.leader);
    this._box.add(addBaked(_scene, PLINTH_KEY).setY(-STAND.plinthHeight / 2));
  }

  /** The id of the blaster whose sketch stands here now, or null. */
  get showing(): string | null {
    return this._id;
  }

  /** Where the stand's plinth stands. */
  get point(): Point {
    return this._at;
  }

  /** Puts a pencil sketch of `gunId` on the stand (its picture is fetched if it is not in yet); null clears it. */
  showSketch(gunId: string | null): void {
    this._id = gunId;
    this._drop();
    if (gunId === null) return;
    const key = SPRITE_KEYS.gun(gunId);
    const place = (): void => {
      if (this._id !== gunId || !this._box.active) return;
      this._drop();
      const image = this._scene.add
        .image(0, -STAND.plinthHeight - STAND.lift, key)
        .setOrigin(0.5, 1);
      image.setScale(
        Math.min(STAND.pictureWidth / image.width, STAND.pictureHeight / image.height),
      );
      image.setTintFill(STAND.sketchTint).setAlpha(0);
      this._box.add(image);
      this._picture = image;
      this._scene.tweens.add({ targets: image, alpha: STAND.sketchAlpha, duration: STAND.swapMs });
      this._scene.tweens.add({
        targets: image,
        y: image.y - STAND.bobPx,
        duration: STAND.bobMs,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    };
    if (this._scene.textures.exists(key)) place();
    else fetchGunArt(this._scene, [gunId], place);
  }

  /** The sketch pops into full colour (the box has opened). */
  colourUp(): void {
    const image = this._picture;
    if (!image) return;
    this._scene.tweens.killTweensOf(image);
    image.clearTint().setAlpha(1);
    const to = image.scale;
    this._scene.tweens.add({
      targets: image,
      scale: to * STAND_POP.scale,
      duration: STAND_POP.ms,
      yoyo: true,
    });
  }

  destroy(): void {
    this._drop();
    this._box.destroy();
  }

  private _drop(): void {
    if (!this._picture) return;
    this._scene.tweens.killTweensOf(this._picture);
    this._picture.destroy();
    this._picture = null;
  }
}
