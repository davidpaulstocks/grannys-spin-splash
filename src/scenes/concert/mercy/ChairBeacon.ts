/** A ring that beats around the empty chair when it has been nearly affordable for a while and nobody has bought it (baked, one image). */

import type Phaser from 'phaser';

import { addBaked, bakeGraphics, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { BEACON_ALPHA, BEACON_DEPTH, BEACON_PULSE_MS, BEACON_SCALE } from './mercy.data';

const KEY = 'concert-chair-beacon';
const RING_PX = 100;
const STROKE_PX = 9;

export class ChairBeacon {
  private readonly _ring: Phaser.GameObjects.Image;
  private _tween: Phaser.Tweens.Tween | null = null;
  private _on = false;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphics(_scene, KEY, RING_PX + STROKE_PX, (g) => {
      g.lineStyle(STROKE_PX, COLOUR.sunnyGold, 1).strokeCircle(0, 0, RING_PX);
      g.lineStyle(STROKE_PX / 3, COLOUR.cloud, 1).strokeCircle(0, 0, RING_PX - STROKE_PX);
    });
    this._ring = addBaked(_scene, KEY).setDepth(BEACON_DEPTH).setVisible(false);
  }

  /** Shows the ring around a chair of `radius` at (x, y), or puts it away when `spot` is null. */
  show(spot: { readonly x: number; readonly y: number; readonly radius: number } | null): void {
    if (!spot) {
      this._hide();
      return;
    }
    const base = (BAKED_SCALE * (spot.radius + STROKE_PX)) / RING_PX;
    this._ring.setPosition(spot.x, spot.y);
    if (this._on) return;
    this._on = true;
    this._ring.setVisible(true).setScale(base).setAlpha(BEACON_ALPHA);
    this._tween = this._scene.tweens.add({
      targets: this._ring,
      scale: base * BEACON_SCALE,
      alpha: 0.25,
      duration: BEACON_PULSE_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private _hide(): void {
    if (!this._on) return;
    this._on = false;
    this._tween?.stop();
    this._tween = null;
    this._ring.setVisible(false);
  }

  destroy(): void {
    this._hide();
    this._ring.destroy();
  }
}
