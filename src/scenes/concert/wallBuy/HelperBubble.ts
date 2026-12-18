/**
 * The floating helper bubble of mouse-mode buying: the newest bandleader's face in a bubble beside
 * the ghost seat with its price under it. It shows only while the next helper level is affordable;
 * it bobs, lifts under the pointer, and a click buys. The press is claimed so it is never a blast.
 */

import Phaser from 'phaser';

import type { InputManager } from '../../../systems/InputManager';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { textStyle } from '../../../utils/typography';
import { coin, disc, plate } from './wallBuyArt';
import {
  BOUNCE_MS,
  BUBBLE_BOUNCE,
  BUBBLE_DEPTH,
  BUBBLE_RADIUS,
  HOVER_MS,
  HOVER_SCALE,
  PRESS_SCALE,
  TAG_HEIGHT,
} from './wallBuy.data';
import type { Circle } from './wallBuyRules';

const FACE_SHARE = 1.5;
const TAG_GAP = 4;
const TAG_PAD = 36;

export class HelperBubble {
  private _box: Phaser.GameObjects.Container | null = null;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _pictureKey: string | null = null;
  private _tag: Phaser.GameObjects.Text | null = null;
  private _spot: Circle | null = null;
  private _hover = false;
  private _tween: Phaser.Tweens.Tween | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _input: InputManager,
    private readonly _onPress: () => void,
  ) {}

  /** The bubble's centre (a pour flies its coins here). */
  get point(): { x: number; y: number } {
    return this._spot ? { x: this._spot.x, y: this._spot.y } : { x: 0, y: 0 };
  }

  /** True while the bubble is on screen. */
  get visible(): boolean {
    return this._box?.visible ?? false;
  }

  /** Shows the bubble at `spot` for `price` (null spot or price hides it). */
  show(spot: Circle | null, price: number | null, pictureKey: string | null): void {
    if (!spot || price === null) {
      this._box?.setVisible(false);
      return;
    }
    if (!this._box || !this._spot || this._spot.x !== spot.x || this._spot.y !== spot.y) {
      this._build(spot);
    }
    const box = this._box;
    if (!box) return;
    this._setPicture(pictureKey);
    this._tag?.setText(formatCount(price, 7));
    if (!box.visible) {
      box.setVisible(true).setScale(0);
      this._scene.tweens.add({
        targets: box,
        scale: 1,
        duration: HOVER_MS * 2,
        ease: 'Back.easeOut',
      });
      this._scene.time.delayedCall(HOVER_MS * 2, () => this._look());
    }
  }

  /** A purchase: a quick pop. */
  pop(): void {
    const box = this._box;
    if (!box) return;
    this._tween?.stop();
    this._scene.tweens.add({
      targets: box,
      scale: HOVER_SCALE * 1.15,
      duration: HOVER_MS,
      yoyo: true,
      onComplete: () => box.setScale(1),
    });
  }

  /** Takes the bubble away. */
  destroy(): void {
    this._tween?.stop();
    this._box?.destroy();
    this._box = null;
  }

  private _build(spot: Circle): void {
    this._tween?.stop();
    this._box?.destroy();
    this._spot = spot;
    this._pictureKey = null;
    this._picture = null;
    const tagY = spot.r + TAG_GAP + TAG_HEIGHT / 2;
    const pill = plate(this._scene, spot.r * 1.5, TAG_HEIGHT, COLOUR.cloud).setY(tagY);
    const icon = coin(this._scene).setPosition(-spot.r * 0.5 + TAG_PAD / 2, tagY);
    this._tag = this._scene.add
      .text(icon.x + TAG_PAD / 2, tagY, '', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0, 0.5);
    const zone = this._scene.add.zone(0, 0, spot.r * 2, spot.r * 2).setInteractive({
      hitArea: new Phaser.Geom.Circle(spot.r, spot.r, spot.r),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
      useHandCursor: true,
    });
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this._input.claimPointer(pointer.id);
      this._box?.setScale(PRESS_SCALE);
    });
    zone.on('pointerup', () => {
      this._box?.setScale(this._hover ? HOVER_SCALE : 1);
      this._onPress();
    });
    zone.on('pointerover', () => {
      this._hover = true;
      this._look();
    });
    zone.on('pointerout', (pointer: Phaser.Input.Pointer) => {
      this._input.releasePointer(pointer.id);
      this._hover = false;
      this._look();
    });
    this._box = this._scene.add
      .container(spot.x, spot.y, [
        disc(this._scene, spot.r, COLOUR.mintGreen),
        pill,
        icon,
        this._tag,
        zone,
      ])
      .setDepth(BUBBLE_DEPTH)
      .setVisible(false);
  }

  private _look(): void {
    const box = this._box;
    if (!box || !box.visible) return;
    this._tween?.stop();
    this._tween = this._hover
      ? this._scene.tweens.add({ targets: box, scale: HOVER_SCALE, duration: HOVER_MS })
      : this._scene.tweens.add({
          targets: box,
          scale: BUBBLE_BOUNCE,
          duration: BOUNCE_MS,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
  }

  private _setPicture(key: string | null): void {
    const usable = key && this._scene.textures.exists(key) ? key : null;
    if (usable === this._pictureKey && this._picture) return;
    this._pictureKey = usable;
    this._picture?.destroy();
    this._picture = null;
    if (!usable || !this._box) return;
    const image = this._scene.add.image(0, 0, usable);
    const size = BUBBLE_RADIUS * FACE_SHARE;
    image.setScale(Math.min(size / image.width, size / image.height));
    this._picture = image;
    this._box.addAt(image, 1);
  }
}
