/**
 * A padlock's burst counted up (no words): over the lock a gold "+N" rolls up from 0 to the burst's
 * gold, a coin note of the band's key on each step (climbing), then swells once and fades. The gold is
 * already in the bank (the shop's burst paid it, its coins fly to the purse): this only shows how much.
 */

import type Phaser from 'phaser';

import { COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { view } from '../../../utils/view';
import { stickerNote } from '../progress/stickers/stickerSound';
import { RollingNumber } from '../purse/RollingNumber';
import { COUNT_LOOK, LOCK_COUNT } from './payout.data';
import { lockShown } from './payoutRules';

const EDGE_PX = 90;
const POP_MAX = 1.25;
const EDGE_GAP_PX = 8;

export class LockCount {
  private readonly _num: RollingNumber;
  private readonly _box: Phaser.GameObjects.Container;
  private _t = 0;
  private _step = -1;
  private readonly _at: { x: number; y: number };

  constructor(
    scene: Phaser.Scene,
    private readonly _gold: number,
    at: { readonly x: number; readonly y: number },
  ) {
    this._at = { x: at.x, y: at.y };
    const x = Math.max(view.left + EDGE_PX, Math.min(view.right - EDGE_PX, at.x));
    const y = Math.max(view.top + EDGE_PX, at.y - LOCK_COUNT.liftPx);
    this._box = scene.add.container(x, y).setDepth(COUNT_LOOK.depth);
    this._num = new RollingNumber(scene, 'displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._box.add(this._num.box);
    this._set(0);
  }

  private _set(v: number): void {
    this._num.set(`+${formatCount(v, 7)}`);
    this._num.box.setX(-this._num.width / 2);
    // Keep the whole number (at its pop swell) inside the screen whatever its length.
    const half = (this._num.width / 2) * POP_MAX + EDGE_GAP_PX;
    this._box.setX(Math.max(view.left + half, Math.min(view.right - half, this._at.x)));
  }

  /** Per frame; true when it is over. */
  update(dtMs: number): boolean {
    this._t += dtMs;
    const s = lockShown(this._gold, this._t);
    this._set(s.value);
    this._num.update(dtMs);
    while (this._step < s.step) stickerNote(2 + ++this._step);
    const after = this._t - LOCK_COUNT.countMs;
    const pop = after > 0 && after < 200 ? 1 + 0.25 * Math.sin((after / 200) * Math.PI) : 1;
    const fadeAt = LOCK_COUNT.holdMs;
    const alpha = after < fadeAt ? 1 : Math.max(0, 1 - (after - fadeAt) / LOCK_COUNT.fadeMs);
    this._box
      .setScale(pop)
      .setAlpha(alpha)
      .setY(this._box.y - dtMs * 0.02);
    return after >= LOCK_COUNT.holdMs + LOCK_COUNT.fadeMs;
  }

  destroy(): void {
    this._num.destroy();
    this._box.destroy();
  }
}
