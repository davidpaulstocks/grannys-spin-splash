/** Lane 0's stub for calm/: counts attention slots and caps shake, flash and hit-stop. Lane 13 replaces it. */

import { FLASH_MAX_ALPHA, HIT_STOP_MAX_MS, MAX_ATTENTION_FX, SHAKE_MAX_PX } from '../restore.data';
import type { AttentionKind, CalmPort, RestoreContext } from '../restore.types';

export class CalmStub implements CalmPort {
  private readonly _held: AttentionKind[] = [];
  private _frozenUntil = 0;
  /** The last flash asked for, capped (debug). */
  lastFlash = 0;

  constructor(private readonly _ctx: RestoreContext) {
    // Nothing in the stub.
  }

  get attention(): number {
    return this._held.length;
  }

  start(): void {
    // Nothing in the stub.
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    this._held.length = 0;
  }

  /** A slot for one attention effect, if fewer than `MAX_ATTENTION_FX` are in use. */
  request(kind: AttentionKind): boolean {
    if (this._held.length >= MAX_ATTENTION_FX) return false;
    this._held.push(kind);
    return true;
  }

  /** Gives back one slot of `kind`. */
  release(kind: AttentionKind): void {
    const at = this._held.indexOf(kind);
    if (at >= 0) this._held.splice(at, 1);
  }

  /** A camera shake, never over `SHAKE_MAX_PX`. */
  shake(px: number): void {
    const cam = this._ctx.scene.cameras.main;
    cam.shake(HIT_STOP_MAX_MS, Math.min(px, SHAKE_MAX_PX) / Math.max(1, cam.width));
  }

  /** A full-screen flash, never brighter than `FLASH_MAX_ALPHA` (the stub only records the capped alpha). */
  flash(alpha: number): void {
    this.lastFlash = Math.min(alpha, FLASH_MAX_ALPHA);
  }

  /** Holds the frame, never longer than `HIT_STOP_MAX_MS`. */
  hitStop(ms: number): void {
    this._frozenUntil = this._ctx.scene.time.now + Math.min(ms, HIT_STOP_MAX_MS);
  }

  frozen(time: number): boolean {
    return time < this._frozenUntil;
  }
}
