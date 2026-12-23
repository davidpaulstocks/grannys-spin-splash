/**
 * The reload, shown without a word: the next water bomb swells in the pouch from a drop to full, gives
 * a little pop when it is ready, and wobbles grey when a tap comes too soon. One baked image.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { shade } from '../../../utils/colour';
import { WATER_ART } from '../water/waterTextures';

const LOOK = {
  depth: 46,
  /** Above the muzzle, px. */
  liftPx: 6,
  /** The bomb's scale from just thrown to ready (of the baked bomb). */
  fromScale: 0.25,
  toScale: 0.8,
  /** The ready pop: how much bigger, for how long, ms. */
  pop: 0.35,
  popMs: 160,
  /** A refused tap: the wobble's size px, length ms and turns. */
  wobblePx: 7,
  wobbleMs: 260,
  wobbleTurns: 3,
} as const;

export class ReloadCue {
  private readonly _img: Phaser.GameObjects.Image;
  private _readyAt = -1;
  private _refusedAt = -1e9;
  private _was = 1;

  constructor(scene: Phaser.Scene) {
    this._img = scene.add.image(0, 0, WATER_ART.bomb).setDepth(LOOK.depth).setVisible(false);
  }

  /** A tap came while the pouch was refilling. */
  refuse(now: number): void {
    this._refusedAt = now;
  }

  /** Per frame: `share` of the refill done (1 is full). */
  show(m: { x: number; y: number }, tint: number, share: number, now: number): void {
    if (share >= 1 && this._was < 1) this._readyAt = now;
    this._was = share;
    const popK = this._readyAt < 0 ? 1 : (now - this._readyAt) / LOOK.popMs;
    const refusing = now - this._refusedAt < LOOK.wobbleMs;
    if (share >= 1 && popK >= 1) {
      this._img.setVisible(false);
      return;
    }
    const grow = share >= 1 ? 1 + LOOK.pop * Math.sin(Math.PI * popK) : share;
    const scale = LOOK.fromScale + (LOOK.toScale - LOOK.fromScale) * Math.min(1, grow);
    const extra = share >= 1 ? grow - 1 : 0;
    const k = (now - this._refusedAt) / LOOK.wobbleMs;
    const dx = refusing
      ? LOOK.wobblePx * (1 - k) * Math.sin(k * Math.PI * 2 * LOOK.wobbleTurns)
      : 0;
    this._img
      .setVisible(true)
      .setPosition(m.x + dx, m.y - LOOK.liftPx)
      .setScale(BAKED_SCALE * scale * (1 + extra))
      .setTint(refusing ? shade(tint, 0.6) : tint)
      .setAlpha(0.55 + 0.45 * Math.min(1, share));
  }

  destroy(): void {
    this._img.destroy();
  }
}
