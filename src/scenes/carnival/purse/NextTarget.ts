/**
 * When the next target makes its entrance (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 6.2): from a staged
 * purchase (the unlock moment shows it) the ring stays empty and the bar drained until the prize's show
 * ends at the catch; `NEXT.atMs` later the shape pops in, the tag drops and the leftover gold pours in.
 * Times are the purse's own clock (real ms). Curves in `nextTargetRules.ts`.
 */

import { NEXT } from './purse.data';
import { pourShare, shapeIn, tagDrop } from './nextTargetRules';

export class NextTarget {
  private _boughtAt = -1;
  private _caughtAt = -1;

  /** A staged purchase at `age`: the ring empties and waits for the catch. */
  bought(age: number): void {
    this._boughtAt = age;
    this._caughtAt = -1;
  }

  /** One frame at `age`: the show ending (or running too long) is the catch. */
  step(age: number, showing: boolean): void {
    if (this._boughtAt < 0 || this._caughtAt >= 0) return;
    const since = age - this._boughtAt;
    if ((!showing && since > NEXT.minShowMs) || since > NEXT.maxWaitMs) this._caughtAt = age;
  }

  /** From the purchase until the pour is done. */
  active(age: number): boolean {
    if (this._boughtAt < 0) return false;
    if (this._caughtAt >= 0 && this._since(age) > Math.max(NEXT.pourMs, NEXT.popMs, NEXT.tagMs)) {
      this._boughtAt = -1;
      return false;
    }
    return true;
  }

  /** Ms since the entrance began (negative before; -Infinity while waiting for the catch). */
  private _since(age: number): number {
    return this._caughtAt < 0 ? Number.NEGATIVE_INFINITY : age - this._caughtAt - NEXT.atMs;
  }

  /** The shape's scale in the ring (1 when no entrance is under way). */
  shape(age: number): number {
    return this.active(age) ? shapeIn(this._since(age)) : 1;
  }

  /** How much of the leftover has poured into the bar (1 when none is under way). */
  pour(age: number): number {
    return this.active(age) ? pourShare(this._since(age)) : 1;
  }

  /** The price tag's drop (shown, still, when none is under way). */
  tag(age: number): { on: boolean; dy: number; rot: number } {
    return this.active(age) ? tagDrop(this._since(age)) : { on: true, dy: 0, rot: 0 };
  }
}
