/**
 * The shop's READY state with the unlock moment on (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 4.2): in
 * place of today's wait for "a quiet moment", a full bar is READY and the player's next shot to land
 * opens it at that landing (or it opens from the pouch on an empty wall, or after the wait). It keeps
 * the clock, the last landing and the last gold burst, and what the glow needs to know.
 */

import { BUY } from '../shop/shop.data';
import { readyOpens, type OpenedBy } from './unlockRules';

/** How a prize opens: by what, and where (null: from the pouch, her own sling). */
export interface Opening {
  readonly by: OpenedBy;
  readonly at: { readonly x: number; readonly y: number } | null;
}

/** What the glow reads (`WarmGlow`): the next launcher, how full the bar is, READY, and whether something has the stage. */
export interface WarmView {
  readonly next: string | null;
  readonly share: number;
  readonly ready: boolean;
  readonly dimmed: boolean;
}

/** One frame's facts for `ReadyGate.step`. */
export interface GateStep {
  readonly next: string | null;
  readonly share: number;
  readonly full: boolean;
  readonly busy: boolean;
  readonly now: number;
  readonly sinceBuyMs: number;
  readonly emptyWall: boolean;
}

export class ReadyGate {
  private _readyAt = -1;
  private _burstAt = Number.NEGATIVE_INFINITY;
  private _land: { x: number; y: number; at: number } | null = null;
  /** What the glow reads, this frame. */
  view: WarmView = { next: null, share: 0, ready: false, dimmed: false };

  private _forced = false;

  /** Debug: the next frame with a full bar and a free stage opens from the pouch (the 30 s gap is skipped). */
  force(): void {
    this._forced = true;
  }

  /** A padlock or the villain burst into gold toward the bar at `now`. */
  burst(now: number): void {
    this._burstAt = now;
  }

  /** A bolt landed at (`x`, `y`) at `now`. */
  land(x: number, y: number, now: number): void {
    this._land = { x, y, at: now };
  }

  /** One frame: READY's clock, and the opening when it is due (null: not yet). */
  step(f: GateStep): Opening | null {
    if (this._forced && f.full && !f.busy) {
      this._forced = false;
      this._readyAt = -1;
      return { by: 'wait', at: null };
    }
    const waiting = !f.full || f.busy || f.sinceBuyMs < BUY.minGapMs;
    if (waiting) this._readyAt = -1;
    else if (this._readyAt < 0) this._readyAt = f.now;
    this.view = { next: f.next, share: f.share, ready: this._readyAt >= 0, dimmed: f.busy };
    if (this._readyAt < 0) return null;
    const land = this._land;
    const after = land && land.at >= this._readyAt ? land.at - this._readyAt : null;
    const by = readyOpens({
      full: f.full,
      busy: f.busy,
      sinceBuyMs: f.sinceBuyMs,
      sinceReadyMs: f.now - this._readyAt,
      landedAfterReadyMs: after,
      landedAfterBurstMs: land ? land.at - this._burstAt : Number.POSITIVE_INFINITY,
      emptyWall: f.emptyWall,
      minGapMs: BUY.minGapMs,
    });
    if (!by) return null;
    this._readyAt = -1;
    this._land = null;
    return { by, at: by === 'shot' && land ? { x: land.x, y: land.y } : null };
  }
}
