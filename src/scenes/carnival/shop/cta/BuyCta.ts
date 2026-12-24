/**
 * The big buy button's picture and its press (rules in `ctaRules.ts`, wiring in `buildBuyCta.ts`): a
 * gold card with a NEW flag, the next launcher's picture in colour, and a green pill with a coin and
 * the price, over a breathing gold glow. No words but NEW. It pops in, breathes, bounces when it nudges,
 * goes faint when told to duck, see-through over a creature, and fades out when hidden. Its face claims the pointer, so a press on it
 * never starts a sling pull; a press that lifts on it is a tap. Every shape is baked.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../../utils/colour';
import { ART } from '../../carnivalArt';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { claim, unclaim } from '../../controls/schemeTypes';
import { nextPictureKey } from '../nextPicture';
import { RollingNumber } from '../../purse/RollingNumber';
import { moneyText } from '../../purse/purseRules';
import { CTA } from './cta.data';
import { CTA_ART, bakeCtaArt, pillSize } from './ctaArt';
import type { CtaRect } from './ctaRules';

/** The baked glow's radius (`carnivalArt`). */
const GLOW_R = 120;

export class BuyCta {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _price: RollingNumber;
  private readonly _new: RollingNumber;
  private readonly _zone: Phaser.GameObjects.Zone;
  private _rect: CtaRect | null = null;
  private _id = '';
  private _priceShown = -1;
  private _alpha = 0;
  private _pop = 0;
  private _bounce = 0;
  private _age = 0;
  private _pressable = false;
  private _press: number | null = null;
  private readonly _up = (p: Phaser.Input.Pointer): void => {
    if (this._press === null || p.id !== this._press) return;
    this._press = null;
    unclaim(p.id);
    const r = this._rect;
    if (!r || !this._pressable) return;
    const s = CTA.liftSlackPx;
    if (Math.abs(p.worldX - r.x) <= r.w / 2 + s && Math.abs(p.worldY - r.y) <= r.h / 2 + s)
      this._onTap();
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _onTap: () => void,
  ) {
    bakeCtaArt(_scene);
    const pill = pillSize();
    const pillY = CTA.bakeH / 2 - pill.h / 2 - 14;
    const card = _scene.make.image({ x: 0, y: 0, key: CTA_ART.card }, false).setScale(BAKED_SCALE);
    const pillImg = _scene.make
      .image({ x: 0, y: pillY, key: CTA_ART.pill }, false)
      .setScale(BAKED_SCALE);
    this._glow = _scene.make
      .image({ x: 0, y: 0, key: ART.glow }, false)
      .setTint(COLOUR.sunnyGold)
      .setBlendMode(Phaser.BlendModes.ADD);
    this._pic = _scene.make.image({ x: 0, y: 0, key: '__DEFAULT' }, false).setVisible(false);
    this._coin = _scene.make.image({ x: 0, y: pillY, key: bakeCarnivalCoins(_scene).hud }, false);
    const coinPx = pill.h * CTA.coinShare;
    this._coin.setDisplaySize(coinPx, coinPx);
    this._price = new RollingNumber(_scene, 'displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud);
    this._price.box.setY(pillY);
    this._new = new RollingNumber(_scene, 'menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink);
    this._new.set('NEW');
    this._new.box.setPosition(-CTA.bakeW / 2 + 12, -CTA.bakeH / 2 + 4).setRotation(-0.22);
    this._box = _scene.add
      .container(0, 0, [
        this._glow,
        card,
        this._pic,
        pillImg,
        this._coin,
        this._price.box,
        this._new.box,
      ])
      .setDepth(CTA.depth)
      .setVisible(false);
    this._zone = _scene.add.zone(0, 0, 10, 10).setDepth(CTA.depth).setInteractive();
    if (this._zone.input) this._zone.input.enabled = false;
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this._pressable || this._press !== null) return;
      claim(p.id);
      this._press = p.id;
    });
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Where the card stands now (the present opens here when tapped). */
  get centre(): { x: number; y: number } | null {
    return this._rect ? { x: this._rect.x, y: this._rect.y } : null;
  }

  /** A nudge: a bounce. */
  bounce(): void {
    this._bounce = 1;
  }

