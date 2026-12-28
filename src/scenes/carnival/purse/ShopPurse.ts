/**
 * The purse in play (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md sections 1 and 2; the owner, 2026-12-23:
 * "you're earning money, so when you get a gun, surely you're spending the money. It needs to be so
 * much more obvious"). Under the next launcher's bar: a fat money bag and the gold held, rolling like a
 * counter; under its ring the launcher's price on a gold tag. Every coin flies into the bag; the bag
 * bulges with the bar, jiggles as coins land, trembles near full and shakes at READY (the tag's rim
 * turns Mint Green and both pulse). A purchase pops "-price" out of the purse, rolls the number down,
 * drains the bar and deflates the bag. Through a staged purchase the ring stays empty and the bar
 * drained; just after the catch the next launcher pops into the ring, its tag drops onto it and the gold
 * left over pours from the bag into the bar (`NextTarget`). It steps aside exactly when the bar does. No
 * words.
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR_HEX } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ExtrasHost } from '../CarnivalExtras';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { launcherLayout, purseLayout } from '../hud/hudLayout';
import { hudLean } from '../hud/hudLeanState';
import { coinHome, hideRow } from '../hud/leanPurse';
import type { LauncherPrize } from '../prize/LauncherPrize';
import { shopNextLauncher } from '../shop/shopNext';
import { LADDER, priceOf } from '../shop/launcherEconomy';
import type { LauncherShop } from '../shop/LauncherShop';
import { BAR } from '../shop/shop.data';
import { SPEND } from '../unlock/shared.data';
import { spendCues } from '../unlock/spendCues';
import { BAG_DRAWN_H, PURSE_ART, bakePurseArt } from './goldArt';
import { pieceKind } from './goldPieces';
import { NextTarget } from './NextTarget';
import { PourFx } from './PourFx';
import { PURSE, TAG } from './purse.data';
import type { PurseLink } from './purseLink';
import { bagLook, drainShare, easeToward, moneyText, readyPulse, rollDown } from './purseRules';
import { PriceTag } from './PriceTag';
import { RollingNumber } from './RollingNumber';
import { Sparkles } from './Sparkles';
import { CHEST_PX, PurseChest } from './PurseChest';
import { PURSE_ART as PAINTED } from './purseArt.data';
import { PURSE_ART_DELAY_MS, chestState, fetchPurseArt } from './purseArtLoad';

/** A spend under way: when it began (the purse's clock), the number before and after, the bar's leftover. */
interface Spend {
  readonly at: number;
  readonly from: number;
  readonly to: number;
  readonly staged: boolean;
  drained: boolean;
}

const COIN_HALF = 18;

