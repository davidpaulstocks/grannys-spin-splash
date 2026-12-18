/**
 * The blaster in Granny's hands as a buy target (mouse mode): while the next blaster can be bought
 * a gold glow bounces behind the rig, a small price tag hovers over it, and a click on the rig buys.
 * The hit zone exists only while the blaster is affordable, so a press at the bottom is a blast
 * the rest of the time; a press on it is claimed, so it is never also a blast.
 */

import type Phaser from 'phaser';

import type { InputManager } from '../../../systems/InputManager';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import type { BuyRect } from '../buyBarLayout';
import { coin, glow, plate } from './wallBuyArt';
import {
  BOUNCE_MS,
  GLOW_ALPHA,
  GLOW_BOUNCE,
  GLOW_SPAN,
  HOVER_MS,
  RIG_GLOW_DEPTH,
  RIG_TARGET_DEPTH,
  TAG_GAP,
  TAG_HEIGHT,
} from './wallBuy.data';

const TAG_WIDTH_PAD = 64;
const TAG_COIN_X = 14;

export class RigBuyTarget {
  private _glow: Phaser.GameObjects.Image | null = null;
  private _tag: Phaser.GameObjects.Container | null = null;
  private _label: Phaser.GameObjects.Text | null = null;
  private _zone: Phaser.GameObjects.Zone | null = null;
  private _on = false;
  private _rect: BuyRect = { x: 0, y: 0, width: 0, height: 0 };
  private _tween: Phaser.Tweens.Tween | null = null;
  private _hover = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _input: InputManager,
    private readonly _onPress: () => void,
  ) {}

  /** The rig's centre (a pour flies its coins here). */
  get point(): { x: number; y: number } {
    return { x: this._rect.x + this._rect.width / 2, y: this._rect.y + this._rect.height / 2 };
  }

  /** True while the blaster is offered. */
  get on(): boolean {
    return this._on;
  }

  /** Stands the target on the rig's footprint (rebuilt, since the glow and zone are size-specific). */
  place(rect: BuyRect): void {
    const was = this._on;
    const text = this._label?.text ?? '';
    this._clear();
    this._rect = rect;
    if (was) this.set(true, text);
  }

  /** Offers the blaster (true, with its price text) or takes the offer away. */
  set(on: boolean, price: string): void {
    if (!on) {
      if (this._on) this._clear();
      return;
    }
    if (!this._on) this._build(price);
    this._label?.setText(price);
  }

  /** A purchase: the glow flares once. */
  pop(): void {
    if (!this._glow) return;
    this._tween?.stop();
    this._scene.tweens.add({
      targets: this._glow,
      scale: this._glow.scale * 1.5,
      alpha: 0,
      duration: HOVER_MS * 3,
    });
  }

  /** Takes it all away. */
  destroy(): void {
    this._clear();
  }

  private _build(price: string): void {
    const r = this._rect;
    const cx = r.x + r.width / 2;
    const cy = r.y + r.height / 2;
    this._on = true;
    const span = (r.width * GLOW_SPAN) / 2;
    this._glow = glow(this._scene, span).setPosition(cx, cy + r.height * 0.1);
    this._glow.setDepth(RIG_GLOW_DEPTH).setAlpha(GLOW_ALPHA);
    this._label = this._scene.add
      .text(0, 0, price, textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0, 0.5);
    const width = this._label.width + TAG_WIDTH_PAD;
    const icon = coin(this._scene).setPosition(-width / 2 + TAG_COIN_X + 14, 0);
    this._label.setX(icon.x + 20);
    this._tag = this._scene.add
      .container(cx, r.y - TAG_GAP - TAG_HEIGHT / 2 + 24, [
        plate(this._scene, width, TAG_HEIGHT, COLOUR.mintGreen),
        icon,
        this._label,
      ])
      .setDepth(RIG_TARGET_DEPTH + 1);
    this._zone = this._scene.add
      .zone(cx, cy, r.width, r.height)
      .setDepth(RIG_TARGET_DEPTH)
      .setInteractive({ useHandCursor: true });
    this._zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this._input.claimPointer(pointer.id);
    });
    this._zone.on('pointerup', () => this._onPress());
    this._zone.on('pointerover', () => {
      this._hover = true;
      this._pulse();
    });
    this._zone.on('pointerout', (pointer: Phaser.Input.Pointer) => {
      this._input.releasePointer(pointer.id);
      this._hover = false;
      this._pulse();
    });
    this._pulse();
  }

  private _pulse(): void {
    const glowImage = this._glow;
    if (!glowImage || !this._tag) return;
    this._tween?.stop();
    glowImage.setScale(1);
    const lift = this._hover ? GLOW_BOUNCE * 1.1 : GLOW_BOUNCE;
    this._tween = this._scene.tweens.add({
      targets: [glowImage, this._tag],
      scale: lift,
      duration: BOUNCE_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private _clear(): void {
    this._tween?.stop();
    this._tween = null;
    this._glow?.destroy();
    this._tag?.destroy();
    this._zone?.destroy();
    this._glow = null;
    this._tag = null;
    this._zone = null;
    this._label = null;
    this._on = false;
    this._hover = false;
  }
}
