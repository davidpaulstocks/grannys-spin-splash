/**
 * Lane 0's stub for travel/: no bus is drawn. `arrive` parks it, `board` opens its door, and a
 * splash anywhere while boarding (or `leave`) goes on to the next place through `ctx.goTo`. Lane 10
 * replaces it with the painted bus, the waiting animal, the wipe and the timed departure.
 */

import { nextRestorePlace } from '../restoreState';
import type { BusState, Landing, RestoreContext, TravelPort } from '../restore.types';

export class TravelStub implements TravelPort {
  constructor(private readonly _ctx: RestoreContext) {
    // Nothing in the stub.
  }

  get state(): BusState {
    return this._ctx.run.bus;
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

  arrive(): void {
    if (this._ctx.run.bus !== 'away') return;
    this._ctx.run.bus = 'parked';
    this._ctx.bus.emit('busArrived');
  }

  board(): void {
    if (this._ctx.run.bus === 'boarding' || this._ctx.run.bus === 'leaving') return;
    this._ctx.run.bus = 'boarding';
    this._ctx.bus.emit('busBoarding');
  }

  leave(): void {
    const { run, bus } = this._ctx;
    if (run.bus === 'leaving' || run.bus === 'gone') return;
    run.bus = 'leaving';
    const next = nextRestorePlace(run.placeId);
    bus.emit('busLeaving', { nextPlaceId: next });
    if (next !== null) this._ctx.goTo(next);
  }

  takeWater(landing: Landing): boolean {
    if (this._ctx.run.bus !== 'boarding' || !landing.splash) return false;
    this.leave();
    return true;
  }
}
