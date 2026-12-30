/**
 * The top-right readout on one plate of glass: Granny's hearts (drawn by `HeartHud`, untouched) and, under them, the
 * coins held as one big number whose digits roll as it counts. It stands in for `LeanGold` while glass is on.
 */

import type Phaser from 'phaser';

import { BigNumber } from '../../../ui/glass/BigNumber';
import { GlassPlate } from '../../../ui/glass/GlassPlate';
import { onGrid } from '../../../ui/glass/glassRules';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { slotState } from '../goalbar/onebarState';
import { heartSlots, heartsRect } from '../hud/hudLayout';
import { LEAN_GOLD } from '../hudtruth/hudtruth.data';
import { easeGold, goldText } from '../hudtruth/hudtruthRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { LIVES_GLASS as L } from './glassHud.data';

export class LivesPlate {
  private readonly _plate: GlassPlate;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _num: BigNumber;
  private readonly _k = view.portrait ? 'portrait' : 'landscape';
  private _shown = 0;
  private _pop = 0;
  private _heldMs = 0;

  constructor(scene: Phaser.Scene) {
    this._plate = new GlassPlate(scene, L.depth);
    this._coin = scene.add
      .image(0, 0, bakeCarnivalCoins(scene).hud)
      .setDepth(LEAN_GOLD.depth)
      .setVisible(false);
    this._num = new BigNumber(scene, {
      px: L.px[this._k],
      align: 'right',
      tint: COLOUR.sunnyGold,
      roll: true,
    });
    this._num.root.setDepth(LEAN_GOLD.depth).setVisible(false);
    this._num.set('0');
  }

  /** One frame: `gold` is what the show holds, `wanted` whether the readout shows at all. */
  update(dtMs: number, gold: number, wanted: boolean): void {
    // The first-ever picture lesson holds the goal bar big over this corner: one thing at a time.
    if (slotState.hold) this._heldMs += dtMs;
    const on = wanted && !(slotState.hold && this._heldMs < L.lessonMs);
    this._plate.setVisible(on);
    this._coin.setVisible(on);
    this._num.root.setVisible(on);
    if (!on) return;
    const before = this._shown;
    this._shown = easeGold(this._shown, gold, dtMs);
    if (this._shown > before) this._pop = 1;
    this._pop = Math.max(0, this._pop - dtMs / LEAN_GOLD.popMs);
    this._num.set(goldText(this._shown)).update(dtMs);

    const lives = activeJeopardy()?.health;
    const k = this._k;
    const row = heartsRect(view, lives ? heartSlots(lives.hearts, lives.max) : 1);
    const right = row.x + row.w;
    const coin = L.coinPx[k];
    const inside = this._num.width + L.gapPx + coin;
    const w = lives ? row.w : Math.max(L.aloneMinW, onGrid(inside));
    const top = row.y - (lives ? L.padTop[k] : 0);
    const h = (lives ? L.padTop[k] + row.h : 0) + L.rowH[k] + (lives ? L.padBottom : 0);
    this._plate.cover({ x: right - w - L.padX, y: top, w: w + L.padX * 2, h });
    const y = top + h - (lives ? L.padBottom : 0) - L.rowH[k] / 2;
    const edge = right - 4;
    // A total too long for the plate is drawn smaller, never cut.
    const fit = Math.min(1, w / Math.max(1, inside + 8));
    this._num.root.setPosition(edge, y).setScale(fit * (1 + 0.06 * this._pop));
    this._coin
      .setPosition(
        edge - (this._num.width * (1 + 0.06 * this._pop) + L.gapPx) * fit - (coin * fit) / 2,
        y,
      )
      .setDisplaySize(coin * fit, coin * fit)
      .setScale(this._coin.scaleX * (1 + 0.12 * this._pop));
  }

  destroy(): void {
    this._plate.destroy();
    this._coin.destroy();
    this._num.destroy();
  }
}
