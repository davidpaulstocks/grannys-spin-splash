/**
 * The Big Win's one button: the blaster's price under it, which fills with gold from the left as the
 * counter climbs, lights up when the bank covers it, then waits, swelling, with the painted hand tapping it,
 * inside a gold fuse (the claim's own) that burns slowly: at its end the button presses itself. A coin and the price, no word. The whole screen presses it (`BigWin`). For a
 * bank that is short it is the goal's bar: filled as far as the gold goes, never lit, never taken away as a loss.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../../ui/hand.data';
import { BAKED_SCALE, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../../../utils/colour';
import { formatCount } from '../../../../utils/formatCount';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { LAUNCHER_RAYS } from '../../prize/prizeArt';
import { RollingNumber } from '../../purse/RollingNumber';
import { ClaimFuse } from '../reveal/ClaimFuse';
import { BIG_WIN_DEPTH } from './bigwinArt';
import { BIG_WIN, clamp01, popAt, through, type Deal, type WinMarks } from './bigwinRules';
import type { BigWinLayout } from './bigwinLayout';

const RADIUS = 34;
const LIP = 9;
const COIN_PX = 54;
const PAD = 12;
const FUSE_GAP = 15;
const PRICE_CHARS = 9;
/** The button waiting: how much it swells, and one swell's length over a turn's (2 pi). */
const SWELL = { by: 0.06, ms: 120 } as const;
/** The hand: in shortly after the button lights, tapping its lower right corner, clear of the price. */
const HAND = {
  afterMs: 250,
  inMs: 160,
  x: 0.3,
  y: 0.24,
  liftPx: 34,
  tapMs: 760,
  scale: 1.25,
} as const;

/** The face of the button in `colour` on its lip and Ink rim, `w` by `h`. */
function bakeFace(scene: Phaser.Scene, name: string, w: number, h: number, colour: number): string {
  const key = `bigwin-buy-${name}-${Math.round(w)}x${Math.round(h)}`;
  bakeGraphicsRect(scene, key, w / 2 + 5, h / 2 + 5, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, RADIUS + 5);
    g.fillStyle(shade(colour, 0.76), 1).fillRoundedRect(-w / 2, -h / 2, w, h, RADIUS);
    g.fillStyle(colour, 1).fillRoundedRect(-w / 2, -h / 2, w, h - LIP, RADIUS);
    g.fillStyle(COLOUR.cloud, 0.4).fillRoundedRect(-w / 2 + 20, -h / 2 + 8, w - 40, 9, 4);
  });
  return key;
}

export class BuyButton {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _gold: Phaser.GameObjects.Image;
  private readonly _price: RollingNumber;
  private readonly _fuse: ClaimFuse;
  private readonly _hand: Phaser.GameObjects.Image | null;

  constructor(
    scene: Phaser.Scene,
    private readonly _l: BigWinLayout['buy'],
    price: number,
    private readonly _m: WinMarks,
    private readonly _deal: Deal,
    private readonly _litMs: number,
    private readonly _reduced: boolean,
  ) {
    const { w, h } = _l;
    this._rays = scene.make.image({ x: 0, y: 0, key: LAUNCHER_RAYS }, false);
    this._rays.setTint(COLOUR.sunnyGold).setAlpha(0.55);
    const base = scene.make.image(
      { x: 0, y: 0, key: bakeFace(scene, 'pale', w, h, 0xd9d3bf) },
      false,
    );
    this._gold = scene.make.image(
      { x: 0, y: 0, key: bakeFace(scene, 'gold', w, h, COLOUR.sunnyGold) },
      false,
    );
    const coin = scene.make.image({ x: 0, y: 0, key: bakeCarnivalCoins(scene).hud }, false);
    this._price = new RollingNumber(scene, 'displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink);
    this._price.set(formatCount(price, PRICE_CHARS));
    this._fuse = new ClaimFuse(scene, w + FUSE_GAP * 2, h + FUSE_GAP * 2);
    const row = COIN_PX + PAD + this._price.width;
    const k = Math.min(1, (w - 44) / row);
    coin.setScale((COIN_PX * k) / Math.max(1, coin.height));
    coin.setPosition((-row / 2 + COIN_PX / 2) * k, -LIP / 2);
    this._price.box.setPosition((-row / 2 + COIN_PX + PAD) * k, -LIP / 2).setScale(k);
    this._box = scene.add
      .container(_l.x, _l.y, [
        this._rays,
        base.setScale(BAKED_SCALE),
        this._gold.setScale(BAKED_SCALE),
        coin,
        this._price.box,
        this._fuse.root,
      ])
      .setDepth(BIG_WIN_DEPTH.button)
      .setVisible(false);
    this._hand =
      _deal === 'buy' && scene.textures.exists(SPRITE_KEYS.hintHand)
        ? scene.add
            .image(0, 0, SPRITE_KEYS.hintHand)
            .setOrigin(HAND_TIP.x, HAND_TIP.y)
            .setDepth(BIG_WIN_DEPTH.words + 1)
            .setVisible(false)
        : null;
    this._hand?.setScale((HAND_DISPLAY_HEIGHT * HAND.scale) / this._hand.height);
  }

  /** One frame at the win's time `t`, the bank covering `share` of the price. */
  update(t: number, share: number): void {
    const m = this._m;
    const lit = this._deal === 'buy' && t >= this._litMs;
    const gone = this._deal === 'buy' ? m.flyMs : m.landMs - 60;
    const out = through(t, gone - 140, 140);
    this._box.setVisible(t >= BIG_WIN.buttonMs && out < 1);
    this._point(t);
    if (!this._box.visible) return;
    const w = this._gold.frame.realWidth;
    this._gold.setCrop(0, 0, w * (lit ? 1 : clamp01(share)), this._gold.frame.realHeight);
    const waits = lit && t >= m.stampMs && t < m.spendMs;
    const breath = waits && !this._reduced ? SWELL.by * Math.sin((t - m.stampMs) / SWELL.ms) : 0;
    const pop = lit ? 0.92 + 0.08 * popAt(through(t, this._litMs, 220)) * 1.4 - 0.032 : 0.92;
    const press = t >= m.spendMs ? 0.1 * (1 - through(t, m.spendMs + 90, 120)) : 0;
    const rise = popAt(through(t, BIG_WIN.buttonMs, 200));
    this._box.setScale((pop + breath - press) * rise * (1 - out));
    this._box.y = this._l.y + press * 60;
    this._rays.setVisible(lit).setRotation(t / 800);
    this._rays.setScale((BAKED_SCALE * this._l.w * 1.7) / 440);
    this._fuse.root.setVisible(waits);
    if (waits)
      this._fuse.update(1 - through(t, m.stampMs, m.spendMs - m.stampMs), t, this._reduced);
  }

  /** The painted hand taps the button for as long as it waits. */
  private _point(t: number): void {
    const since = t - this._m.stampMs - HAND.afterMs;
    const on = since >= 0 && t < this._m.spendMs;
    this._hand?.setVisible(on);
    if (!on) return;
    const up = this._reduced ? 0 : 0.5 - 0.5 * Math.cos((since / HAND.tapMs) * Math.PI * 2);
    this._hand
      ?.setPosition(
        this._l.x + this._l.w * HAND.x,
        this._l.y + this._l.h * HAND.y + up * HAND.liftPx,
      )
      .setAlpha(through(since, 0, HAND.inMs));
  }

  destroy(): void {
    this._hand?.destroy();
    this._price.destroy();
    this._box.destroy();
  }
}
