/**
 * One guest star on stage: its picture (its own painting, or a bandleader's as a stand-in) under a
 * gold tint with a star badge, a spotlight beam over it, a bounce on the beat during its solo, the
 * gold stage wash, an Encore button, a bow or a shrug at the end and the signed photo that flies to
 * the pause button. Everything drawn is a baked picture; only positions and alphas change.
 */

import Phaser from 'phaser';

import { createButton } from '../../../ui/Button';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { pausePoint } from '../../game/gigLayout';
import {
  GUEST_BOUNCE_PX,
  GUEST_DEPTH,
  GUEST_ENCORE_BUTTON_GAP,
  GUEST_PHOTO_MS,
  GUEST_TINT,
  GUEST_WASH_ALPHA,
  guestPictureKey,
  type GuestDef,
} from './guest.data';
import { BADGE_KEY, BEAM_KEY, PHOTO_KEY, WASH_KEY, bakeGuestArt } from './guestArt';
import { bounceLift } from './guestBounce';
import type { GuestSpot } from './guestLayout';

const BEAM_ALPHA = 0.5;
const DROP_MS = 500;
const BOW_DEG = 18;
const SHRUG_MS = 450;
const BADGE_SHARE = 0.32;
const NAME_GAP = 14;
const NAME_MS = 2600;
const PHOTO_PICTURE_SHARE = 0.75;
const PHOTO_SIZE = 80;
/** Half the Encore button's drawn width, so it clears the guest. */
const ENCORE_HALF_W = 90;

export class GuestStar {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _beam: Phaser.GameObjects.Image;
  private readonly _wash: Phaser.GameObjects.Image;
  private readonly _picture: Phaser.GameObjects.Image;
  private _encore: Phaser.GameObjects.Container | null = null;
  private _bouncing = false;

