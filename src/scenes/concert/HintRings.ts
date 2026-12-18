/** Mint Green rings that swell and fade around the instruments still missing from a full band (baked, pooled). */

import type Phaser from 'phaser';

import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { addBaked, bakeGraphics, BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { HINT_RING, HINT_RING_DEPTH } from './padlock.data';

const KEY = 'concert-hint-ring';

export class HintRings {
  private readonly _pool: Phaser.GameObjects.Image[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphics(_scene, KEY, HINT_RING.radius + HINT_RING.stroke, (g) => {
      g.lineStyle(HINT_RING.stroke, COLOUR.mintGreen, 1);
      g.strokeCircle(0, 0, HINT_RING.radius);
    });
  }

  /** Rings every instrument of `band` that is not at full speed, once. */
  pulse(band: readonly Spinner[]): void {
    let used = 0;
    for (const spinner of band) {
      if (spinner.playingState === SpinnerState.FULL) continue;
      const ring = this._ring(used++);
      const from =
        (BAKED_SCALE * (spinner.def.r * spinner.scaleX + HINT_RING.pad)) / HINT_RING.radius;
      this._scene.tweens.killTweensOf(ring);
      ring
        .setPosition(spinner.x, spinner.y)
        .setScale(from)
        .setAlpha(HINT_RING.alpha)
        .setVisible(true);
      this._scene.tweens.add({
        targets: ring,
        scale: from * HINT_RING.growth,
        alpha: 0,
        duration: HINT_RING.ms,
        ease: EASE.standardOut,
        onComplete: () => ring.setVisible(false),
      });
    }
  }

  destroy(): void {
    for (const ring of this._pool) {
      this._scene.tweens.killTweensOf(ring);
      ring.destroy();
    }
    this._pool.length = 0;
  }

  private _ring(index: number): Phaser.GameObjects.Image {
    const found = this._pool[index];
    if (found) return found;
    const made = addBaked(this._scene, KEY).setDepth(HINT_RING_DEPTH).setVisible(false);
    this._pool.push(made);
    return made;
  }
}