  /** Starts the entrance (from nothing, with an overshoot). */
  popIn(): void {
    this._pop = 0;
    this._alpha = 1;
  }

  /** Each frame: shown, ducked (faint, not pressable) or with a creature `behind` (see-through, pressable), for launcher `id` at `price`, in `rect`. */
  update(
    dtMs: number,
    o: { readonly shown: boolean; readonly ducked: boolean },
    behind: boolean,
    id: string | null,
    price: number,
    rect: CtaRect,
  ): void {
    this._age += dtMs / 1000;
    this._rect = rect;
    const { shown, ducked } = o;
    const target = shown ? (ducked ? CTA.duckAlpha : behind ? CTA.behindAlpha : 1) : 0;
    const rate = dtMs / CTA.fadeMs;
    this._alpha += Math.max(-rate, Math.min(rate, target - this._alpha));
    this._pop = Math.min(1, this._pop + dtMs / CTA.popMs);
    this._bounce = Math.max(0, this._bounce - dtMs / 700);
    this._pressable = shown && !ducked && this._alpha > CTA.behindAlpha - 0.1;
    if (this._zone.input) this._zone.input.enabled = this._pressable;
    this._zone.setPosition(rect.x, rect.y).setSize(rect.w, rect.h);
    const area = this._zone.input?.hitArea as Phaser.Geom.Rectangle | undefined;
    area?.setTo(0, 0, rect.w, rect.h);
    const on = this._alpha > 0.01 && id !== null;
    this._box.setVisible(on);
    if (!on || id === null) return;
    if (id !== this._id) this._setLauncher(id);
    if (price !== this._priceShown) this._setPrice(price);
    this._price.update(dtMs);
    this._picture();
    const t = this._pop;
    const back = 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
    const breathe = 1 + CTA.pulse * Math.sin(this._age * CTA.pulseHz * Math.PI * 2);
    const hop = 1 + 0.14 * this._bounce * Math.sin(this._bounce * Math.PI * 4);
    const pressed = this._press !== null ? 0.94 : 1;
    this._box
      .setPosition(rect.x, rect.y)
      .setScale(rect.scale * back * breathe * hop * pressed)
      .setRotation(0.06 * this._bounce * Math.sin(this._age * 18))
      .setAlpha(this._alpha);
    const glowK = (CTA.bakeW * 0.95) / GLOW_R;
    this._glow
      .setScale(glowK * (1 + 0.12 * Math.sin(this._age * CTA.pulseHz * Math.PI * 2)))
      .setAlpha(0.55 + 0.3 * Math.sin(this._age * 5));
  }

  private _setLauncher(id: string): void {
    this._id = id;
    this._pic.setVisible(false);
  }

  private _setPrice(price: number): void {
    this._priceShown = price;
    this._price.set(moneyText(price));
    // The coin and the number, centred together in the pill.
    const coinW = this._coin.displayWidth;
    const gap = 8;
    const fit = Math.min(1, (pillSize().w - coinW - gap - 28) / Math.max(1, this._price.width));
    const total = coinW + gap + this._price.width * fit;
    this._coin.setX(-total / 2 + coinW / 2);
    this._price.box.setX(-total / 2 + coinW + gap).setScale(fit);
  }

  /** The launcher in colour above the pill, once its picture is in. */
  private _picture(): void {
    const key = nextPictureKey(this._scene, this._id); // its own once in, a stand-in meanwhile
    if (!key || !this._scene.textures.exists(key)) return void this._pic.setVisible(false);
    if (this._pic.texture.key !== key) this._pic.setTexture(key);
    const pill = pillSize();
    const areaH = CTA.bakeH - pill.h - 40;
    const fit = Math.min(
      (CTA.bakeW * CTA.pictureShare) / this._pic.width,
      areaH / this._pic.height,
    );
    const bob = Math.sin(this._age * 4) * 3;
    this._pic
      .setVisible(true)
      .setPosition(0, -CTA.bakeH / 2 + 18 + areaH / 2 + bob)
      .setScale(fit)
      .setRotation(Math.sin(this._age * 2.6) * 0.07);
  }

  destroy(): void {
    if (this._press !== null) unclaim(this._press);
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._price.destroy();
    this._new.destroy();
    this._box.destroy();
    this._zone.destroy();
  }
}
