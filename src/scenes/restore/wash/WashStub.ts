/**
 * Lane 0's stub for wash/: each stamp leaves a soft see-through dot (a pooled baked picture), so a
 * landing can be seen; nothing is remembered and nothing is flooded. Lane 1 replaces it with the
 * pencil layer that water removes for good (docs/FINAL_STRATEGY.md, lane 1).
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { RESTORE_DEPTH } from '../restore.data';
import type { RestoreContext, WashPort } from '../restore.types';
import { STUB_WASH } from '../stubLook.data';

const DOT_KEY = 'restore_stub_wash_dot';

export class WashStub implements WashPort {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private _next = 0;

  constructor(private readonly _ctx: RestoreContext) {
    bakeGraphics(_ctx.scene, DOT_KEY, STUB_WASH.dotR, (g) => {
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, STUB_WASH.dotR);
    });
  }

  start(): void {
    // Nothing in the stub.
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    for (const dot of this._dots) dot.destroy();
    this._dots.length = 0;
  }

  /** A dot of `radius` at (x, y), reusing the oldest once the pool is full. */
  stamp(x: number, y: number, radius: number): void {
    let dot = this._dots[this._next];
    if (!dot) {
      dot = addBaked(this._ctx.scene, DOT_KEY).setDepth(RESTORE_DEPTH.wash);
      this._dots.push(dot);
    }
    this._next = (this._next + 1) % STUB_WASH.pool;
    const scale = (radius * 2) / Math.max(dot.width, 1);
    dot.setPosition(x, y).setScale(scale).setAlpha(STUB_WASH.alpha).setVisible(true);
  }

  bloom(x: number, y: number, radius: number): void {
    this.stamp(x, y, radius);
  }

  floodBand(): void {
    // Nothing in the stub.
  }

  floodAll(): void {
    // Nothing in the stub.
  }

  coverage(): number {
    return 0;
  }

  serialise(): string {
    return '';
  }

  restore(): void {
    // Nothing in the stub.
  }
}
