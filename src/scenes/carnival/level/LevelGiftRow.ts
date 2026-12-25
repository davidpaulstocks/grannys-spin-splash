/**
 * Where a level-up's power lands. It used to be a row of small power icons with counts under the level
 * meter; the owner (2026-12-25) found those "fast-forward and water icons" unclear and "a lot going on",
 * so the row is gone: a level-up's big icon now flies into the level badge itself (the numeral), which
 * swells as it lands. The power is still held and still works; the level-up's own pop says what it was.
 * No pictures of its own; `pop` swells the pictures it is given (the badge and its numeral).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { LevelGift } from './level.data';
import type { LevelBarLayout } from './levelLayout';

/** The badge swells this much as a power lands in it, and settles over twice `POP_MS`. */
const POP_SCALE = 1.35;
const POP_MS = 140;

export class LevelGiftRow {
  private _lay: LevelBarLayout;

  constructor(
    private readonly _scene: Phaser.Scene,
    lay: LevelBarLayout,
    /** The badge's pictures (baked, at `BAKED_SCALE`) and its numeral (a text at `numBase`). */
    private readonly _badge: () => {
      baked: Phaser.GameObjects.Image;
      num: Phaser.GameObjects.Text;
      numBase: number;
    },
  ) {
    this._lay = lay;
  }

  /** Re-lays the landing spot under a moved meter. */
  relay(lay: LevelBarLayout): void {
    this._lay = lay;
  }

  /** Where a power lands: the level badge. */
  pointFor(_gift: LevelGift, _level: number): { x: number; y: number } {
    return { x: this._lay.badgeX, y: this._lay.y };
  }

  /** The badge swells and settles (a power has just landed in it). */
  pop(_gift: LevelGift): void {
    const { baked, num, numBase } = this._badge();
    for (const [o, base] of [
      [baked, BAKED_SCALE],
      [num, numBase],
    ] as const) {
      this._scene.tweens.killTweensOf(o);
      this._scene.tweens.add({
        targets: o,
        scale: base * POP_SCALE,
        duration: POP_MS,
        yoyo: true,
        ease: 'Back.easeOut',
        onComplete: () => o.setScale(base),
      });
    }
  }
}
