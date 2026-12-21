/** Water that reads as paint: a brief wet shine at the leading edge of a landing, and now and then a sparkle (at most three a second). */

import type Phaser from 'phaser';

import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { RESTORE_DEPTH } from '../restore.data';
import { SparkleLimiter } from './calmBudget';
import {
  CALM_KEYS,
  SHINE_ALPHA,
  SHINE_BRUSH_SCALE,
  SHINE_FROM_SCALE,
  SHINE_GAP_MS,
  SHINE_HALF_PX,
  SHINE_MS,
  SHINE_POOL,
  SPARKLE_ALPHA,
  SPARKLE_MS,
  SPARKLE_POOL,
  SPARKLE_RISE_PX,
} from './calm.data';

export class WetShine {
  private readonly _shines: Phaser.GameObjects.Image[] = [];
  private readonly _sparkles: Phaser.GameObjects.Image[] = [];
  private readonly _limiter = new SparkleLimiter();
  private _lastAt = -Infinity;
  /** Sparkles shown, for the debug counter. */
  sparkleCount = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    for (let i = 0; i < SHINE_POOL; i++) this._shines.push(this._make(CALM_KEYS.shine));
    for (let i = 0; i < SPARKLE_POOL; i++) this._sparkles.push(this._make(CALM_KEYS.sparkle));
  }

  /** Water landed at (`x`, `y`) with a brush of `radius` px. Throttled; a shine, and a sparkle if the rate allows. */
  landed(x: number, y: number, radius: number, now: number): void {
    if (now - this._lastAt < SHINE_GAP_MS) return;
    const shine = this._free(this._shines);
    if (!shine) return;
    this._lastAt = now;
    const size = ((radius * SHINE_BRUSH_SCALE) / SHINE_HALF_PX) * BAKED_SCALE;
    shine
      .setPosition(x, y)
      .setAlpha(SHINE_ALPHA)
      .setScale(size * SHINE_FROM_SCALE)
      .setVisible(true);
    shine.setActive(true);
    this._scene.tweens.add({
      targets: shine,
      scale: size,
      alpha: 0,
      duration: SHINE_MS,
      ease: 'Quad.easeOut',
      onComplete: () => shine.setActive(false).setVisible(false),
    });
    if (this._limiter.allow(now)) this._sparkle(x, y, radius);
  }

  /** Takes the pool down. */
  destroy(): void {
    for (const image of [...this._shines, ...this._sparkles]) image.destroy();
    this._shines.length = 0;
    this._sparkles.length = 0;
  }

  private _sparkle(x: number, y: number, radius: number): void {
    const spark = this._free(this._sparkles);
    if (!spark) return;
    const angle = Math.random() * Math.PI * 2;
    const sx = x + Math.cos(angle) * radius;
    const sy = y + Math.sin(angle) * radius;
    this.sparkleCount += 1;
    spark
      .setPosition(sx, sy)
      .setAlpha(SPARKLE_ALPHA)
      .setScale(0.4 * BAKED_SCALE)
      .setVisible(true)
      .setActive(true);
    this._scene.tweens.add({
      targets: spark,
      y: sy - SPARKLE_RISE_PX,
      scale: BAKED_SCALE,
      alpha: 0,
      duration: SPARKLE_MS,
      ease: 'Quad.easeOut',
      onComplete: () => spark.setActive(false).setVisible(false),
    });
  }

  private _free(pool: Phaser.GameObjects.Image[]): Phaser.GameObjects.Image | null {
    return pool.find((image) => !image.active) ?? null;
  }

  private _make(key: string): Phaser.GameObjects.Image {
    const image = addBaked(this._scene, key).setDepth(RESTORE_DEPTH.splash);
    return image.setActive(false).setVisible(false);
  }
}
