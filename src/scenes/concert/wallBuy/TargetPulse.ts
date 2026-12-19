/**
 * The target's ready look: while the seat can be bought, two rings swell outward from its rim and
 * fade, and a sparkle turns on the gold bullseye. Baked pictures riding in the ghost's container
 * (the rings behind the target, the sparkle in front).
 */

import type Phaser from 'phaser';

import { addBaked } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { TARGET_EDGES, TARGET_PULSE as P } from './bullseye.data';
import { bakeRing, bakeSpark } from './TargetArt';

export class TargetPulse {
  private _rings: Phaser.GameObjects.Image[] = [];
  private _spark: Phaser.GameObjects.Image | null = null;
  private _tweens: Phaser.Tweens.Tween[] = [];
  private _ready = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _host: Phaser.GameObjects.Container,
  ) {}

  /** The sparkle, for the host to keep above the target. */
  get spark(): Phaser.GameObjects.Image | null {
    return this._spark;
  }

  /** Rebuilds the pictures for a target of `radius` (the host's earlier ones are dropped). */
  build(radius: number): void {
    this._clear();
    const ring = bakeRing(this._scene, radius, P.ringPx, COLOUR.sunnyGold);
    this._rings = [0, 1].map(() => {
      const image = addBaked(this._scene, ring).setVisible(false);
      this._host.add(image);
      this._host.sendToBack(image);
      return image;
    });
    const eye = radius * (TARGET_EDGES[TARGET_EDGES.length - 1] ?? 0.18);
    this._spark = addBaked(
      this._scene,
      bakeSpark(this._scene, eye * 1.2 + radius * P.sparkShare * 0.3),
    ).setVisible(false);
    this._host.add(this._spark);
    this._apply();
  }

  /** Whether the seat can be bought now. */
  setReady(ready: boolean): void {
    if (ready === this._ready) return;
    this._ready = ready;
    this._apply();
  }

  private _apply(): void {
    for (const t of this._tweens) t.stop();
    this._tweens = [];
    const on = this._ready;
    this._rings.forEach((image, i) => {
      image.setVisible(on).setScale(1).setAlpha(0);
      if (!on) return;
      this._tweens.push(
        this._scene.tweens.add({
          targets: image,
          scale: { from: 1, to: P.ringGrow },
          alpha: { from: P.ringAlpha, to: 0 },
          duration: P.ringMs,
          delay: i * P.ringStagger,
          repeat: -1,
          ease: 'Quad.easeOut',
        }),
      );
    });
    const spark = this._spark;
    if (!spark) return;
    spark.setVisible(on).setScale(1).setAngle(0);
    if (!on) return;
    this._tweens.push(
      this._scene.tweens.add({
        targets: spark,
        scale: { from: 0.75, to: P.sparkScale },
        angle: 45,
        duration: P.sparkMs,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      }),
    );
  }

  private _clear(): void {
    for (const t of this._tweens) t.stop();
    this._tweens = [];
    for (const i of this._rings) i.destroy();
    this._rings = [];
    this._spark?.destroy();
    this._spark = null;
  }
}