export class ShopPurse implements PurseLink {
  private readonly _bag: Phaser.GameObjects.Image;
  private readonly _peek: Phaser.GameObjects.Image[];
  private readonly _num: RollingNumber;
  private readonly _tag: PriceTag;
  private readonly _minus: RollingNumber;
  private readonly _glints: Sparkles;
  /** The painted chest (drawn bag until it is in), and the small chest on the "-price". */
  private readonly _chest: PurseChest;
  private readonly _minusIcon: Phaser.GameObjects.Image;
  private _shown: number;
  private _refresh = 0;
  private _age = 0;
  private _sinceCoin = Infinity;
  private _glintIn = 0;
  private _fade = 1;
  private _spend: Spend | null = null;
  /** The next target's entrance after a staged purchase (the ring empty, then the pop, the tag, the pour). */
  private readonly _next = new NextTarget();
  private readonly _pour: PourFx;
  private _price = 0;
  /** When the last "-price" popped (the purse's clock). */
  private _minusAt = -Infinity;
  private readonly _tick: (t: number, d: number) => void;

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _shop: LauncherShop,
    private readonly _prize: LauncherPrize,
  ) {
    const scene = _h.scene;
    bakePurseArt(scene);
    const coin = bakeCarnivalCoins(scene).hud;
    const d = PURSE.depth;
    this._peek = [0, 1].map(() =>
      scene.add
        .image(0, 0, coin)
        .setDepth(d + 0.1)
        .setScale((BAKED_SCALE * 22) / (COIN_HALF * 2)),
    );
    this._bag = scene.add.image(0, 0, PURSE_ART.bag).setDepth(d).setOrigin(0.5, 0.62);
    this._num = new RollingNumber(scene, 'displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._num.box.setDepth(d);
    this._tag = new PriceTag(scene);
    this._tag.box.setDepth(d);
    this._minus = new RollingNumber(scene, 'displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._minus.box
      .setDepth(d + 2)
      .setVisible(false)
      .setRotation(SPEND.tilt);
    this._glints = new Sparkles(scene, 8, d + 1);
    this._pour = new PourFx(_h.fx, this._glints);
    this._chest = new PurseChest(scene, d);
    this._minusIcon = scene.make.image({ x: -24, y: 0, key: '__DEFAULT' }, false).setVisible(false);
    this._minus.box.add(this._minusIcon);
    scene.time.delayedCall(PURSE_ART_DELAY_MS, () => fetchPurseArt(scene));
    this._shown = _h.pieces.state.gold;
    const fx = _h.fx;
    fx.coinHome = () => (this._fade > 0.5 ? this.point() : null);
    fx.pieceKind = (worth) => pieceKind(worth, this._price);
    const arrive = fx.onCoinArrive;
    fx.onCoinArrive = () => {
      arrive?.();
      this._sinceCoin = 0;
    };
    _shop.purse = this;
    this._tick = (_t, delta) => this._frame(delta);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
  }

  /** The money bag's middle (the bar's start in the lean HUD): coins fly here and leave from here. */
  point(): { x: number; y: number } {
    return coinHome(view);
  }

  barShare(fill: number, price: number): number {
    const s = this._spend;
    if (s?.staged) {
      const t = (this._age - s.at - SPEND.rollFromMs) / SPEND.rollMs;
      return t <= 0 ? 1 : drainShare(0, t);
    }
    // Never ahead of the coins that have landed (`BarTicker`: `fill` holds back the gains still in the air).
    const share = price > 0 ? Math.min(fill, Math.max(0, this._shown / price)) : fill;
    return share * this._next.pour(this._age);
  }

  nextIn(): number {
    return this._next.shape(this._age);
  }

  bought(_id: string, price: number, staged: boolean): boolean {
    const gold = this._h.pieces.state.gold;
    this._spend = { at: this._age, from: gold + price, to: gold, staged, drained: false };
    this._shown = gold + price;
    if (staged) this._next.bought(this._age);
    const p = purseLayout(view);
    this._minus.set(`-${moneyText(price)}`);
    const icon = PAINTED.chestIcon;
    if (this._h.scene.textures.exists(icon.key))
      this._minusIcon
        .setTexture(icon.key)
        .setScale(30 / icon.h)
        .setPosition(this._minus.width + 18, 0)
        .setVisible(true);
    this._minusAt = this._age;
    this._minus.box.setVisible(true).setPosition(p.numberX, p.y).setAlpha(1);
    return staged;
  }

  private _frame(dtMs: number): void {
    this._age += dtMs;
    this._sinceCoin += dtMs;
    this._h.fx.counter = this.point();
    const owned = saveManager.load().unlockedGuns;
    const next = shopNextLauncher(owned, LADDER);
    const aside = this._shop.steppedAside;
    this._fade = Math.min(1, Math.max(0, this._fade + ((aside ? -1 : 1) * dtMs) / BAR.fadeMs));
    // While it pays it stays, even for the last launcher (no next one to save for afterwards).
    const on = (next !== null || this._spend !== null) && this._fade > 0;
    for (const o of [this._bag, ...this._peek, this._num.box]) o.setVisible(on);
    if (!on) this._chest.hide();
    this._next.step(this._age, this._prize.showing);
    this._tag.box.setVisible(on && next !== null && this._next.tag(this._age).on);
    this._minusFrame();
    this._glints.update(dtMs);
    if (!on) return;
    this._price = next ? priceOf(next, view.portrait) : 0;
    this._count(dtMs);
    this._paint(dtMs);
    if (hudLean()) hideRow([this._bag, ...this._peek, this._num.box, this._tag.box], this._chest);
  }

  /** The shown number: it rolls down through a spend, else eases toward the gold held. */
  private _count(dtMs: number): void {
    const gold = this._h.pieces.state.gold;
    const s = this._spend;
    if (s) {
      const t = (this._age - s.at - SPEND.rollFromMs) / SPEND.rollMs;
      if (t > 0 && !s.drained) {
        s.drained = true;
        spendCues.drain(SPEND.rollMs);
      }
      this._shown = rollDown(s.from, s.to, t);
      if (t >= 1) this._spend = null;
    } else this._shown = easeToward(this._shown, gold, dtMs);
    this._refresh += dtMs;
    if (this._refresh >= PURSE.refreshMs) {
      this._refresh = 0;
      this._num.set(moneyText(this._shown));
    }
    this._num.update(dtMs);
  }

  private _paint(dtMs: number): void {
    const p = purseLayout(view);
    // A launcher carried in from an earlier play is offered calmly: the bag does not shake for it.
    const g = this._shop.gate?.view;
    const ready = !!g?.ready && !g.calm;
    const held = this._price > 0 ? Math.min(1, this._shown / this._price) : 0;
    const pour = this._next.pour(this._age);
    // After a purchase the bag takes its girth back as the leftover pours into the bar.
    const share = held * pour;
    this._pour.update(dtMs, held, pour);
    const s = this._spend;
    const pay = s ? (this._age - s.at - SPEND.rollFromMs) / SPEND.rollMs : -1;
    const look = bagLook(share, this._age, this._sinceCoin, ready && !s, pay);
    const pulse = ready && !s ? readyPulse(this._age) : 1;
    const base = (BAKED_SCALE * PURSE.bagPx) / BAG_DRAWN_H;
    const f = this._fade;
    // The painted chest grows by changing state, so it takes the bag's jiggle and shake but not its bulge.
    const still = bagLook(0, this._age, this._sinceCoin, ready && !s, pay);
    const chestLook = { sx: still.sx * pulse, sy: still.sy * pulse, rot: still.rot };
    const painted = this._chest.paint(
      p.bagX,
      p.y + CHEST_PX / 2 - 2,
      chestState(share, ready && !s),
      chestLook,
      f,
    );
    this._bag.setVisible(!painted && f > 0);
    this._bag
      .setPosition(p.bagX, p.y + PURSE.bagPx * 0.12)
      .setScale(base * look.sx * pulse, base * look.sy * pulse)
      .setRotation(look.rot)
      .setAlpha(f);
    const mouth = p.y - PURSE.bagPx * 0.5 * look.sy;
    this._peek.forEach((c, i) => {
      c.setVisible(look.peek && f > 0 && !painted)
        .setPosition(
          p.bagX + (i ? 7 : -6),
          mouth - (i ? 2 : 5) + Math.sin(this._age / 90 + i) * 1.5,
        )
        .setAlpha(f);
    });
    this._num.box.setPosition(p.numberX, p.y).setScale(pulse).setAlpha(f);
    this._tag.setValue(this._price);
    this._tag.setReady(ready);
    const drop = this._next.tag(this._age);
    this._tag.box
      .setPosition(p.tagX, p.y + drop.dy)
      .setRotation(TAG.tilt + drop.rot)
      .setScale(pulse)
      .setAlpha(f);
    this._tag.update(dtMs, SPEND.stampMs);
    // Bank and price reading the same figure say it once: the price tag keeps it.
    if (this._tag.box.visible && moneyText(this._shown) === moneyText(this._price))
      this._num.box.setVisible(false);
    if (ready && !s && !hudLean() && (this._glintIn -= dtMs) <= 0) {
      this._glintIn = PURSE.glintMs;
      const a = Math.random() * Math.PI * 2;
      this._glints.put(p.bagX + Math.cos(a) * 30, p.y + Math.sin(a) * 26, 1.2, 420);
    }
  }

  /** The "-price" out of the purse: it pops, rises and is gone. */
  private _minusFrame(): void {
    const m = this._minus.box;
    if (!m.visible) return;
    const t = this._age - this._minusAt;
    if (t >= SPEND.minusMs) return void m.setVisible(false);
    const p = purseLayout(view);
    const pop = t < 120 ? 1.6 - 0.6 * (t / 120) : 1;
    const l = launcherLayout(view);
    m.setPosition(p.numberX, l.ringY + l.ringR + 6 - SPEND.minusRisePx * (t / SPEND.minusMs))
      .setScale(pop)
      .setAlpha(t > SPEND.minusMs - 300 ? (SPEND.minusMs - t) / 300 : 1);
  }

  destroy(): void {
    const scene = this._h.scene;
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    this._shop.purse = null;
    if (this._h.fx.pieceKind) this._h.fx.pieceKind = null;
    for (const o of [this._bag, ...this._peek]) o.destroy();
    this._chest.destroy();
    this._num.destroy();
    this._tag.destroy();
    this._minus.destroy();
    this._glints.destroy();
  }
}
