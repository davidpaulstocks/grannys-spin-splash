/** The one soft glow on the suggested next thing (lane 6): a baked ring that breathes, fades in on a new target. */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { NEXT_PULSE, RESTORE_DEPTH } from '../restore.data';
import { GLOW } from './guide.data';
import { approach } from './guideRules';

const KEY = 'restore_guide_glow';
const TURN = Math.PI * 2;

export class NextGlow {
  private readonly _ring: Phaser.GameObjects.Image;
  private _fade = 0;
  private _on = false;
  private _id: string | null = null;

  constructor(scene: Phaser.Scene) {
    const r = GLOW.bakeR;
    bakeGraphics(scene, KEY, r + GLOW.linePx + GLOW.edgePx, (g) => {
      g.lineStyle(GLOW.linePx + GLOW.edgePx * 2, COLOUR.ink, 1).strokeCircle(0, 0, r);
      g.lineStyle(GLOW.linePx, COLOUR.mintGreen, 1).strokeCircle(0, 0, r);
    });
    this._ring = addBaked(scene, KEY).setDepth(RESTORE_DEPTH.guide).setVisible(false);
  }

  /** True while the ring is on show. */
  get visible(): boolean {
    return this._on;
  }

  /**
   * Rings an ellipse of half-sizes (`halfW`, `halfH`) at (x, y). A different `id` than last time
   * is a new target and fades in again.
   */
  show(
    id: string,
    x: number,
    y: number,
    halfW: number,
    halfH: number,
    time: number,
    delta: number,
  ): void {
    if (id !== this._id) {
      this._id = id;
      this._fade = 0;
    }
    this._on = true;
    this._fade = approach(this._fade, 1, delta, GLOW.fadeMs);
    const breath = 1 + NEXT_PULSE.scale * Math.sin((time / NEXT_PULSE.periodMs) * TURN);
    const full = (GLOW.bakeR + GLOW.linePx + GLOW.edgePx) * 2;
    this._ring
      .setVisible(true)
      .setPosition(x, y)
      .setScale(
        ((halfW + GLOW.padPx) * 2 * breath) / full,
        ((halfH + GLOW.padPx) * 2 * breath) / full,
      )
      .setAlpha(GLOW.alpha * this._fade);
  }

  /** Takes the ring away. */
  hide(): void {
    this._on = false;
    this._id = null;
    this._ring.setVisible(false);
  }

  destroy(): void {
    this._ring.destroy();
  }
}
