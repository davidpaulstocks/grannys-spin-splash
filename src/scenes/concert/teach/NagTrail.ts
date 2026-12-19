/** The short dotted line from the player's aim toward the objective while the nag hand taps it (baked dots, pooled). */

import Phaser from 'phaser';

import { addBaked, bakeGraphics, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { TEACH_DEPTH } from './teach.data';
import { TRAIL, trailDots } from './targetNag';

const KEY = 'nag-trail-dot';
const ALPHA = 0.9;

export class NagTrail {
  private readonly _dots: Phaser.GameObjects.Image[] = [];

  constructor(_scene: Phaser.Scene) {
    bakeGraphics(_scene, KEY, TRAIL.dotRadius + 3, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, TRAIL.dotRadius);
      g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 0, TRAIL.dotRadius);
    });
    for (let i = 0; i < TRAIL.maxDots; i++) {
      this._dots.push(
        addBaked(_scene, KEY)
          .setDepth(TEACH_DEPTH - 2)
          .setVisible(false)
          .setScale(BAKED_SCALE),
      );
    }
  }

  /** Lays the dots from `from` toward `to`, or hides them when either is null. */
  show(from: { x: number; y: number } | null, to: { x: number; y: number } | null): void {
    const pts = from && to ? trailDots(from, to) : [];
    this._dots.forEach((d, i) => {
      const p = pts[i];
      d.setVisible(p !== undefined).setAlpha(ALPHA);
      if (p) d.setPosition(p.x, p.y);
    });
  }

  destroy(): void {
    for (const d of this._dots) d.destroy();
    this._dots.length = 0;
  }
}
