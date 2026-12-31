/**
 * Which readings of the page's size the game acts on (pure over its inputs, unit-tested). Poki's mobile
 * playtest of 31d: opening the Friends panel collapsed the game's frame to 352x1 and gave it back a moment
 * later, four times in one session. 352x1 is wider than tall, so it was taken for a phone laid on its side:
 * the world was restarted for it, and again when the upright frame came back, beaten boss and all.
 *
 *  - A frame with a side under `COLLAPSED_PX` is not on screen: it is skipped and the game keeps its layout.
 *  - A frame that reads as turned straight after that, or that got there only by shrinking (a turned phone's
 *    page always grows along its new long side), is on its way somewhere: it must stay so for `HOLD_MS`.
 *  - Anything else, a real turn included, is acted on at once, as before.
 */

import { featureOn } from './featureSwitch';

/** The kill switch: false, or `?resizeguard=0` in a test link, and every size is acted on at once. */
export const RESIZE_GUARD_ON = true;
/** A frame with a side shorter than this is collapsed, CSS px (Poki's smallest game frame is 360 tall). */
export const COLLAPSED_PX = 200;
/** How long a doubtful turn must last. Under main.ts's second settle check (500 ms), which then acts on it. */
export const HOLD_MS = 400;

export interface PageSize {
  readonly width: number;
  readonly height: number;
}

/** True for a frame squeezed to (almost) nothing by the page around it. */
export function collapsed(p: PageSize): boolean {
  return Math.min(p.width, p.height) < COLLAPSED_PX;
}

const upright = (p: PageSize): boolean => p.height > p.width;

export class ResizeGuard {
  private _acted: PageSize;
  private _wasCollapsed = false;
  /** When the doubtful turn was first read; null when there is none. */
  private _turnedAt: number | null = null;

  /** `start` is the size the game was laid out for. */
  constructor(
    start: PageSize,
    private readonly _on: boolean = featureOn('resizeguard', RESIZE_GUARD_ON),
  ) {
    this._acted = start;
  }

  /** Whether to lay the game out for `next`, read at `nowMs`; when not, it is asked again on the next reading. */
  take(next: PageSize, nowMs: number): boolean {
    if (!this._on) return true;
    if (collapsed(next)) {
      this._wasCollapsed = true;
      this._turnedAt = null;
      return false;
    }
    if (this._doubtful(next)) {
      this._turnedAt ??= nowMs;
      if (nowMs - this._turnedAt < HOLD_MS) return false;
    }
    this._acted = next;
    this._wasCollapsed = false;
    this._turnedAt = null;
    return true;
  }

  private _doubtful(next: PageSize): boolean {
    const was = this._acted;
    if (upright(next) === upright(was)) return false;
    const grew = upright(next) ? next.height > was.height : next.width > was.width;
    return this._wasCollapsed || !grew;
  }
}
