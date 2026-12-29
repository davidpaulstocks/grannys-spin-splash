/** The count of hits in a row, beside the launcher: one number that swells with each hit and drops away at a miss. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { goldMultiplier } from '../carnivalRules';
import { WordFace } from '../words/WordFace';
import { ONE_STREAK } from './onebomb.data';

const GOLD = '#FFC93C';
const CLOUD = '#F5F2E8';

export class StreakCount {
  private readonly _face: WordFace;
  private _n = 0;
  private _swell = 0;
  private _out = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _muzzle: () => { x: number; y: number },
  ) {
    this._face = new WordFace(scene);
    this._face.setDepth(ONE_STREAK.depth);
    this._face.setVisible(false);
  }

  /** One frame of `dt` ms with `n` hits in a row (`on`: the wall is being played). */
  update(dt: number, n: number, on: boolean): void {
    const S = ONE_STREAK;
    const show = on && n >= S.from;
    if (show && n !== this._n) {
      if (n > this._n) this._swell = 1;
      // Gold once the count makes hits pay more.
      this._face.setWord(`x${n}`, goldMultiplier(n) > 1 ? GOLD : CLOUD);
    }
    this._n = n;
    this._out = show ? 1 : Math.max(0, this._out - dt / S.fadeMs);
    this._swell = Math.max(0, this._swell - dt / S.swellMs);
    this._face.setVisible(this._out > 0);
    if (this._out <= 0) return;
    const m = this._muzzle();
    const at = S.at[view.portrait ? 1 : 0] ?? [0, 0];
    this._face.setPosition(
      Math.min(m.x + at[0], view.right - 60),
      m.y + at[1] + (1 - this._out) * 40,
    );
    this._face.setScale(S.scale * this._out * (1 + S.swell * this._swell));
  }

  destroy(): void {
    this._face.destroy();
  }
}
