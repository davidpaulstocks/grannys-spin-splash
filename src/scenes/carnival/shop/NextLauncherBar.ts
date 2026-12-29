/**
 * The next launcher, under the hearts: its picture in colour in a ring of its rarity's colour, and the
 * money bar beside it: a gold frame with a coin at its start, filled by the flying coins with gold (a
 * row of little coins). It is unmistakably money, never like the level meter's steps (the owner,
 * 2026-12-25: two progress bars that look alike). It is CALM until the launcher can be had: no swell,
 * no glow, no bob; a coin landing only flashes the gold's edge, and glints fly from the gold as it
 * passes a quarter, a half, three quarters and 90% (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.1 to 3.3).
 * Only when full does it glow and bob (the owner: "it pulses even when it isn't" ready); it is never a
 * button, the launcher is handed over by itself at the next quiet moment. Every shape is baked once;
 * nothing is drawn per frame. No words.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { rarityColour } from '../../../ui/gunRarity';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { Sparkles } from '../purse/Sparkles';
import { BAR_KEY, FILL_INSET, RIM_R, TRACK_HALF_H, TRACK_HALF_W, bakeBarArt } from './barArt';
import { barCues } from './barCues';
import { BarMilestones } from './BarMilestones';
import { BAR, MILESTONE, type NotchStep } from './shop.data';
import { barLayout, coinPoint, fillCrop, type BarLayout } from './shopRules';
import { launcherDef } from '../launchers/launcherDefs';
import { postPrize } from '../clarity/PostPrize';
import { nextPictureKey } from './nextPicture';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { onebarActive } from '../goalbar/onebarActive';
import { moneyBarShown } from '../goalbar/onebarRules';
import { slotState } from '../goalbar/onebarState';
import { ONEBAR } from '../goalbar/onebar.data';

/** The baked glow's radius (`carnivalArt`). */
const GLOW_R = 120;
/** The coin at the bar's start, its diameter as a share of the bar's thickness (the baked hud coin is 36 px). */
const COIN_SHARE = 1.5;

export class NextLauncherBar {
  private readonly _disc: Phaser.GameObjects.Image;
  private readonly _rim: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _pic: Phaser.GameObjects.Image;
  /** The picture in colour over the dark shape, cropped to the bar's share from the bottom up. */
  private readonly _picCol: Phaser.GameObjects.Image;
  private readonly _ms = new BarMilestones();
  private readonly _glints: Sparkles;
  private _colour: number = COLOUR.softSlate;
  /** Something has the stage (the shop sets it each frame): a notch's pulse waits. */
  busy = false;
  /** The next launcher's entrance after a purchase (the shop sets it from the purse): 0 an empty ring, then its pop, 1 shown. */
  nextIn = 1;
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _frame: Phaser.GameObjects.Image;
  /** The bright slice at the gold's edge as a gain lands (every hit's tick). */
  private readonly _glint: Phaser.GameObjects.Image;
  /** The coin at the bar's start: this bar is money. */
  private readonly _coin: Phaser.GameObjects.Image;
  private _tick = 0;
  private readonly _all: Phaser.GameObjects.Image[];
  /** The second bar's own pieces: the track, fill, frame, edge flash and coin (never drawn in the one bar). */
  private readonly _money: Phaser.GameObjects.Image[];
  private _l: BarLayout;
  private _id: string | null = null;
  private _share = 0;
  private _shown = 0;
  private _pop = 0;
  private _age = 0;
  /** 1 shown, 0 stepped aside (an upright phone's boss fight, where the boss's bar and warnings have the top). */
  private _fade = 1;
  /** There is a launcher to save for (none once every one is owned). */
  private _on = false;
  private _spent = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeBarArt(_scene);
    const d = BAR.depth;
    const add = (key: string, depth: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(depth).setScale(BAKED_SCALE);
    this._glow = add(ART.glow, d - 1).setBlendMode(Phaser.BlendModes.ADD);
    this._disc = add(BAR_KEY.disc, d);
    this._pic = _scene.add
      .image(0, 0, '__DEFAULT')
      .setDepth(d + 1)
      .setVisible(false);
    this._picCol = _scene.add
      .image(0, 0, '__DEFAULT')
      .setDepth(d + 1)
      .setVisible(false);
    // Room for two notches' glints at once (a burst of gold can pass two marks 120 ms apart).
    this._glints = new Sparkles(_scene, MILESTONE.glints * 2, d + 3);
    this._rim = add(BAR_KEY.rim, d + 2);
    this._track = add(BAR_KEY.track, d);
    this._fill = add(BAR_KEY.fill, d + 1).setOrigin(0, 0.5);
    this._frame = add(BAR_KEY.frame, d + 2);
    this._glint = add(BAR_KEY.glint, d + 2).setBlendMode(Phaser.BlendModes.ADD);
    this._coin = add(bakeCarnivalCoins(_scene).hud, d + 3);
    this._all = [
      this._coin,
      this._glint,
      this._glow,
      this._disc,
      this._pic,
      this._picCol,
      this._rim,
      this._track,
      this._fill,
      this._frame,
    ];
    this._money = [this._coin, this._glint, this._track, this._fill, this._frame];
    this._l = barLayout(view);
  }

