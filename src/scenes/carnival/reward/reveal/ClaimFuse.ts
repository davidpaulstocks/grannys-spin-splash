/** The gold fuse round the card: a ring of beads that burns away clockwise from the top, a spark at its end. When it is gone the world claims itself; a press is sooner. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { bakeBead, bakeSpark } from './revealArt';
import { ringPoints } from './revealLayout';

const BEAD = { pitch: 44, thick: 13 } as const;

export class ClaimFuse {
  readonly root: Phaser.GameObjects.Container;
  private readonly _beads: Phaser.GameObjects.Image[] = [];
  private readonly _at: ReturnType<typeof ringPoints>;
  private readonly _spark: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, w: number, h: number) {
    this.root = scene.add.container(0, 0).setVisible(false);
    const count = Math.round((2 * (w + h)) / BEAD.pitch);
    this._at = ringPoints(w, h, 38, count);
    const key = bakeBead(scene, BEAD.pitch * 0.74, BEAD.thick);
    for (const p of this._at)
      this._beads.push(scene.add.image(p.x, p.y, key).setRotation(p.a).setScale(BAKED_SCALE));
    this._spark = scene.add.image(0, 0, bakeSpark(scene));
    this.root.add([...this._beads, this._spark]);
  }

  /** `left` of it is still to burn (1 to 0); `ms` turns the spark (not with reduced motion). */
  update(left: number, ms: number, reduced: boolean): void {
    const n = this._beads.length;
    const burnt = (1 - left) * n;
    this._beads.forEach((b, i) => b.setVisible(i >= burnt));
    const p = this._at[Math.min(n - 1, Math.floor(burnt))];
    this._spark.setVisible(left > 0);
    if (p) this._spark.setPosition(p.x, p.y);
    const beat = reduced ? 1 : 1 + 0.22 * Math.sin(ms / 28);
    this._spark.setScale(BAKED_SCALE * 1.15 * beat).setRotation(reduced ? 0 : ms / 90);
  }
}
