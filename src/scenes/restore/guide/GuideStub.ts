/**
 * Lane 0's stub for guide/: one baked Mint Green ring breathes round the faded musician nearest the
 * aim. No hand, no mouse picture, no sniffle. Lane 6 replaces it (docs/FINAL_STRATEGY.md, lane 6).
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { NEXT_PULSE, RESTORE_DEPTH } from '../restore.data';
import type { CastMember, GuidePort, RestoreContext } from '../restore.types';
import { STUB_GLOW, STUB_SEAT } from '../stubLook.data';

const RING_KEY = 'restore_stub_glow';
const TURN = Math.PI * 2;

export class GuideStub implements GuidePort {
  readonly hands = 0;
  private readonly _ring: Phaser.GameObjects.Image;
  private _on: CastMember | null = null;

  constructor(private readonly _ctx: RestoreContext) {
    const r = STUB_SEAT.maxR + STUB_GLOW.pad;
    bakeGraphics(_ctx.scene, RING_KEY, r + STUB_GLOW.linePx, (g) => {
      g.lineStyle(STUB_GLOW.linePx, COLOUR.mintGreen, 1).strokeCircle(0, 0, r);
    });
    this._ring = addBaked(_ctx.scene, RING_KEY).setDepth(RESTORE_DEPTH.guide).setVisible(false);
  }

  get glows(): number {
    return this._on ? 1 : 0;
  }

  start(): void {
    // Nothing in the stub.
  }

  update(time: number): void {
    const { ports } = this._ctx;
    const aim = ports.hose.aim;
    let best: CastMember | null = null;
    for (const m of ports.cast.members) {
      if (m.state !== 'faded' && m.state !== 'soaking') continue;
      if (
        !best ||
        Math.hypot(m.x - aim.x, m.y - aim.y) < Math.hypot(best.x - aim.x, best.y - aim.y)
      )
        best = m;
    }
    this._on = best;
    this._ring.setVisible(best !== null);
    if (!best) return;
    const breath = 1 + NEXT_PULSE.scale * Math.sin((time / NEXT_PULSE.periodMs) * TURN);
    const size = ((best.r + STUB_GLOW.pad) / (STUB_SEAT.maxR + STUB_GLOW.pad)) * breath;
    this._ring
      .setPosition(best.x, best.y)
      .setScale((size * (STUB_SEAT.maxR + STUB_GLOW.pad + STUB_GLOW.linePx) * 2) / this._ring.width)
      .setAlpha(STUB_GLOW.alpha);
  }

  destroy(): void {
    this._ring.destroy();
  }
}