  /** Where a coin lands now: the gold edge of the bar (null while it has stepped aside: the counter takes them). */
  coinPoint(): { x: number; y: number } | null {
    if (this._on && postPrize.live) return postPrize.live.point();
    return !this._on || this._fade < 0.5 ? null : coinPoint(this._l, this._shown);
  }

  /** Where the picture is (the bought launcher bursts out of it). */
  picturePoint(): { x: number; y: number } {
    return postPrize.live?.point() ?? { x: this._l.ringX, y: this._l.ringY };
  }

  /** The picture's ring radius (the Line-Up's pip hangs under it). */
  pictureRadius(): number {
    return this._l.ringR;
  }

  /** A coin has landed: the bar swells a little. */
  pop(): void {
    this._pop = 1;
  }

  /** A gain has landed in the bar (every paying hit): the gold's edge flashes and the bar gives a little bump. */
  tick(): void {
    this._tick = 1;
    this._pop = Math.max(this._pop, BAR.tickPop);
  }

  /** The bar was spent: it flashes and empties. */
  spend(): void {
    this._spent = 1;
    this._shown = 0;
    slotState.openMs = ONEBAR.openMs;
    this._ms.reset();
  }

  /** Each frame: the next launcher (null when every one is owned), how full its bar is (0 to 1), and whether it steps aside. */
  show(id: string | null, share: number, dtMs: number, aside = false, truth = share): void {
    this._glints.update(dtMs);
    // Out on the fence instead, where that is on: this plate steps aside and goes on counting.
    const post = postPrize.live;
    post?.show(id, share, dtMs);
    this._fade = Math.min(
      1,
      Math.max(0, this._fade + (aside || post ? -1 : 1) * (dtMs / BAR.fadeMs)),
    );
    this._on = id !== null;
    const on = this._on && this._fade > 0;
    const one = onebarActive();
    slotState.fade = on ? this._fade : 0;
    slotState.share = share;
    for (const o of this._all)
      o.setVisible(
        on && (moneyBarShown(one) || !this._money.includes(o)) && !(one && slotState.hold),
      );
    if (!(on || post) || id === null) return;
    this._l = barLayout(view);
    this._age += dtMs / 1000;
    this._pop = Math.max(0, this._pop - dtMs / BAR.popMs);
    this._spent = Math.max(0, this._spent - dtMs / 600);
    this._tick = Math.max(0, this._tick - dtMs / BAR.tickMs);
    this._share = share;
    // The gold catches up quickly with what the counter holds (the coins in flight are on their way).
    this._shown += (share - this._shown) * Math.min(1, dtMs / 180);
    if (id !== this._id) this._setLauncher(id);
    const notch = this._ms.step(id, share, this._shown, dtMs, this.busy || aside, truth);
    if (notch) this._notch(notch, id);
    if (on) this._paint();
  }

  /** The gold passed a notch: glints fly from its mark, the console hears of it, and so do the late parts. */
  private _notch(step: NotchStep, id: string): void {
    const l = this._l;
    const post = postPrize.live?.point();
    const x = post?.x ?? l.barLeft + l.barW * fillCrop(step / 100, FILL_INSET);
    const n = LOW_POWER ? Math.ceil(MILESTONE.glints / 2) : MILESTONE.glints;
    this._glints.burst(
      x,
      post?.y ?? l.barY,
      n,
      MILESTONE.glintSpeed,
      MILESTONE.glintSize,
      this._colour,
    );
    console.info(`[econ] notch ${step} ${id}`);
    barCues.onNotch?.(step, id);
  }

