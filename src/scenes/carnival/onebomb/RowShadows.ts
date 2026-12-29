/**
 * Every creature's shadow on the lawn, on the creature's own row: the same row the landing ring lies on
 * and the bomb's shadow runs to, so near and far can be read and a hit is seen to be at the creature.
 * One baked picture, pooled. (The 3D stage laid them all on its nearest row.)
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import type { TargetField } from '../TargetField';
import { rowAt } from './oneAir';
import { ROW_SHADOW as S } from './onebomb.weight.data';
import { veil } from './veil';
import { shadowFor } from '../grounded/shadowRow';

const KEY = 'onebomb-row';
const PX = 40;

export class RowShadows {
  private readonly _imgs: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene) {
    bakeGraphics(scene, KEY, PX, (g) => {
      for (let i = 0; i < 4; i++) g.fillStyle(0x1f2138, 0.34).fillCircle(0, 0, PX * (1 - i * 0.14));
    });
    this._imgs = Array.from({ length: S.max }, () =>
      scene.add.image(0, 0, KEY).setDepth(S.depth).setVisible(false),
    );
  }

  update(field: TargetField | undefined): void {
    let n = 0;
    for (const t of field?.list ?? []) {
      const img = this._imgs[n];
      if (!img) break;
      if (!t.alive || t.isBoss || t.state !== 'live' || !t.image.visible) continue;
      const own = shadowFor(t);
      const row = own ?? rowAt(t.y);
      if (!row) break;
      n++;
      const k = ((t.size * S.half * row.scale) / PX) * BAKED_SCALE;
      img
        .setVisible(true)
        .setPosition(t.x, row.y)
        .setScale(k * (own?.wide ?? 1), k * S.flat * (own?.wide ?? 1))
        .setAlpha((S.alpha / 0.34) * t.image.alpha * veil(t.x, row.y) * 0.8 * (own?.alpha ?? 1));
    }
    for (; n < this._imgs.length; n++) this._imgs[n]?.setVisible(false);
  }

  destroy(): void {
    for (const i of this._imgs) i.destroy();
  }
}