  public constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _def: GuestDef,
    private readonly _spot: GuestSpot,
    private readonly _onEncore: () => void,
  ) {
    bakeGuestArt(_scene);
    const key = guestPictureKey(_def);
    const hasPicture = _scene.textures.exists(key);
    this._beam = _scene.add
      .image(_spot.x, _spot.footY - _spot.height / 2, BEAM_KEY)
      .setDisplaySize(_spot.height * 1.1, _spot.height * 1.6)
      .setTint(GUEST_TINT)
      .setDepth(GUEST_DEPTH - 1)
      .setAlpha(0);
    this._wash = _scene.add
      .image(view.centreX, view.centreY, WASH_KEY)
      .setDisplaySize(view.width, view.height)
      .setTint(COLOUR.sunnyGold)
      .setDepth(GUEST_DEPTH - 2)
      .setAlpha(0);
    this._picture = hasPicture
      ? _scene.add.image(0, 0, key).setOrigin(0.5, 1).setTint(GUEST_TINT)
      : _scene.add.image(0, -_spot.height / 2, BADGE_KEY).setScale(BAKED_SCALE * 4);
    if (hasPicture) this._picture.setScale(_spot.height / this._picture.height);
    const badge = _scene.add
      .image(this._picture.displayWidth * 0.4, -_spot.height * 0.92, BADGE_KEY)
      .setScale(BAKED_SCALE * ((_spot.height * BADGE_SHARE) / 52));
    this._box = _scene.add
      .container(_spot.x, _spot.footY - view.height, [this._picture, badge])
      .setDepth(GUEST_DEPTH)
      .setAlpha(0);
    this._showName();
  }

  /** The guest's centre, for the port and the effects. */
  public get centre(): { x: number; y: number } {
    return { x: this._spot.x, y: this._spot.footY - this._spot.height / 2 };
  }

  /** It drops in under its beam. */
  public arrive(): void {
    this._scene.tweens.add({ targets: this._beam, alpha: BEAM_ALPHA, duration: DROP_MS });
    this._scene.tweens.add({
      targets: this._box,
      y: this._spot.footY,
      alpha: 1,
      duration: DROP_MS,
      ease: 'Back.Out',
    });
  }

  /** It was booked: the stage lights turn gold and the guest starts to bounce. */
  public startSolo(): void {
    this._bouncing = true;
    this._scene.tweens.add({ targets: this._wash, alpha: GUEST_WASH_ALPHA, duration: DROP_MS });
  }

  /** The encore button shows while the guest can be kept on (`on`), else is put away. */
  public showEncore(on: boolean): void {
    if (on && !this._encore) {
      const button = createButton(this._scene, {
        x: this._spot.x - this._spot.height * 0.5 - GUEST_ENCORE_BUTTON_GAP - ENCORE_HALF_W,
        y: this._spot.footY - this._spot.height / 2,
        label: '',
        icon: 'clapper',
        variant: 'reward',
        size: 'lg',
        onClick: () => this._onEncore(),
      });
      this._encore = button.setDepth(GUEST_DEPTH + 1);
    } else if (!on && this._encore) {
      this._encore.destroy();
      this._encore = null;
    }
  }

  /** One frame: the bounce on the beat while the solo plays. */
  public update(beatPhase: number): void {
    if (this._bouncing) this._picture.y = bounceLift(beatPhase, GUEST_BOUNCE_PX);
  }

  /** The solo is over: it bows and the lights go down. */
  public bow(): void {
    this._bouncing = false;
    this.showEncore(false);
    this._picture.y = 0;
    this._scene.tweens.add({
      targets: this._box,
      angle: BOW_DEG,
      yoyo: true,
      duration: SHRUG_MS * 1.5,
    });
    this._scene.tweens.add({ targets: this._wash, alpha: 0, duration: DROP_MS });
  }

  /** Not booked in time: it shrugs and leaves. */
  public shrug(): void {
    this._scene.tweens.add({
      targets: this._box,
      angle: { from: -6, to: 6 },
      yoyo: true,
      repeat: 1,
      duration: SHRUG_MS / 2,
    });
  }

  /** It goes: the beam fades and the guest rises out of sight. */
  public leave(onGone: () => void): void {
    this._scene.tweens.add({ targets: this._beam, alpha: 0, duration: DROP_MS });
    this._scene.tweens.add({
      targets: this._box,
      y: this._spot.footY - view.height,
      alpha: 0,
      duration: DROP_MS,
      ease: 'Quad.In',
      onComplete: onGone,
    });
  }

  /** The signed photo (the picture in a white frame with a gold star) flies from the guest to the pause button. */
  public flyPhoto(): void {
    const scene = this._scene;
    const to = pausePoint();
    const frame = scene.add.image(0, 0, PHOTO_KEY).setScale(BAKED_SCALE * (PHOTO_SIZE / 80));
    const parts: Phaser.GameObjects.GameObject[] = [frame];
    if (scene.textures.exists(guestPictureKey(this._def))) {
      const inner = scene.add.image(0, 0, guestPictureKey(this._def));
      inner.setScale((PHOTO_SIZE * PHOTO_PICTURE_SHARE) / Math.max(inner.width, inner.height));
      parts.push(inner);
    }
    parts.push(
      scene.add.image(PHOTO_SIZE * 0.4, -PHOTO_SIZE * 0.4, BADGE_KEY).setScale(BAKED_SCALE * 0.7),
    );
    const photo = scene.add
      .container(this.centre.x, this.centre.y, parts)
      .setDepth(GUEST_DEPTH + 2);
    scene.tweens.add({
      targets: photo,
      x: to.x,
      y: to.y,
      scale: 0.4,
      alpha: 0.2,
      duration: GUEST_PHOTO_MS,
      ease: 'Quad.In',
      onComplete: () => photo.destroy(),
    });
  }

  /** Removes everything this guest drew. */
  public destroy(): void {
    this._scene.tweens.killTweensOf([this._box, this._beam, this._wash]);
    this._encore?.destroy();
    this._box.destroy();
    this._beam.destroy();
    this._wash.destroy();
  }

  private _showName(): void {
    const name = this._scene.add
      .text(
        this._spot.x,
        this._spot.footY - this._spot.height - NAME_GAP,
        this._def.name,
        textStyle('bodyL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
      )
      .setOrigin(0.5, 1)
      .setDepth(GUEST_DEPTH + 1);
    this._scene.tweens.add({
      targets: name,
      alpha: 0,
      delay: NAME_MS,
      duration: DROP_MS,
      onComplete: () => name.destroy(),
    });
  }
}
