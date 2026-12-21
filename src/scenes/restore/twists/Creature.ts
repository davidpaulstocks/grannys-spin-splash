/**
 * One creature of a place (lane 12): a faded silhouette of a painted visitor at the right edge.
 * Water within its reach colours it in over `CREATURE_SOAK_S` seconds; when it is coloured it hops to
 * the front edge and bobs there for good. It asks for nothing and is never needed (law 9).
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { widthAtHeight } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { CREATURE_SOAK_S, RESTORE_DEPTH } from '../restore.data';
import type { Point } from '../restore.types';
import { creatureSpots } from './twistPlan';
import { CREATURE } from './twists.data';

export class Creature {
  readonly width: number;
  private readonly _spots: { readonly back: Point; readonly front: Point };
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _colour: Phaser.GameObjects.Image;
  private readonly _sketch: Phaser.GameObjects.Image;
  private _soak = 0;
  private _done = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    id: VisitorId,
    index: number,
    edge: { readonly right: number; readonly footY: number },
    private readonly _onColoured: (at: Point) => void,
  ) {
    const key = SPRITE_KEYS.visitor(id);
    this.width = widthAtHeight(_scene, key, CREATURE.heightPx);
    this._spots = creatureSpots(index, edge, this.width);
    const _spots = this._spots;
    this._colour = _scene.add.image(0, 0, key).setDisplaySize(this.width, CREATURE.heightPx);
    this._sketch = _scene.add
      .image(0, 0, key)
      .setDisplaySize(this.width, CREATURE.heightPx)
      .setTint(CREATURE.sketchTint);
    this._box = _scene.add
      .container(_spots.back.x, _spots.back.y, [this._sketch, this._colour])
      .setDepth(RESTORE_DEPTH.creatures)
      .setScale(CREATURE.backScale)
      .setAlpha(0);
    this._colour.setAlpha(0);
    this._sketch.setAlpha(CREATURE.sketchAlpha);
    _scene.tweens.add({ targets: this._box, alpha: 1, duration: CREATURE.arriveMs });
  }

  /** True once it is coloured in. */
  get coloured(): boolean {
    return this._done;
  }

  /** True while it can still be coloured in and the point is on it. */
  takes(p: Point): boolean {
    if (this._done) return false;
    return (
      Math.hypot(p.x - this._box.x, p.y - this._box.y) <= CREATURE.heightPx * CREATURE.hitScale
    );
  }

  /** Water `seconds` (after power) on it; colours it in as it rises. */
  soak(seconds: number): void {
    if (this._done) return;
    this._soak = Math.min(1, this._soak + seconds / CREATURE_SOAK_S);
    this._colour.setAlpha(this._soak);
    this._sketch.setAlpha(CREATURE.sketchAlpha * (1 - this._soak));
    if (this._soak >= 1) this._finish();
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._box);
    this._box.destroy();
  }

  private _finish(): void {
    this._done = true;
    this._onColoured({ x: this._box.x, y: this._box.y });
    const from = { x: this._box.x, y: this._box.y, s: this._box.scaleX };
    const to = this._spots.front;
    this._scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: CREATURE.hopMs,
      ease: EASE.standardOut,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        this._box.setPosition(
          from.x + (to.x - from.x) * t,
          from.y + (to.y - from.y) * t - CREATURE.hopLiftPx * 4 * t * (1 - t),
        );
        this._box.setScale(from.s + (1 - from.s) * t);
      },
      onComplete: () => this._bob(),
    });
  }

  private _bob(): void {
    this._scene.tweens.add({
      targets: this._colour,
      y: -CREATURE.bobPx,
      duration: CREATURE.bobMs / 2,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
