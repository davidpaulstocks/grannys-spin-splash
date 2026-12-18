/**
 * A faint line of sparkles from an affordable ghost seat to its corner button (finger mode), so the
 * two read as one thing: a dot at a time lights along the line, over and over. Hidden when the seat
 * cannot be bought. One looping tween drives every dot.
 */

import type Phaser from 'phaser';

import { BAR_DEPTH } from '../buyBar.data';
import { sparkle } from './teachArt';
import { LINE_ALPHA, LINE_DOT_RADIUS, LINE_DOTS, LINE_LOOP_MS } from './teach.data';

interface Point {
  x: number;
  y: number;
}

export class SparkleLine {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _phase = { t: 0 };
  private _tween: Phaser.Tweens.Tween | null = null;
  private _key = '';

  constructor(private readonly _scene: Phaser.Scene) {
    for (let i = 0; i < LINE_DOTS; i++) {
      this._dots.push(
        sparkle(_scene, LINE_DOT_RADIUS)
          .setDepth(BAR_DEPTH - 1)
          .setVisible(false),
      );
    }
  }

  /** Shows the line between the points (null hides it). */
  set(from: Point | null, to: Point | null): void {
    if (!from || !to) {
      this._hide();
      return;
    }
    const key = `${Math.round(from.x)}|${Math.round(from.y)}|${Math.round(to.x)}|${Math.round(to.y)}`;
    if (key === this._key) return;
    this._key = key;
    this._dots.forEach((d, i) => {
      const t = (i + 1) / (LINE_DOTS + 1);
      d.setPosition(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t).setVisible(true);
    });
    if (this._tween) return;
    this._phase.t = 0;
    this._tween = this._scene.tweens.add({
      targets: this._phase,
      t: 1,
      duration: LINE_LOOP_MS,
      repeat: -1,
      onUpdate: () => this._light(),
    });
  }

  /** Frees the dots. */
  destroy(): void {
    this._hide();
    for (const d of this._dots) d.destroy();
    this._dots.length = 0;
  }

  private _light(): void {
    this._dots.forEach((d, i) => {
      const lead = (i + 1) / (LINE_DOTS + 1);
      const behind = (this._phase.t - lead + 1) % 1;
      d.setAlpha(Math.max(0.3, (1 - behind) * LINE_ALPHA)).setScale(0.6 + (1 - behind) * 0.6);
    });
  }

  private _hide(): void {
    this._tween?.stop();
    this._tween = null;
    this._key = '';
    for (const d of this._dots) d.setVisible(false);
  }
}
