/** The count of hits in a row as a pill of glass beside the launcher ("x" small, the number big, a dot that turns gold once hits pay more). In place of `StreakCount` while glass is on. */

import type Phaser from 'phaser';

import { GlassPill } from '../../../ui/glass/GlassPill';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { goldMultiplier } from '../carnivalRules';
import { ONE_STREAK } from '../onebomb/onebomb.data';
import { STREAK_GLASS as S } from './glassHud.data';

export class StreakPill {
  private readonly _pill: GlassPill;
  private readonly _k = view.portrait ? 'portrait' : 'landscape';
  private _n = 0;
  private _swell = 0;
  private _out = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _muzzle: () => { x: number; y: number },
  ) {
    this._pill = new GlassPill(scene, {
      px: S.px[this._k],
      h: S.h[this._k],
      dot: true,
      roll: true,
    });
    this._pill.root.setDepth(ONE_STREAK.depth).setVisible(false);
  }

  /** One frame of `dt` ms with `n` hits in a row (`on`: the wall is being played). */
  update(dt: number, n: number, on: boolean): void {
    const show = on && n >= ONE_STREAK.from;
    if (show && n !== this._n) {
      if (n > this._n) this._swell = 1;
      this._pill.set(String(n), '', 'x', goldMultiplier(n) > 1 ? COLOUR.sunnyGold : COLOUR.cloud);
    }
    this._n = n;
    this._out = show ? 1 : Math.max(0, this._out - dt / ONE_STREAK.fadeMs);
    this._swell = Math.max(0, this._swell - dt / ONE_STREAK.swellMs);
    const root = this._pill.root;
    root.setVisible(this._out > 0);
    if (this._out <= 0) return this._pill.relax();
    this._pill.update(dt);
    const m = this._muzzle();
    const [dx, dy] = S.at[this._k];
    root
      .setPosition(
        Math.min(m.x + dx, view.right - S.edgePx - this._pill.width / 2),
        m.y + dy + (1 - this._out) * 24,
      )
      .setAlpha(this._out)
      .setScale((0.8 + 0.2 * this._out) * (1 + S.swell * this._swell * this._swell));
  }

  /** Where the pill is drawn now (null: it is not up). */
  get at(): { x: number; y: number } | null {
    return this._out > 0 ? { x: this._pill.root.x, y: this._pill.root.y } : null;
  }

  destroy(): void {
    this._pill.destroy();
  }
}
