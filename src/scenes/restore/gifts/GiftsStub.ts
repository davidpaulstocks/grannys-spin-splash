/**
 * Lane 0's stub for gifts/: the brush and soak power of the starter blaster; an offered gift opens
 * at once and changes nothing. Lane 9 replaces it with the wrapped box, the card, the next blaster
 * on the ladder and the growing brush (docs/FINAL_STRATEGY.md, lane 9).
 */

import { BRUSH_BASE_PX } from '../restore.data';
import type { GiftReason, GiftsPort, RestoreContext } from '../restore.types';

export class GiftsStub implements GiftsPort {
  readonly waiting = false;

  constructor(private readonly _ctx: RestoreContext) {
    // Nothing in the stub.
  }

  start(): void {
    // Nothing in the stub.
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    // Nothing in the stub.
  }

  offer(reason: GiftReason): void {
    this._ctx.bus.emit('giftOffered', { reason });
    this._ctx.bus.emit('giftOpened', { gunId: this._ctx.run.blaster.id });
  }

  brushRadius(): number {
    return BRUSH_BASE_PX;
  }

  soakPower(): number {
    return 1;
  }

  takeWater(): boolean {
    return false;
  }
}
