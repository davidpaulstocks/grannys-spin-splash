/**
 * The cast's small visuals for wave 3 (baked, pooled, tweened): colour sparks that fly from fresh
 * colour toward the musician it feeds, and the ripple ring of a musician's call. Never more than
 * `FEED_SPARKS.max` sparks alive, and one new spark at most every `FEED_SPARKS.gapMs`.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { RESTORE_DEPTH } from '../restore.data';
import type { Point } from '../restore.types';
import { CALL_PULSE, CALL_RIPPLE_KEY, FEED_SPARKS, FEED_SPARK_KEY } from './cast.data';
import { arcPoint, sparkDue } from './castRules';

const RIPPLE_R = 48;

export class FeedSparks {
  private readonly _live = new Set<Phaser.GameObjects.Image>();
  private _lastAt = -1e9;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphics(_scene, FEED_SPARK_KEY, FEED_SPARKS.radiusPx + 3, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, FEED_SPARKS.radiusPx + 2);
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, FEED_SPARKS.radiusPx);
      g.fillStyle(COLOUR.cloud, 0.9).fillCircle(-2, -2, FEED_SPARKS.radiusPx * 0.4);
    });
    bakeGraphics(_scene, CALL_RIPPLE_KEY, RIPPLE_R + 6, (g) => {
      g.lineStyle(10, COLOUR.ink, 0.9).strokeCircle(0, 0, RIPPLE_R);
      g.lineStyle(6, COLOUR.sunnyGold, 1).strokeCircle(0, 0, RIPPLE_R);
    });
  }

  /** Sparks alive now. */
  get alive(): number {
    return this._live.size;
  }

  /** Flies one spark from `from` to `to` (skipped when too soon after the last or too many are up). */
  spark(from: Point, to: Point, now: number): boolean {
    const cap = LOW_POWER ? FEED_SPARKS.maxLow : FEED_SPARKS.max;
    if (!sparkDue(now, this._lastAt, FEED_SPARKS.gapMs, this._live.size, cap)) return false;
    this._lastAt = now;
    const dot = addBaked(this._scene, FEED_SPARK_KEY).setDepth(RESTORE_DEPTH.splash + 0.5);
    dot.setPosition(from.x, from.y);
    this._live.add(dot);
    const run = { t: 0 };
    this._scene.tweens.add({
      targets: run,
      t: 1,
      duration: FEED_SPARKS.flightMs,
      ease: 'Sine.easeIn',
      onUpdate: () => {
        const p = arcPoint(from, to, run.t, FEED_SPARKS.arcShare);
        dot.setPosition(p.x, p.y).setAlpha(1 - 0.6 * run.t);
      },
      onComplete: () => {
        this._live.delete(dot);
        dot.destroy();
      },
    });
    return true;
  }

  /** A ripple ring of about `radius` px round (x, y). */
  ripple(x: number, y: number, radius: number): void {
    const ring = addBaked(this._scene, CALL_RIPPLE_KEY).setDepth(RESTORE_DEPTH.cast + 0.7);
    const start = radius / RIPPLE_R;
    ring.setPosition(x, y).setScale(ring.scaleX * start);
    this._scene.tweens.add({
      targets: ring,
      scaleX: ring.scaleX * CALL_PULSE.rippleGrow,
      scaleY: ring.scaleY * CALL_PULSE.rippleGrow,
      alpha: 0,
      duration: CALL_PULSE.rippleMs,
      ease: 'Sine.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  destroy(): void {
    for (const dot of this._live) {
      this._scene.tweens.killTweensOf(dot);
      dot.destroy();
    }
    this._live.clear();
  }
}
