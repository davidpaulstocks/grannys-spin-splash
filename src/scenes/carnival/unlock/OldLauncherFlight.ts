/**
 * The old launcher, kept (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 5.2): as the new one reaches her
 * hands, the old one's picture lifts out of them and flies in an arc to the Line-Up's pip, turning
 * once and shrinking to a third, so a child who loved it sees where it went. Its picture is the
 * collectible's (`launchers/art/launcherLook.ts`: its new card once its art is in, else the side
 * picture), never the rig's own, which has Granny's hands painted in it.
 */

import type Phaser from 'phaser';

import { CATCH, OPEN } from './unlock.data';

interface Pt {
  readonly x: number;
  readonly y: number;
}

export class OldLauncherFlight {
  private readonly _img: Phaser.GameObjects.Image;
  private _t = -1;
  private _from: Pt = { x: 0, y: 0 };
  private _to: Pt = { x: 0, y: 0 };
  private _w = CATCH.oldPx;
  private _done: (() => void) | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._img = _scene.add.image(0, 0, '__DEFAULT').setDepth(OPEN.depth).setVisible(false);
  }

  /** In flight. */
  get flying(): boolean {
    return this._t >= 0;
  }

  /**
   * Flies picture `key` from `from` to `to`; `arrived` runs as it lands (also when the picture is not
   * in, after the same time, so the pip still answers).
   */
  fly(key: string, from: Pt, to: Pt, arrived: () => void): void {
    this._from = from;
    this._to = to;
    this._t = 0;
    this._done = arrived;
    const has = this._scene.textures.exists(key);
    if (has) this._img.setTexture(key);
    this._w = CATCH.oldPx;
    this._img.setVisible(has).setAlpha(1);
    this._paint(0);
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    if (this._t < 0) return;
    this._t += dtMs;
    const k = Math.min(1, this._t / CATCH.oldFlyMs);
    this._paint(k);
    if (k < 1) return;
    this._t = -1;
    this._img.setVisible(false);
    const done = this._done;
    this._done = null;
    done?.();
  }

  private _paint(k: number): void {
    const e = k * k * (3 - 2 * k);
    const x = this._from.x + (this._to.x - this._from.x) * e;
    const y =
      this._from.y + (this._to.y - this._from.y) * e - Math.sin(Math.PI * e) * CATCH.oldArcPx;
    const w = this._w * (1 + (CATCH.oldEndShare - 1) * e);
    const img = this._img;
    const scale = img.width > 0 ? w / Math.max(img.width, img.height) : 1;
    img
      .setPosition(x, y)
      .setScale(scale)
      .setRotation(e * Math.PI * 2);
  }

  destroy(): void {
    this._img.destroy();
  }
}