  private _setLauncher(id: string): void {
    // A new next launcher after one was bought: the one bar's chest stands open for a moment.
    if (this._id !== null) slotState.openMs = ONEBAR.openMs;
    this._id = id;
    const gun = launcherDef(id);
    const colour = gun ? rarityColour(gun.rarity) : COLOUR.softSlate;
    this._colour = colour;
    this._rim.setTint(colour);
    this._frame.setTint(COLOUR.sunnyGold);
    // The painted coin may have arrived since the bar was made.
    this._coin.setTexture(bakeCarnivalCoins(this._scene).hud);
    this._glow.setTint(colour);
  }

  private _paint(): void {
    const l = this._l;
    const full = this._share >= 1;
    const pulse = full ? 1 + BAR.fullPulse * Math.sin(this._age * BAR.fullHz * Math.PI * 2) : 1;
    // Calm until full: no swell for a coin or a notch (it must never look ready, or pressable, when it is not).
    const m = 1;
    const swell = pulse;
    const ringScale = (l.ringR / (RIM_R - 1)) * BAKED_SCALE * swell;
    const f = this._fade;
    for (const o of [this._disc, this._rim, this._track, this._frame, this._fill]) o.setAlpha(f);
    this._disc.setPosition(l.ringX, l.ringY).setScale(ringScale);
    this._rim.setPosition(l.ringX, l.ringY).setScale(ringScale);
    this._glow
      .setPosition(l.ringX, l.ringY)
      .setScale(((l.ringR * 1.5) / GLOW_R) * BAKED_SCALE * swell)
      .setVisible(full || this._spent > 0)
      .setAlpha(f * (full ? 0.55 + 0.3 * Math.sin(this._age * 6) : 0.3 * this._spent));
    this._picture(l, swell);
    // A notch's pulse swells the whole bar about its middle.
    const sx = (l.barW / (TRACK_HALF_W * 2)) * BAKED_SCALE * m;
    const sy = (l.barH / (TRACK_HALF_H * 2)) * BAKED_SCALE * m;
    const cx = l.barLeft + l.barW / 2;
    this._track.setPosition(cx, l.barY).setScale(sx, sy);
    this._frame.setPosition(cx, l.barY).setScale(sx, sy);
    const texW = this._fill.frame.realWidth;
    const k = fillCrop(this._shown, FILL_INSET);
    this._fill
      .setPosition(cx - (l.barW / 2) * m, l.barY)
      .setScale(sx, sy)
      .setCrop(0, 0, texW * k, this._fill.frame.realHeight)
      .setTint(this._spent > 0 || this._tick > 0.6 ? 0xfff4c8 : 0xffffff);
    this._coin
      .setPosition(l.barLeft + 2, l.barY)
      .setScale(((l.barH * COIN_SHARE) / 36) * BAKED_SCALE * (full ? pulse : 1))
      .setAlpha(f);
    this._glint
      .setPosition(cx + l.barW * m * (Math.max(0.02, k) - 0.5), l.barY)
      .setScale(BAKED_SCALE * (1 + 0.6 * this._tick), sy)
      .setAlpha(f * this._tick);
  }

  /** The launcher's picture inside the ring: a dark shape, in colour from the bottom up to the gold's share. */
  private _picture(l: BarLayout, swell: number): void {
    // Never an empty ring: its own picture, fetched the first frame it is wanted, or a stand-in meanwhile.
    const key = this._id ? nextPictureKey(this._scene, this._id) : '';
    if (!key || !this._scene.textures.exists(key) || this.nextIn <= 0) {
      this._pic.setVisible(false);
      this._picCol.setVisible(false);
      return;
    }
    if (this._pic.texture.key !== key) {
      this._pic.setTexture(key).setTintFill(COLOUR.ink);
      this._picCol.setTexture(key);
    }
    const fit = (l.ringR * BAR.pictureShare) / Math.max(this._pic.width, this._pic.height);
    const bob = this._share >= 1 ? Math.sin(this._age * 5) * 3 : 0;
    const rot = this._share >= 1 ? Math.sin(this._age * 3) * 0.08 : 0;
    // Always in colour: the bar already says how far there is to go (a silhouette colouring in was a third gauge).
    const c = 1;
    const h = this._pic.height;
    for (const p of [this._pic, this._picCol])
      p.setPosition(l.ringX, l.ringY + bob)
        .setScale(fit * swell * this.nextIn)
        .setRotation(rot);
    this._pic.setVisible(c < 1).setAlpha(0.82 * this._fade);
    this._picCol
      .setVisible(c > 0)
      .setAlpha(this._fade)
      .setCrop(0, h * (1 - c), this._pic.width, h * c);
  }

  destroy(): void {
    for (const o of this._all) o.destroy();
    this._glints.destroy();
  }
}
