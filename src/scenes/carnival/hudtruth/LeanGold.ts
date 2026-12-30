/**
 * The coin total in the lean HUD: a baked coin and one number under the hearts, counting up as coins land
 * (the owner's assessment: the lean HUD took the gold off the screen, so a player never saw what a pop paid).
 * Baked glyphs and one coin picture; nothing is redrawn, only swapped, and only when the shown number changes.
 */

import type Phaser from 'phaser';

import { GlyphRow } from '../../../ui/GlyphRow';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { HUD } from '../hud/hud.data';
import { heartsRect } from '../hud/hudLayout';
import { LEAN_GOLD } from './hudtruth.data';
import { easeGold, goldText } from './hudtruthRules';

export class LeanGold {
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _row: GlyphRow;
  private _shown = 0;
  private _pop = 0;

  constructor(scene: Phaser.Scene) {
    const d = LEAN_GOLD.depth;
    this._coin = scene.add.image(0, 0, bakeCarnivalCoins(scene).hud).setDepth(d).setVisible(false);
    this._row = new GlyphRow(scene, 0, 0, 'displayM', '#FFC93C', '#1F2138', 'left')
      .setText('0')
      .setDepth(d)
      .setVisible(false);
  }

  /** One frame: `gold` is what the show holds, `on` whether the row shows at all. */
  update(dtMs: number, gold: number, on: boolean): void {
    this._coin.setVisible(on);
    this._row.setVisible(on);
    if (!on) return;
    const before = this._shown;
    this._shown = easeGold(this._shown, gold, dtMs);
    if (this._shown > before) this._pop = 1;
    this._pop = Math.max(0, this._pop - dtMs / LEAN_GOLD.popMs);
    this._row.setText(goldText(this._shown));
    const k = view.portrait ? 'portrait' : 'landscape';
    const hearts = heartsRect(view, HUD.hearts.shown);
    const cs = BAKED_SCALE * LEAN_GOLD.coinScale[k];
    const half = this._coin.width * cs * 0.5;
    const scale = 1 + LEAN_GOLD.pop * this._pop;
    const w = this._row.width * scale;
    const right = hearts.x + hearts.w;
    const y = hearts.y + hearts.h + LEAN_GOLD.gapPx + half;
    this._row.setScale(scale).setPosition(right - w, y);
    this._coin
      .setScale(cs * (1 + 0.5 * LEAN_GOLD.pop * this._pop))
      .setPosition(right - w - LEAN_GOLD.coinGapPx - half, y);
  }

  /** Where a coin may fly to: the coin picture's centre. */
  point(): { x: number; y: number } {
    return { x: this._coin.x, y: this._coin.y };
  }

  destroy(): void {
    this._coin.destroy();
    this._row.destroy();
  }
}
