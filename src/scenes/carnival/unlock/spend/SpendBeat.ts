/**
 * SPEND, the beat between the landing that opens the prize and its REVEAL (docs/CARNIVAL_ECONOMY_LOOP
 * _STRATEGY.md section 4; numbers in `unlock.data.ts`, `SPEND`). At t0 the present drops in where the
 * launcher will be held up, its price on a gold tag; a gold shower pours from the purse into it (the
 * purse rolls down and the bar drains meanwhile: `purse/ShopPurse.ts`); each piece that lands jiggles
 * it and counts its tag down; at `paidMs` the tag is stamped paid; at `revealMs` it bursts open and the
 * caller reveals the launcher. Calls the sound seam (`spendCues`) at its beats; makes no sound itself.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { COLOUR } from '../../../../utils/colour';
import type { CarnivalFx } from '../../CarnivalFx';
import { Sparkles } from '../../purse/Sparkles';
import { LOG, SPEND } from '../unlock.data';
import { spendCues } from '../spendCues';
import { GoldShower } from './GoldShower';
import { Present } from './Present';
import { showerKinds, springAt, tagLeft } from './spendRules';

export class SpendBeat {
  private readonly _present: Present;
  private readonly _shower: GoldShower;
  private readonly _sparks: Sparkles;
  private _t = -1;
  private _price = 0;
  private _paid = false;
  private _revealed = true;
  /** Runs at REVEAL (the present bursts; the launcher springs out). */
  onReveal: (() => void) | null = null;

  constructor(scene: Phaser.Scene, fx: CarnivalFx) {
    this._present = new Present(scene, fx);
    this._shower = new GoldShower(scene);
    this._sparks = new Sparkles(scene, 10, SPEND.depth + 3);
    this._shower.onLand = (i, n) => {
      const t = this._present.target;
      this._present.land(tagLeft(this._price, i + 1, n));
      this._sparks.burst(t.x, t.y, 3, 220, 1.1, COLOUR.sunnyGold);
      spendCues.coin(i, n);
    };
  }

  /** Before REVEAL the launcher's own picture is hidden (the present stands in its place). */
  get revealed(): boolean {
    return this._revealed;
  }

  /** Ms since REVEAL (-1 before it, or when no spend ran). */
  get sinceReveal(): number {
    return this._t < 0 || !this._revealed ? -1 : this._t - SPEND.revealMs;
  }

  /**
   * t0: launcher `id` bought for `price` (`left` in the purse after it), tier `rank` in `colour`,
   * `picKey` its picture; the present drops at `held` (where it will be held up) and the gold leaves `from`.
   */
  start(
    a: { id: string; price: number; left: number; rank: number; colour: number; picKey: string },
    held: { x: number; y: number; w: number },
    from: { x: number; y: number },
  ): void {
    this._t = 0;
    this._price = a.price;
    this._paid = false;
    this._revealed = false;
    this._present.show(held, held.w * SPEND.widthShare, a.colour, a.picKey, a.price);
    this._shower.pour(showerKinds(a.price, LOW_POWER), from);
    console.info(`${LOG} spend ${a.id} price=${a.price} left=${a.left}`);
    spendCues.open(a.price, a.rank, { x: held.x, y: held.y });
  }

  /** One frame, real ms. */
  update(dtMs: number): void {
    this._present.update(dtMs);
    this._sparks.update(dtMs);
    if (this._t < 0) return;
    this._t += dtMs;
    if (!this._revealed) this._shower.update(dtMs, this._present.target);
    if (!this._paid && this._t >= SPEND.paidMs) {
      this._paid = true;
      this._present.paid();
      spendCues.paid();
    }
    if (!this._revealed && this._t >= SPEND.revealMs) {
      this._revealed = true;
      this._shower.clear();
      this._present.burst();
      spendCues.burst();
      this.onReveal?.();
    }
  }

  /** Until REVEAL the launcher's picture and rays are hidden behind the present (`showing`: a moment is under way); after it, it springs out. */
  cover(
    prize: {
      readonly _img: Phaser.GameObjects.Image;
      readonly _rays: Phaser.GameObjects.Image;
      readonly showing: boolean;
    },
    showing: boolean,
  ): void {
    const covered = !this._revealed && showing;
    prize._img.setAlpha(covered ? 0 : 1);
    prize._rays.setAlpha(covered ? 0 : 1);
    const since = this.sinceReveal;
    if (!covered && since >= 0 && prize.showing && prize._img.visible)
      prize._img.setScale(prize._img.scaleX * springAt(since));
  }

  /** Straight to the end (a heart lost, the scene leaving): nothing left on screen. */
  stop(): void {
    if (!this._revealed) this.onReveal?.();
    this._revealed = true;
    this._t = -1;
    this._shower.clear();
    this._present.hide();
  }

  destroy(): void {
    this._present.destroy();
    this._shower.destroy();
    this._sparks.destroy();
  }
}
