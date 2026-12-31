/**
 * The spending, drawn from the win's time (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, the owner's change of the
 * same day: "the money drains and they get the blaster in their hands"): the BUY button, then a stream of
 * coins from the big number into the blaster while the number runs down, with what is being spent beside it.
 * Which coin is where is only a matter of the time, so a press that jumps the win needs nothing undone.
 */

import type Phaser from 'phaser';

import { COLOUR_HEX } from '../../../../utils/colour';
import { formatCount } from '../../../../utils/formatCount';
import { textStyle } from '../../../../utils/typography';
import { view } from '../../../../utils/view';
import type { CarnivalFx } from '../../CarnivalFx';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { stickerNote } from '../../progress/stickers/stickerSound';
import { spendCues } from '../../unlock/spendCues';
import { BIG_WIN_DEPTH } from './bigwinArt';
import type { BigWinLayout } from './bigwinLayout';
import type { BigWinPay } from './bigwinPay';
import { litAt, popAt, through, type Deal, type WinMarks } from './bigwinRules';
import { BuyButton } from './BuyButton';
import { coinSpot, SPEND_COINS } from './spendRules';

const COIN_PX = 46;
/** A coin note every this many coins, going down as the money does. */
const NOTE_EVERY = 3;
const TOP_NOTE = 8;
/** The heap's middle, left of the number's, before the number's own scale. */
const HEAP_DX = 120;

export class SpendLane {
  /** When the bank covers the price (never for a goal still being saved for). */
  readonly litMs: number;
  private readonly _button: BuyButton;
  private readonly _coins: Phaser.GameObjects.Image[];
  private readonly _minus: Phaser.GameObjects.Text;
  private readonly _n: number;
  private _last = -1;

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _l: BigWinLayout,
    private readonly _pay: BigWinPay,
    private readonly _m: WinMarks,
    deal: Deal,
    lite: boolean,
    reduced: boolean,
  ) {
    this.litMs = deal === 'buy' ? litAt(_pay.start, _pay.price, _pay.plan, _pay.extra) : Infinity;
    this._button = new BuyButton(scene, _l.buy, _pay.price, _m, deal, this.litMs, reduced);
    this._n = deal === 'buy' ? (lite ? SPEND_COINS.lite : SPEND_COINS.full) : 0;
    const key = bakeCarnivalCoins(scene).hud;
    this._coins = Array.from({ length: this._n }, () => {
      const c = scene.add.image(0, 0, key).setDepth(BIG_WIN_DEPTH.coins).setVisible(false);
      return c.setScale(COIN_PX / Math.max(1, c.height));
    });
    this._minus = scene.add
      .text(
        _l.gold.x,
        _l.iconsY,
        `-${formatCount(_pay.price, 9)}`,
        textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(BIG_WIN_DEPTH.coins + 1)
      .setVisible(false);
  }

  /** One frame at the win's time `t`, the counter at `bank`. */
  update(t: number, bank: number): void {
    const m = this._m;
    this._button.update(t, this._pay.price > 0 ? bank / this._pay.price : 1);
    this._sounds(t);
    if (this._n > 0) this._pour(t);
    const on = t >= m.spendMs && t < m.landMs + 160;
    const k = through(t, m.landMs - 40, 200);
    this._minus
      .setVisible(on)
      .setScale(popAt(through(t, m.spendMs, 140)))
      .setAlpha(1 - k)
      .setY(this._l.iconsY + 26 * k);
    this._last = t;
  }

  private _pour(t: number): void {
    const m = this._m;
    // The last coin is in as the blaster leaves for her hands.
    const span = Math.max(m.drainedMs, m.flyMs) - m.spendMs;
    const to = { x: this._l.hang.x, y: Math.min(this._l.hang.y, view.bottom) };
    // Out of the heap beside the number, so its figures can be read as they fall.
    const from = { x: this._l.gold.x - HEAP_DX * this._l.gold.scale, y: this._l.gold.y };
    this._coins.forEach((c, i) => {
      const s = coinSpot(t - m.spendMs, i, this._n, span, from, to);
      c.setVisible(s.on);
      if (s.on) c.setPosition(s.x, s.y).setRotation(s.rot);
      if (s.landed && !coinSpot(this._last - m.spendMs, i, this._n, span, from, to).landed) {
        spendCues.coin(i, this._n);
        if (i % NOTE_EVERY === 0) stickerNote(Math.max(1, TOP_NOTE - i / NOTE_EVERY));
      }
    });
  }

  private _sounds(t: number): void {
    const past = (at: number): boolean => this._last < at && t >= at;
    if (past(this.litMs)) this._fx.ring(this._l.buy.x, this._l.buy.y, 2.2);
    if (!past(this._m.spendMs)) return;
    spendCues.paid();
    spendCues.drain(this._m.drainedMs - this._m.spendMs);
  }

  destroy(): void {
    this._button.destroy();
    this._minus.destroy();
    for (const c of this._coins) c.destroy();
  }
}
