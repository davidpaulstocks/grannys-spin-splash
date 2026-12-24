/**
 * The win's coin rain, which can be splashed: while the end-of-place moment plays, gold coins fall
 * through it, and a press that lands on one pops it in a burst (and is NOT a skip), so the player has
 * something to do with the finger during the film (docs/PFT_PASS_PLAN_2026-12-24.md, bet C part 6).
 * It is only a picture and a sound: it banks nothing and never touches the padlock's gold.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import {
  COIN_TEXTURE_PX,
  RAIN_CAP,
  RAIN_FALL_PX_S,
  RAIN_FROM_MS,
  RAIN_PER_S,
  RAIN_SIZE_PX,
  RAIN_UNTIL_MS,
  nearestCoin,
} from './rainRules';
import { WIN_DEPTH } from './win.data';

interface Coin {
  img: Phaser.GameObjects.Image;
  vy: number;
  live: boolean;
}

export class WinRain {
  private readonly _coins: Coin[] = [];
  private _acc = 0;
  /** Pops so far (a read-out for the dev checks). */
  popped = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _onPop: (x: number, y: number) => void,
  ) {
    for (let i = 0; i < RAIN_CAP; i++)
      this._coins.push({
        img: scene.add.image(0, 0, ART.coin).setDepth(WIN_DEPTH.fx).setVisible(false),
        vy: 0,
        live: false,
      });
  }

  /** One frame at `tMs` into the moment. */
  update(dtS: number, tMs: number): void {
    if (tMs >= RAIN_FROM_MS && tMs <= RAIN_UNTIL_MS) {
      this._acc += dtS * RAIN_PER_S;
      while (this._acc >= 1) {
        this._acc -= 1;
        this._drop();
      }
    }
    for (const c of this._coins) {
      if (!c.live) continue;
      c.img.y += c.vy * dtS;
      c.img.rotation += dtS * 3;
      if (c.img.y > view.bottom + RAIN_SIZE_PX) this._kill(c);
    }
  }

  /** A press at (x, y): true if it popped a coin (so the press is not a skip). */
  press(x: number, y: number): boolean {
    const i = nearestCoin(
      this._coins.map((c) => ({ x: c.img.x, y: c.img.y, live: c.live })),
      x,
      y,
    );
    const c = this._coins[i];
    if (!c) return false;
    this._onPop(c.img.x, c.img.y);
    this._kill(c);
    this.popped++;
    return true;
  }

  destroy(): void {
    for (const c of this._coins) c.img.destroy();
  }

  private _drop(): void {
    const c = this._coins.find((q) => !q.live);
    if (!c) return;
    const [lo, hi] = RAIN_FALL_PX_S;
    c.live = true;
    c.vy = lo + Math.random() * (hi - lo);
    c.img
      .setPosition(view.left + Math.random() * view.width, view.top - RAIN_SIZE_PX)
      .setScale((BAKED_SCALE * RAIN_SIZE_PX) / COIN_TEXTURE_PX)
      .setVisible(true);
  }

  private _kill(c: Coin): void {
    c.live = false;
    c.img.setVisible(false);
  }
}
