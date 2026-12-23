/**
 * Beat one of the end of a place: the singer just freed swells out of the burst cage into the middle
 * of the stage over one big star burst (turning rays and a gold star that flashes and fades), hops
 * for joy and drops into the band's pip. One coin spins out of the burst to the HUD's counter. No
 * stars to count and no tally: one idea. Pure looks over `winRules.winFrame`.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { FREED_RAYS } from '../freed/freedArt';
import { WIN_DEPTH, WIN_LOOK } from './win.data';
import { BIG_STAR_R, WIN_ART } from './winArt';
import { singerPicture } from './winKeys';
import type { WinLayout } from './winLayout';
import type { WinFrame } from './winRules';

/** The rays' baked radius (`freedArt`), and the coin's spin. */
const RAYS_R = 215;
const COIN_SPIN_MS = 110;
const COIN_ARC_PX = 120;

interface Pt {
  readonly x: number;
  readonly y: number;
}

export class WinHero {
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _star: Phaser.GameObjects.Image;
  private readonly _img: Phaser.GameObjects.Image | null;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _coinFrames: readonly string[];
  private readonly _scale: number;
  private _bumped = false;

  constructor(
    scene: Phaser.Scene,
    placeId: string,
    private readonly _l: WinLayout,
    private readonly _from: Pt,
    private readonly _pip: { readonly x: number; readonly y: number; readonly d: number },
    private readonly _counter: () => Pt,
    private readonly _bump: () => void,
  ) {
    const b = _l.burst;
    this._rays = scene.add
      .image(b.x, b.y, FREED_RAYS)
      .setDepth(WIN_DEPTH.rays)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale((BAKED_SCALE * b.r * 1.35) / RAYS_R)
      .setVisible(false);
    this._star = scene.add
      .image(b.x, b.y, WIN_ART.bigStar)
      .setDepth(WIN_DEPTH.rays)
      .setVisible(false);
    const key = singerPicture(placeId).key;
    this._img = scene.textures.exists(key)
      ? scene.add.image(0, 0, key).setOrigin(0.5, 1).setDepth(WIN_DEPTH.hero).setVisible(false)
      : null;
    this._scale = this._img ? _l.hero.h / this._img.height : 1;
    const coins = bakeCarnivalCoins(scene);
    this._coinFrames = coins.frames;
    this._coin = scene.add
      .image(b.x, b.y, coins.frames[0] ?? coins.hud)
      .setDepth(WIN_DEPTH.fx)
      .setVisible(false);
  }

  /** Per frame: `f` is the moment's frame, `tMs` its time. */
  update(f: WinFrame, tMs: number): void {
    const on = f.on.has('singer') && f.toPip < 1;
    this._burst(f, tMs);
    this._singer(f, on);
    this._coinFlight(f, tMs);
  }

  /** The star burst: the star flashes big and fades; the rays turn until the singer drops into the pip. */
  private _burst(f: WinFrame, tMs: number): void {
    const b = this._l.burst;
    const on = f.on.has('burst');
    const away = 1 - f.toPip;
    this._rays
      .setVisible(on && away > 0)
      .setRotation(tMs / 2400)
      .setAlpha(0.9 * Math.min(1, tMs / 180) * away);
    const k = f.flash;
    const size = (b.r * WIN_LOOK.starShare) / BIG_STAR_R;
    this._star
      .setVisible(on && k < 1)
      .setScale(BAKED_SCALE * size * Math.max(0.05, f.pop) * (1 + WIN_LOOK.starGrow * k))
      .setRotation(k * 0.6)
      .setAlpha(1 - k * k);
  }

  /** Out of the cage to the middle, a hop, then (shrinking) in an arc into the pip's plate. */
  private _singer(f: WinFrame, on: boolean): void {
    const img = this._img;
    if (!img) return;
    img.setVisible(on);
    if (!on) return;
    const h = this._l.hero;
    const e = f.rise;
    let x = this._from.x + (h.x - this._from.x) * e;
    let y = this._from.y + (h.y - this._from.y) * e;
    let sx = this._scale * Math.max(0.05, f.pop);
    let sy = sx;
    if (f.hop > 0 && f.hop < 1) {
      const lift = Math.sin(f.hop * Math.PI);
      y -= lift * WIN_LOOK.hopPx;
      sy *= 1 + 0.08 * lift;
      sx *= 1 - 0.05 * lift;
    }
    if (f.toPip > 0) {
      const k = f.toPip;
      const end = this._pip.d / img.height;
      // Its feet travel so that, at its smallest, the picture sits centred on the plate.
      const toY = this._pip.y + this._pip.d / 2;
      x = h.x + (this._pip.x - h.x) * k;
      y = h.y + (toY - h.y) * k - Math.sin(k * Math.PI) * WIN_LOOK.dropArcPx;
      sx = sy = this._scale + (end - this._scale) * k;
    }
    img.setPosition(x, y).setScale(sx, sy);
  }

  /** One coin from the burst to the counter, spinning; the counter bounces as it lands. */
  private _coinFlight(f: WinFrame, tMs: number): void {
    const k = f.coin;
    const flying = k > 0 && k < 1;
    this._coin.setVisible(flying);
    if (k >= 1 && !this._bumped) {
      this._bumped = true;
      this._bump();
    }
    if (!flying) return;
    const a = this._l.burst;
    const to = this._counter();
    const e = k * k * (3 - 2 * k);
    const frame = this._coinFrames[Math.floor(tMs / COIN_SPIN_MS) % this._coinFrames.length];
    if (frame) this._coin.setTexture(frame);
    this._coin
      .setPosition(
        a.x + (to.x - a.x) * e,
        a.y + (to.y - a.y) * e - Math.sin(k * Math.PI) * COIN_ARC_PX,
      )
      .setScale(BAKED_SCALE * (1.5 - 0.5 * e));
  }

  destroy(): void {
    for (const o of [this._rays, this._star, this._img, this._coin]) o?.destroy();
  }
}
