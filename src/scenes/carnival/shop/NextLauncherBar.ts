/**
 * The next launcher, under the hearts: its picture in a ring of its rarity's colour, a dark shape until
 * the bar beside it is nearly full, and the bar, framed in the same colour, that the flying coins fill
 * with gold. Full, it glows and bobs until it is bought. Every shape is baked once; nothing is drawn per
 * frame. No words. A launcher whose new art is in shows its card (art/showcase.ts) once that is in.
 */

import Phaser from 'phaser';

import { rarityColour } from '../../../ui/gunRarity';
import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { BAR } from './shop.data';
import { barLayout, coinPoint, fillCrop, showsColour, type BarLayout } from './shopRules';
import { launcherDef } from '../launchers/launcherDefs';
import { showcaseKey } from '../launchers/art/showcase';

const KEY = {
  disc: 'shop-disc',
  rim: 'shop-rim',
  track: 'shop-track',
  fill: 'shop-fill',
  frame: 'shop-frame',
  glint: 'shop-glint',
} as const;
const RIM_R = 46;
/** The baked glow's radius (`carnivalArt`). */
const GLOW_R = 120;
const TRACK_HALF_W = 80;
const TRACK_HALF_H = 13;

/** Bakes the bar's shapes once (white where a rarity's colour will tint them). */
function bakeBarArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, KEY.disc, RIM_R, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, RIM_R - 1);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, RIM_R - 4 - BAR.rimPx);
  });
  bakeGraphics(scene, KEY.rim, RIM_R, (g) => {
    g.lineStyle(BAR.rimPx, 0xffffff, 1).strokeCircle(0, 0, RIM_R - 4 - BAR.rimPx / 2);
  });
  const w = TRACK_HALF_W * 2;
  const h = TRACK_HALF_H * 2;
  bakeGraphicsRect(scene, KEY.track, TRACK_HALF_W, TRACK_HALF_H, (g) => {
    g.fillStyle(COLOUR.ink, 0.62).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  });
  bakeGraphicsRect(scene, KEY.fill, TRACK_HALF_W, TRACK_HALF_H, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(
      -w / 2 + 4,
      -h / 2 + 4,
      w - 8,
      h - 8,
      h / 2 - 4,
    );
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-w / 2 + 8, -h / 2 + 5, w - 16, 4, 2);
  });
  bakeGraphicsRect(scene, KEY.glint, 8, TRACK_HALF_H, (g) => {
    g.fillStyle(0xffffff, 0.55).fillRoundedRect(-8, -h / 2 + 2, 16, h - 4, 6);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-3, -h / 2 + 3, 6, h - 6, 3);
  });
  bakeGraphicsRect(scene, KEY.frame, TRACK_HALF_W, TRACK_HALF_H, (g) => {
    g.lineStyle(BAR.framePx, 0xffffff, 1).strokeRoundedRect(
      -w / 2 + BAR.framePx / 2,
      -h / 2 + BAR.framePx / 2,
      w - BAR.framePx,
      h - BAR.framePx,
      h / 2 - BAR.framePx / 2,
    );
  });
}

