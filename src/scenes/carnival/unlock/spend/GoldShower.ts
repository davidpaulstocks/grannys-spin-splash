/**
 * The gold shower from the purse into the present: coins, gold bars from a million, small money bags
 * from a billion (`spendRules.showerKinds`), each leaving the purse at its time and flying a shallow arc
 * to the present's top, landing at its time. A pool sized for the biggest shower; nothing is made later.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { BAG_DRAWN_H, PURSE_ART, bakePurseArt } from '../../purse/goldArt';
import { PURSE_ART as PAINTED, type PurseArtFile } from '../../purse/purseArt.data';
import { SPEND } from '../unlock.data';
import { arcPoint, showerTimes, type PieceKind } from './spendRules';

interface Piece {
  readonly img: Phaser.GameObjects.Image;
  leave: number;
  land: number;
  from: { x: number; y: number };
  on: boolean;
  spin: number;
}

/** How big each kind flies (a share of its baked picture). */
const SIZE: Readonly<Record<PieceKind, number>> = { coin: 1, bar: 1.25, bag: 34 / BAG_DRAWN_H };
const POOL = 16;
/** The painted bits (when they are in) and how tall each flies, logical px. */
const PAINTED_KIND: Readonly<Record<PieceKind, PurseArtFile>> = {
  coin: PAINTED.coinStack,
  bar: PAINTED.goldBar,
  bag: PAINTED.moneyBag,
};
const PAINTED_PX: Readonly<Record<PieceKind, number>> = { coin: 30, bar: 28, bag: 36 };

export class GoldShower {
  private readonly _pieces: Piece[] = [];
  private readonly _keys: Readonly<Record<PieceKind, string>>;
  private _t = 0;
  /** Each piece's arrival, in order (the caller counts them). */
  onLand: ((i: number, n: number) => void) | null = null;
  private _n = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    const scene = _scene;
    bakePurseArt(scene);
    const coins = bakeCarnivalCoins(scene);
    this._keys = { coin: coins.frames[0] ?? coins.hud, bar: PURSE_ART.bar, bag: PURSE_ART.bag };
    for (let i = 0; i < POOL; i++) {
      const img = scene.add
        .image(0, 0, this._keys.coin)
        .setDepth(SPEND.depth + 2)
        .setVisible(false);
      this._pieces.push({ img, leave: 0, land: 0, from: { x: 0, y: 0 }, on: false, spin: 0 });
    }
  }

  /** Pours `kinds` (in order) from `from`; times are ms from now. */
  pour(kinds: readonly PieceKind[], from: { x: number; y: number }): void {
    const n = Math.min(kinds.length, this._pieces.length);
    const { leave, land } = showerTimes(n);
    this._t = 0;
    this._n = n;
    for (let i = 0; i < this._pieces.length; i++) {
      const p = this._pieces[i] as Piece;
      const kind = kinds[i];
      p.on = i < n && kind !== undefined;
      p.img.setVisible(false);
      if (!p.on || kind === undefined) continue;
      p.leave = leave[i] ?? 0;
      p.land = land[i] ?? 0;
      p.from = { x: from.x, y: from.y };
      p.spin = (i % 2 ? 1 : -1) * (6 + (i % 3) * 2);
      const art = PAINTED_KIND[kind];
      if (this._scene.textures.exists(art.key))
        p.img.setTexture(art.key).setScale(PAINTED_PX[kind] / art.h);
      else p.img.setTexture(this._keys[kind]).setScale(BAKED_SCALE * SIZE[kind]);
    }
  }

  /** One frame: `dtMs` real ms, the present's top `to` (it moves as it drops). */
  update(dtMs: number, to: { x: number; y: number }): void {
    this._t += dtMs;
    this._pieces.forEach((p, i) => {
      if (!p.on || this._t < p.leave) return;
      if (this._t >= p.land) {
        p.on = false;
        p.img.setVisible(false);
        this.onLand?.(i, this._n);
        return;
      }
      const u = (this._t - p.leave) / (p.land - p.leave);
      const at = arcPoint(p.from, to, u, SPEND.arcPx);
      p.img
        .setVisible(true)
        .setPosition(at.x, at.y)
        .setRotation(p.spin * u);
    });
  }

  /** Every piece gone at once. */
  clear(): void {
    for (const p of this._pieces) {
      p.on = false;
      p.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const p of this._pieces) p.img.destroy();
  }
}
