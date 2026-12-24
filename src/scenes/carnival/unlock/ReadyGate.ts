/**
 * The shop's READY state with the unlock moment on (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 4.2): in
 * place of today's wait for "a quiet moment", a full bar is READY and the player's next shot to land
 * opens it at that landing (or it opens from the pouch on an empty wall, or after the wait). It keeps
 * the clock, the last landing and the last gold burst, and what the glow needs to know.
 */

import { buyGapMs } from '../shop/handover';
import { READY } from './shared.data';
import { readyOpens, type OpenedBy } from './readyRules';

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
  /** READY for a launcher carried in, not earned (`shop/afford/`): no ring and no riser for it. */
  readonly calm?: boolean;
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
  /** May a full bar open by itself (`shop/afford/affordCueRules.ts`; absent: yes)? Only `force` opens it when not. */
  readonly auto?: boolean;
}

export class ReadyGate {
  /** READY's own clock: ms of free stage since the bar was full (-1: not READY). It pauses while the stage is taken. */
  private _readyMs = -1;
  private _lastNow = 0;
  private _burstAt = Number.NEGATIVE_INFINITY;
  /** The last landing since READY began, with READY's clock when it landed. */
  private _land: { x: number; y: number; at: number; readyMs: number } | null = null;
  private _forced = false;
  private _forcedAt: { x: number; y: number } | null = null;
  /** While this says so nothing opens by itself (the buy button is up, `shop/cta/`): only `force` opens it. */
  hold: (() => boolean) | null = null;
  /** What the glow reads, this frame. */
  view: WarmView = { next: null, share: 0, ready: false, dimmed: false };

  /** The next frame with a full bar and a free stage opens (the 30 s gap is skipped): at `at` when given (the buy button's tap), else from the pouch (debug). */
  force(at: { x: number; y: number } | null = null): void {
    this._forced = true;
    this._forcedAt = at;
  }

  /** A padlock or the villain burst into gold toward the bar at `now`. */
  burst(now: number): void {
    this._burstAt = now;
  }

  /** A bolt landed at (`x`, `y`) at `now` (counted only once READY has begun). */
  land(x: number, y: number, now: number): void {
    if (this._readyMs >= 0) this._land = { x, y, at: now, readyMs: this._readyMs };
  }

  /**
   * One frame: READY's clock, and the opening when it is due (null: not yet). The bar not full, or the
   * 30 s since the last purchase not yet past, ends READY. Something taking the stage (a hit-stop, a
   * villain's warning) only pauses it, so the landing that caused a hit-stop still opens the prize as
   * the stage comes free, if it is fresh (`READY.freshMs`).
   */
  step(f: GateStep): Opening | null {
    const dt = Math.max(0, f.now - this._lastNow);
    this._lastNow = f.now;
    if (this._forced && f.full && !f.busy) {
      this._forced = false;
      const at = this._forcedAt;
      this._forcedAt = null;
      return this._reset({ by: at ? 'tap' : 'wait', at });
    }
    const minGapMs = buyGapMs(f.next); // a hand-over keeps its own gap (`shop/handover.ts`)
    if (!f.full || f.sinceBuyMs < minGapMs) this._reset(null);
    else if (this._readyMs < 0) this._readyMs = 0;
    else if (!f.busy) this._readyMs += dt;
    const auto = f.auto ?? true;
    const ready = this._readyMs >= 0;
    this.view = { next: f.next, share: f.share, ready, dimmed: f.busy, calm: !auto };
    if (!ready || !auto || this.hold?.()) return null;
    const land = this._land && f.now - this._land.at <= READY.freshMs ? this._land : null;
    const by = readyOpens({
      full: f.full,
      busy: f.busy,
      sinceBuyMs: f.sinceBuyMs,
      sinceReadyMs: this._readyMs,
      landedAfterReadyMs: land ? land.readyMs : null,
      landedAfterBurstMs: land ? land.at - this._burstAt : Number.POSITIVE_INFINITY,
      emptyWall: f.emptyWall,
      minGapMs,
    });
    if (!by) return null;
    return this._reset({ by, at: by === 'shot' && land ? { x: land.x, y: land.y } : null });
  }

  private _reset(open: Opening | null): Opening | null {
    this._readyMs = -1;
    this._land = null;
    return open;
  }
}
