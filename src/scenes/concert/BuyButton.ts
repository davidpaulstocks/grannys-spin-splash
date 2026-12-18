/**
 * One big button of the buy bar: a picture, a coin and a price, and a fill bar of how much of the
 * price the bank holds. Greyed (faded) while short, bouncing and green while it can be afforded.
 * Everything that sits on screen is baked (a plate, a coin, a pixel for the bars) and only
 * positions and scales change from frame to frame.
 */

import Phaser from 'phaser';

import type { InputManager } from '../../systems/InputManager';
import { addBaked, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { COIN_KEY, ensureBits, NOTE_KEY, PIXEL_KEY } from './buyButtonArt';
import { paintedFace, type UiName } from './uiArt';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import {
  BAR_DEPTH,
  BOUNCE_MS,
  BOUNCE_SCALE,
  READY_GAP_MS,
  READY_GLOW_ALPHA,
  SHORT_TINT,
  COIN_RADIUS,
  FILL_BAR_HEIGHT,
  FILL_BAR_INSET,
  PICTURE_BOX,
  PLATE_LIP,
  PLATE_OUTLINE,
  PLATE_RADIUS,
  POP_IN_MS,
  PRESS_SCALE,
  PURCHASE_POP_MS,
  PURCHASE_POP_SCALE,
  SHORT_ALPHA,
} from './buyBar.data';
import type { BuyRect } from './buyBarLayout';
import { glow } from './wallBuy/wallBuyArt';

const GLOW_SPAN_SHARE = 0.62;
const TRACK_ALPHA = 0.3;
const PICTURE_TOP = 20;
const PRICE_ROW_FROM_TOP = 80;
const BAR_FROM_BOTTOM = 18;
const COIN_GAP = 6;
const LIP_SHADE = 0.72;

/** What a button shows. */
export interface BuyButtonState {
  /** The price, or null when nothing is left to buy (the button is hidden then). */
  readonly price: number | null;
  readonly coins: number;
  /** A pour or a reveal is under way: no bouncing, no second purchase. */
  readonly busy: boolean;
}

/** A face: the painted one (a nine-slice) or the baked stand-in. */
type Plate = Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice;

export class BuyButton extends Phaser.GameObjects.Container {
  private readonly _w: number;
  private readonly _h: number;
  private readonly _plates: { short: Plate; ready: Plate; locked: Plate };
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _price: Phaser.GameObjects.Text;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private _glowTween: Phaser.Tweens.Tween | null = null;
  private _grey = false;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _pictureKey: string | null = null;
  private _ready = false;
  private _locked = false;
  private _bounce: Phaser.Tweens.Tween | null = null;
  private _shown = false;
  private _popping = false;
  private _priceShown = -1;

  /**
   * @param rect the button's slot (a top-left corner and a size)
   * @param input the scene's input, so a press here is not also a blast
   * @param onPress a tap on the button
   */
  constructor(
    scene: Phaser.Scene,
    rect: BuyRect,
    input: InputManager,
    private readonly _onPress: () => void,
  ) {
    super(scene, rect.x + rect.width / 2, rect.y + rect.height / 2);
    this._w = rect.width;
    this._h = rect.height;
    this.setDepth(BAR_DEPTH).setVisible(false).setScale(0);
    this._plates = {
      short: this._plate(COLOUR.cloud, 'buy_saving'),
      ready: this._plate(COLOUR.mintGreen, 'buy_ready'),
      locked: this._plate(COLOUR.softSlate, 'buy_locked'),
    };
    this._glow = glow(scene, Math.max(this._w, this._h) * GLOW_SPAN_SHARE)
      .setVisible(false)
      .setAlpha(0);
    this._plates.ready.setVisible(false);
    this._plates.locked.setVisible(false);
    ensureBits(scene);
    const barW = this._w - FILL_BAR_INSET * 2;
    const barY = this._h / 2 - BAR_FROM_BOTTOM;
    const track = scene.add
      .image(0, barY, PIXEL_KEY)
      .setTint(COLOUR.ink)
      .setAlpha(TRACK_ALPHA)
      .setDisplaySize(barW, FILL_BAR_HEIGHT);
    this._fill = scene.add
      .image(-barW / 2, barY, PIXEL_KEY)
      .setOrigin(0, 0.5)
      .setTint(COLOUR.sunnyGold)
      .setDisplaySize(0, FILL_BAR_HEIGHT);
    this._coin = addBaked(scene, COIN_KEY);
    this._price = scene.add
      .text(0, 0, '', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0, 0.5);
    this.add([
      this._glow,
      this._plates.short,
      this._plates.ready,
      this._plates.locked,
      track,
      this._fill,
      this._coin,
      this._price,
    ]);
    const zone = scene.add.zone(0, 0, this._w, this._h).setInteractive({ useHandCursor: true });
    this.add(zone);
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      input.claimPointer(pointer.id);
      this.setScale(PRESS_SCALE);
    });
    zone.on('pointerup', () => {
      this.setScale(this._ready ? BOUNCE_SCALE : 1);
      this._onPress();
    });
    zone.on('pointerout', (pointer: Phaser.Input.Pointer) => {
      input.releasePointer(pointer.id);
      this.setScale(1);
    });
    scene.add.existing(this);
  }

  /** The button's centre, in the scene (a pour flies its coins here). */
  get point(): { x: number; y: number } {
    return { x: this.x, y: this.y - this._h / 2 + PICTURE_TOP + PICTURE_BOX / 2 };
  }

  /** The button was pressed and the purchase made: it shows its pressed face and pops (taps are ignored by the bar meanwhile). */
  pop(): void {
    this._bounce?.stop();
    this._bounce = null;
    this._glowTween?.stop();
    this._glow.setVisible(false);
    this._ready = false;
    this._setLocked(true);
    this.scene.tweens.add({
      targets: this,
      scale: PURCHASE_POP_SCALE,
      duration: PURCHASE_POP_MS,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => this.setScale(1),
    });
  }

  /** Shows `textureKey` as the button's picture (an instrument, a blaster, a face); null shows a note. */
  setPicture(textureKey: string | null): void {
    const key = textureKey && this.scene.textures.exists(textureKey) ? textureKey : NOTE_KEY;
    if (key === this._pictureKey) return;
    this._pictureKey = key;
    this._picture?.destroy();
    const image = this.scene.add.image(0, -this._h / 2 + PICTURE_TOP + PICTURE_BOX / 2, key);
    image.setScale(Math.min(PICTURE_BOX / image.width, PICTURE_BOX / image.height));
    if (this._grey) image.setTint(SHORT_TINT);
    this._picture = image;
    this.add(image);
  }

  /** One refresh: the price and the fill bar, and whether it is affordable (green and bouncing) or short (faded). */
  refresh(s: BuyButtonState): void {
    const shown = s.price !== null;
    this._setShown(shown);
    if (s.price === null) return;
    const share = Math.min(1, s.coins / Math.max(1, s.price));
    this._fill.setDisplaySize((this._w - FILL_BAR_INSET * 2) * share, FILL_BAR_HEIGHT);
    this._fill.setTint(share >= 1 ? COLOUR.mintGreen : COLOUR.sunnyGold);
    if (s.price !== this._priceShown) {
      this._priceShown = s.price;
      this._price.setText(formatCount(s.price, 7));
      const total = COIN_RADIUS * 2 + COIN_GAP + this._price.width;
      this._coin.setPosition(-total / 2 + COIN_RADIUS, -this._h / 2 + PRICE_ROW_FROM_TOP);
      this._price.setPosition(-total / 2 + COIN_RADIUS * 2 + COIN_GAP, this._coin.y);
    }
    const ready = share >= 1 && !s.busy;
    this._setLocked(s.busy);
    if (!this._popping && ready !== this._ready) this._setReady(ready);
    this._setGrey(share < 1);
    this.setAlpha(share >= 1 ? 1 : SHORT_ALPHA);
  }

  private _plate(face: number, painted: UiName): Plate {
    const w = this._w;
    const h = this._h;
    const art = paintedFace(this.scene, painted, w, h);
    if (art) return art;
    const key = `buybar-plate|${Math.round(w)}x${Math.round(h)}|${face}`;
    bakeGraphicsRect(this.scene, key, w / 2 + 2, h / 2 + PLATE_LIP, (g) => {
      const x = -w / 2;
      const y = -h / 2;
      g.fillStyle(shade(face, LIP_SHADE), 1).fillRoundedRect(x, y + PLATE_LIP, w, h, PLATE_RADIUS);
      g.fillStyle(face, 1).fillRoundedRect(x, y, w, h, PLATE_RADIUS);
      g.lineStyle(PLATE_OUTLINE, COLOUR.ink, 1).strokeRoundedRect(x, y, w, h, PLATE_RADIUS);
    });
    return addBaked(this.scene, key);
  }

  /** The greyed face shows while a pour or a reveal is under way (no purchase possible). */
  private _setLocked(locked: boolean): void {
    if (locked === this._locked) return;
    this._locked = locked;
    this._showFace();
  }

  /** A button the bank cannot pay for yet: its face and picture are tinted grey. */
  private _setGrey(grey: boolean): void {
    if (grey === this._grey) return;
    this._grey = grey;
    for (const part of [this._plates.short, this._plates.locked, this._picture]) {
      if (grey) part?.setTint(SHORT_TINT);
      else part?.clearTint();
    }
  }

  private _showFace(): void {
    this._plates.locked.setVisible(this._locked);
    this._plates.ready.setVisible(!this._locked && this._ready);
    this._plates.short.setVisible(!this._locked && !this._ready);
  }

  private _setReady(ready: boolean): void {
    this._ready = ready;
    this._showFace();
    this._bounce?.stop();
    this._bounce = null;
    this._glowTween?.stop();
    this._glowTween = null;
    this._glow.setVisible(false);
    this.setScale(1);
    if (!ready) return;
    this._bounce = this.scene.tweens.add({
      targets: this,
      scale: BOUNCE_SCALE,
      duration: BOUNCE_MS,
      yoyo: true,
      repeat: -1,
      repeatDelay: READY_GAP_MS,
      ease: 'Sine.easeInOut',
    });
    this._glow.setVisible(true).setAlpha(0);
    this._glowTween = this.scene.tweens.add({
      targets: this._glow,
      alpha: READY_GLOW_ALPHA,
      duration: BOUNCE_MS,
      yoyo: true,
      repeat: -1,
      repeatDelay: READY_GAP_MS,
      ease: 'Sine.easeInOut',
    });
  }

  private _setShown(on: boolean): void {
    if (on === this._shown) return;
    this._shown = on;
    this.setVisible(on);
    this.scene.tweens.killTweensOf(this);
    this._bounce = null;
    this._glowTween?.stop();
    this._glow.setVisible(false);
    this._ready = false;
    if (!on) return;
    this.setScale(0);
    this._popping = true;
    this.scene.tweens.add({
      targets: this,
      scale: 1,
      duration: POP_IN_MS,
      ease: 'Back.easeOut',
      onComplete: () => {
        this._popping = false;
      },
    });
  }
}
