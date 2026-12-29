/**
 * The last moment of a near miss or a big hit, slowed: it only ever writes the scene's own slow motion
 * (`slowMs`, `slowScale`), starts only when nobody else has it, and lets go the moment somebody takes it.
 */

import type { CarnivalState } from '../carnivalState';
import { NEAR_SLOW as N } from './clarity.data';
import type { Incoming } from './flightWatch';
import { easeBack, rested, worthSlowing, type Body } from './slowRules';

/** Enough to last to the next frame however long that is, ms. */
const KEEP_MS = 60;

export class NearSlow {
  private _since = Infinity;
  private _flight: object | null = null;
  private _easeMs = -1;
  private _wrote = 0;
  readonly seen = { big: 0, near: 0 };

  /** 0 at full speed, 1 at its slowest (the read-out). */
  get on(): boolean {
    return this._flight !== null || this._easeMs >= 0;
  }

  /** One frame of real time, before the world moves. */
  step(dtMs: number, s: CarnivalState, coming: readonly Incoming[], bodies: () => Body[]): void {
    this._since += dtMs;
    if (this.on) return this._hold(dtMs, s, coming);
    if (!rested(this._since) || s.slowMs > 0 || s.slowScale !== 0 || s.freezeMs > 0) return;
    const c = coming.find((o) => o.landsInMs <= N.lastMs && o.landsInMs > 40);
    if (!c) return;
    const why = worthSlowing(c, bodies());
    if (!why) return;
    this.seen[why]++;
    this._since = 0;
    this._flight = c.key;
    this._write(s, N.scale);
  }

  private _hold(dtMs: number, s: CarnivalState, coming: readonly Incoming[]): void {
    // A pick, a first full blast or the villain's end has taken the slow motion: it is theirs.
    if (s.slowScale !== this._wrote) return this._drop();
    if (this._flight && !coming.some((c) => c.key === this._flight)) {
      this._flight = null;
      this._easeMs = 0;
    }
    if (this._flight) return this._write(s, N.scale);
    this._easeMs += dtMs;
    if (this._easeMs < N.easeMs) return this._write(s, easeBack(this._easeMs));
    s.slowScale = 0;
    if (s.slowMs <= KEEP_MS) s.slowMs = 0;
    this._drop();
  }

  private _write(s: CarnivalState, scale: number): void {
    s.slowScale = this._wrote = scale;
    s.slowMs = Math.max(s.slowMs, KEEP_MS);
  }

  private _drop(): void {
    this._flight = null;
    this._easeMs = -1;
  }
}
