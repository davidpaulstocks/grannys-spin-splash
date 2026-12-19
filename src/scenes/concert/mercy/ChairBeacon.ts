/** A ring that beats around the empty chair when it has been nearly affordable for a while and nobody has bought it (baked, one image). */

import Phaser from 'phaser';

import { addBaked, bakeGraphics, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { BEACON_ALPHA, BEACON_DEPTH, BEACON_PULSE_MS, BEACON_SCALE } from './mercy.data';

const KEY = 'concert-chair-beacon';
const RING_PX = 100;
const STROKE_PX = 14;
/** The ring is never smaller than this around a chair, px (a small chair is still an obvious target). */
const MIN_RADIUS_PX = 78;
const ARROW_KEY = 'concert-chair-beacon-arrow';
const ARROW_W = 46;
const ARROW_H = 54;
const ARROW_GAP_PX = 14;
const ARROW_BOB_PX = 14;

export class ChairBeacon {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private _tween: Phaser.Tweens.Tween | null = null;
  private _arrowTween: Phaser.Tweens.Tween | null = null;
  private _on = false;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphics(_scene, KEY, RING_PX + STROKE_PX, (g) => {
      g.lineStyle(STROKE_PX, COLOUR.sunnyGold, 1).strokeCircle(0, 0, RING_PX);
      g.lineStyle(STROKE_PX / 3, COLOUR.cloud, 1).strokeCircle(0, 0, RING_PX - STROKE_PX);
    });
    this._ring = addBaked(_scene, KEY).setDepth(BEACON_DEPTH).setVisible(false);
    bakeGraphics(_scene, ARROW_KEY, Math.max(ARROW_W, ARROW_H), (g) => {
      const pts = [
        new Phaser.Geom.Point(-ARROW_W / 2, -ARROW_H / 2),
        new Phaser.Geom.Point(ARROW_W / 2, -ARROW_H / 2),
        new Phaser.Geom.Point(0, ARROW_H / 2),
      ];
      g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(pts, true);
      g.lineStyle(5, COLOUR.ink, 1).strokePoints(pts, true);
    });
    this._arrow = addBaked(_scene, ARROW_KEY)
      .setDepth(BEACON_DEPTH + 1)
      .setVisible(false);
  }

  /** Shows the ring around a chair of `radius` at (x, y), or puts it away when `spot` is null. */
  show(spot: { readonly x: number; readonly y: number; readonly radius: number } | null): void {
    if (!spot) {
      this._hide();
      return;
    }
    const radius = Math.max(spot.radius, MIN_RADIUS_PX);
    const base = (BAKED_SCALE * (radius + STROKE_PX)) / RING_PX;
    this._ring.setPosition(spot.x, spot.y);
    const arrowY = spot.y - radius * BEACON_SCALE - ARROW_GAP_PX - ARROW_H / 2;
    if (this._on) {
      this._arrow.setX(spot.x);
      if (!this._arrowTween) this._arrow.setY(arrowY);
      return;
    }
    this._arrow.setVisible(true).setScale(BAKED_SCALE).setPosition(spot.x, arrowY);
    this._arrowTween = this._scene.tweens.add({
      targets: this._arrow,
      y: arrowY + ARROW_BOB_PX,
      duration: BEACON_PULSE_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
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
    this._arrowTween?.stop();
    this._arrowTween = null;
    this._ring.setVisible(false);
    this._arrow.setVisible(false);
  }

  destroy(): void {
    this._hide();
    this._ring.destroy();
    this._arrow.destroy();
  }
}
