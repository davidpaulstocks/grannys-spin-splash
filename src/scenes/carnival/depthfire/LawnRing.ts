/** The puddle ring lying on the lawn where the shot will land: it slides back, shrinks and turns gold on a lock. Two baked pictures, one shown at a time. */

import { fingerMark } from '../firstmin/fingerMark';
import { veil } from '../onebomb/veil';
import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { Landing } from './DepthFire';
import { LAWN_RING } from './depthfire.data';
import { lawnY, scaleAt, type Lawn } from './depthFireRules';

const KEYS = { open: 'df_ring', locked: 'df_ring_gold' } as const;

function bakeRing(scene: Phaser.Scene, key: string, colour: number): void {
  const { bakePx: w, flat, linePx, wash } = LAWN_RING;
  bakeGraphicsRect(scene, key, w + linePx, w * flat + linePx, (g) => {
    g.fillStyle(colour, wash).fillEllipse(0, 0, w * 2, w * flat * 2);
    g.lineStyle(linePx, COLOUR.ink, 0.35).strokeEllipse(0, 2, w * 2, w * flat * 2);
    g.lineStyle(linePx, COLOUR.cloud, 0.95).strokeEllipse(0, 0, w * 2, w * flat * 2);
    g.lineStyle(linePx * 0.6, colour, 1).strokeEllipse(0, 0, w * 2, w * flat * 2);
  });
}

export class LawnRing {
  private readonly _img: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    bakeRing(scene, KEYS.open, COLOUR.waterBlue);
    bakeRing(scene, KEYS.locked, COLOUR.sunnyGold);
    this._img = scene.add.image(0, 0, KEYS.open).setDepth(LAWN_RING.depth).setVisible(false);
  }

  show(at: Landing | null, lawn: Lawn): void {
    if (!at) return void this._img.setVisible(false);
    const mine = fingerMark();
    const half = Math.max(LAWN_RING.minPx, at.splash) * scaleAt(at.u) * mine.scale;
    const key = at.locked ? KEYS.locked : KEYS.open;
    if (this._img.texture.key !== key) this._img.setTexture(key);
    this._img
      .setVisible(true)
      .setPosition(at.x, lawnY(at.u, lawn))
      .setScale((half / LAWN_RING.bakePx) * BAKED_SCALE)
      .setAlpha(LAWN_RING.alpha * veil(at.x, lawnY(at.u, lawn)) * mine.alpha);
  }
}
