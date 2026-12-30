/** The count of hits in a row: stamped where the bomb struck, it flies to its place beside the launcher (`hitfeel/streakLook.data.ts`; `?chainfeel=0`: it only swells there), and drops away at a miss. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { goldMultiplier } from '../carnivalRules';
import { onImpact } from '../hitfeel/hooks';
import { STAMP } from '../hitfeel/streakLook.data';
import { brokenLayers, buzzFor, chainFeelOn, stampAt } from '../hitfeel/streakRules';
import { vibrate } from '../jeopardy/damageAudio';
import { playJuice } from '../juice/juiceAudio';
import { fingerNow } from '../touchfix/touchState';
import { WordFace } from '../words/WordFace';
import { ONE_STREAK } from './onebomb.data';

const GOLD = '#FFC93C';
const CLOUD = '#F5F2E8';

export class StreakCount {
  private readonly _face: WordFace;
  private _n = 0;
  private _swell = 0;
  private _out = 0;
  /** The last hit, waiting for its stamp or flying (`ms` under 0: not stamped yet). */
  private _hit: { readonly x: number; readonly y: number; ms: number } | null = null;
  private readonly _off: () => void;

  constructor(
    scene: Phaser.Scene,
    private readonly _muzzle: () => { x: number; y: number },
  ) {
    this._face = new WordFace(scene);
    this._face.setDepth(ONE_STREAK.depth);
    this._face.setVisible(false);
    this._off = chainFeelOn()
      ? onImpact((e) => {
          if (e.chain >= ONE_STREAK.from) this._hit = { x: e.x, y: e.y, ms: -STAMP.delayMs };
        })
      : () => undefined;
  }

  /** Where the count is drawn now (null: it is not up). */
  get at(): { x: number; y: number } | null {
    return this._out > 0 ? { x: this._face.x, y: this._face.y } : null;
  }

  /** One frame of `dt` ms with `n` hits in a row (`on`: the wall is being played). */
  update(dt: number, n: number, on: boolean): void {
    const S = ONE_STREAK;
    if (chainFeelOn() && on && n < this._n) playJuice(brokenLayers(this._n, n));
    if (this._hit) this._hit.ms += dt;
    // Until the stamp lands the old count stays as it was.
    if (this._hit && this._hit.ms < 0 && on && n > this._n) return;
    const show = on && n >= S.from;
    if (!show) this._hit = null;
    if (show && n !== this._n) {
      if (n > this._n) this._grew(n);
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
    const home = { x: Math.min(m.x + at[0], view.right - 60), y: m.y + at[1] };
    const fly = this._hit && stampAt(this._hit.ms, this._hit, home);
    if (fly) {
      this._face.setPosition(fly.x, fly.y);
      this._face.setScale(S.scale * fly.scale);
      return;
    }
    // It has arrived: the swell is its landing.
    if (this._hit) this._swell = 1;
    this._hit = null;
    this._face.setPosition(home.x, home.y + (1 - this._out) * 40);
    this._face.setScale(S.scale * this._out * (1 + S.swell * this._swell));
  }

  /** One more hit in a row. */
  private _grew(n: number): void {
    this._swell = 1;
    if (chainFeelOn() && fingerNow()) vibrate([buzzFor(n)]);
  }

  destroy(): void {
    this._off();
    this._face.destroy();
  }
}
