/**
 * The guide's stillness of the pointer (wave 3): how long it has stayed within `STILL_POINTER_PX`
 * of where it settled. Keeps no timer: the scene's clock is read each frame, so a paused scene
 * stops it, like the soak stillness beside it.
 */

import { STILL_POINTER_PX } from '../restore.data';

export class PointerStill {
  private _x = 0;
  private _y = 0;
  private _since = 0;

  /** Starts the count from `now` at (x, y) (the opening has ended, a place has begun). */
  reset(now: number, x: number, y: number): void {
    this._x = x;
    this._y = y;
    this._since = now;
  }

  /** The pointer is at (x, y) at `now`: how long it has been still, ms (0 the moment it moves more than the tolerance). */
  read(now: number, x: number, y: number): number {
    if (Math.hypot(x - this._x, y - this._y) > STILL_POINTER_PX) {
      this._x = x;
      this._y = y;
      this._since = now;
    }
    return Math.max(0, now - this._since);
  }
}