export class NextLauncherBar {
  private readonly _disc: Phaser.GameObjects.Image;
  private readonly _rim: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _frame: Phaser.GameObjects.Image;
  /** The bright slice at the gold's edge as a gain lands (every hit's tick). */
  private readonly _glint: Phaser.GameObjects.Image;
  private _tick = 0;
  private readonly _all: Phaser.GameObjects.Image[];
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
    this._disc = add(KEY.disc, d);
    this._pic = _scene.add
      .image(0, 0, '__DEFAULT')
      .setDepth(d + 1)
      .setVisible(false);
    this._rim = add(KEY.rim, d + 2);
    this._track = add(KEY.track, d);
    this._fill = add(KEY.fill, d + 1).setOrigin(0, 0.5);
    this._frame = add(KEY.frame, d + 2);
    this._glint = add(KEY.glint, d + 2).setBlendMode(Phaser.BlendModes.ADD);
    this._all = [
      this._glint,
      this._glow,
      this._disc,
      this._pic,
      this._rim,
      this._track,
      this._fill,
      this._frame,
    ];
    this._l = barLayout(view);
  }

  /** Where a coin lands now: the gold edge of the bar (null while it has stepped aside: the counter takes them). */
  coinPoint(): { x: number; y: number } | null {
    return !this._on || this._fade < 0.5 ? null : coinPoint(this._l, this._shown);
  }

  /** Where the picture is (the bought launcher bursts out of it). */
  picturePoint(): { x: number; y: number } {
    return { x: this._l.ringX, y: this._l.ringY };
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
  }

  /** Each frame: the next launcher (null when every one is owned), how full its bar is (0 to 1), and whether it steps aside. */
  show(id: string | null, share: number, dtMs: number, aside = false): void {
    this._fade = Math.min(1, Math.max(0, this._fade + (aside ? -1 : 1) * (dtMs / BAR.fadeMs)));
    this._on = id !== null;
    const on = this._on && this._fade > 0;
    for (const o of this._all) o.setVisible(on);
    if (!on || id === null) return;
    this._l = barLayout(view);
    this._age += dtMs / 1000;
    this._pop = Math.max(0, this._pop - dtMs / BAR.popMs);
    this._spent = Math.max(0, this._spent - dtMs / 600);
    this._tick = Math.max(0, this._tick - dtMs / BAR.tickMs);
    this._share = share;
    // The gold catches up quickly with what the counter holds (the coins in flight are on their way).
    this._shown += (share - this._shown) * Math.min(1, dtMs / 180);
    if (id !== this._id) this._setLauncher(id);
    this._paint();
  }

  private _setLauncher(id: string): void {
    this._id = id;
    const gun = launcherDef(id);
    const colour = gun ? rarityColour(gun.rarity) : COLOUR.softSlate;
    this._rim.setTint(colour);
    this._frame.setTint(colour);
    this._glow.setTint(colour);
  }

  private _paint(): void {
    const l = this._l;
    const full = this._share >= 1;
    const pulse = full ? 1 + BAR.fullPulse * Math.sin(this._age * BAR.fullHz * Math.PI * 2) : 1;
    const swell = (1 + BAR.pop * this._pop) * pulse;
    const ringScale = (l.ringR / (RIM_R - 1)) * BAKED_SCALE * swell;
    const f = this._fade;
    for (const o of [this._disc, this._rim, this._track, this._frame, this._fill]) o.setAlpha(f);
    this._disc.setPosition(l.ringX, l.ringY).setScale(ringScale);
    this._rim.setPosition(l.ringX, l.ringY).setScale(ringScale);
    this._glow
      .setPosition(l.ringX, l.ringY)
      .setScale(((l.ringR * 1.5) / GLOW_R) * BAKED_SCALE * swell)
      .setAlpha(f * (full ? 0.55 + 0.3 * Math.sin(this._age * 6) : 0.12 + 0.3 * this._spent));
    this._picture(l, swell);
    const sx = (l.barW / (TRACK_HALF_W * 2)) * BAKED_SCALE;
    const sy = (l.barH / (TRACK_HALF_H * 2)) * BAKED_SCALE * (1 + 0.5 * BAR.pop * this._pop);
    const cx = l.barLeft + l.barW / 2;
    this._track.setPosition(cx, l.barY).setScale(sx, sy);
    this._frame.setPosition(cx, l.barY).setScale(sx, sy);
    const texW = this._fill.frame.realWidth;
    const k = fillCrop(this._shown, 4 / (TRACK_HALF_W * 2));
    this._fill
      .setPosition(l.barLeft, l.barY)
      .setScale(sx, sy)
      .setCrop(0, 0, texW * k, this._fill.frame.realHeight)
      .setTint(this._spent > 0 || this._tick > 0.6 ? 0xffffff : COLOUR.sunnyGold);
    this._glint
      .setPosition(l.barLeft + l.barW * Math.max(0.02, k), l.barY)
      .setScale(BAKED_SCALE * (1 + 0.6 * this._tick), sy)
      .setAlpha(f * this._tick);
  }

  /** The launcher's picture inside the ring: a dark shape until the bar is nearly full. */
  private _picture(l: BarLayout, swell: number): void {
    const key = this._id ? showcaseKey(this._id, (k) => this._scene.textures.exists(k)) : '';
    if (!key || !this._scene.textures.exists(key)) {
      this._pic.setVisible(false);
      return;
    }
    if (this._pic.texture.key !== key) this._pic.setTexture(key);
    const fit = (l.ringR * BAR.pictureShare) / Math.max(this._pic.width, this._pic.height);
    const bob = this._share >= 1 ? Math.sin(this._age * 5) * 3 : 0;
    this._pic
      .setVisible(true)
      .setPosition(l.ringX, l.ringY + bob)
      .setScale(fit * swell)
      .setRotation(this._share >= 1 ? Math.sin(this._age * 3) * 0.08 : 0);
    if (showsColour(this._share)) this._pic.clearTint().setAlpha(this._fade);
    else this._pic.setTintFill(COLOUR.ink).setAlpha(0.82 * this._fade);
  }

  destroy(): void {
    for (const o of this._all) o.destroy();
  }
}
