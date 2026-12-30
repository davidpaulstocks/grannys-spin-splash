/** The dash chest's moving parts: its path across the lawn and the shrinking ring of its countdown. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { lawnY } from '../depthfire/depthFireRules';
import { floorLawn } from '../nearfloor/nearFloorRules';
import { playBottom } from '../playArea';
import { CHEST_DASH as D, RING_PX } from './chestDash.data';
import { chestAlpha, dashX, dashY, expired, ringAlpha, ringRadius } from './chestDashRules';
import { putInWorld, takeFromWorld } from './inWorld';

function ringKey(scene: Phaser.Scene): string {
  const key = 'chest_timer_ring';
  bakeGraphics(scene, key, RING_PX + 4, (g) => {
    g.lineStyle(D.ringStroke, 0xffffff, 1).strokeCircle(0, 0, RING_PX - D.ringStroke / 2);
  });
  return key;
}

export class ChestDash {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _dir: 1 | -1;

  constructor(scene: Phaser.Scene, depth: number) {
    this._dir = Math.random() < 0.5 ? 1 : -1;
    this._ring = scene.add.image(0, 0, ringKey(scene)).setDepth(depth).setTint(COLOUR.sunnyGold);
    putInWorld(this._ring);
  }

  /** The lane's line: above the near floor, a share of the view's height. */
  private _base(h: number): number {
    const lawn = floorLawn();
    if (lawn) return lawnY(D.lawnRow, lawn) - h / 2;
    return view.top + view.height * (view.portrait ? D.y.tall : D.y.wide);
  }

  /** Where the chest's middle is `ms` into its life, for a chest `h` px tall. */
  at(ms: number, h: number): { x: number; y: number } {
    return {
      x: dashX(ms, view.left, view.right, h, this._dir),
      y: Math.min(dashY(ms, this._base(h)), playBottom()),
    };
  }

  /** Puts the ring round the chest and sets how much of the time is left on it. */
  show(on: boolean, ms: number, x: number, y: number, h: number): void {
    this._ring
      .setVisible(on)
      .setPosition(x, y)
      .setScale((BAKED_SCALE * h * ringRadius(ms)) / RING_PX)
      .setAlpha(ringAlpha(ms));
  }

  expired = expired;
  alphaOf = chestAlpha;

  hide(): void {
    this._ring.setVisible(false);
  }

  destroy(): void {
    takeFromWorld(this._ring);
    this._ring.destroy();
  }
}
