/** The playtest line: one `[df] ...` console line a session end (it lands in each recording's data file). */

import type { Bolt } from '../controls/fire.types';
import { LOG_WINDOW_MS } from './depthfire.data';
import type { DepthFlight } from './DepthFire';

export class DepthFireLog {
  private _ms = 0;
  private _firstHit = -1;
  private _shots15 = 0;
  private _hits15 = 0;
  private _shots = 0;
  private _clamped = 0;
  private readonly _thirds = [0, 0, 0];
  private readonly _lanes = [0, 0, 0];
  private readonly _arcs = { lob: 0, throw: 0, zinger: 0 };

  step(dtMs: number, flights: ReadonlyMap<Bolt, DepthFlight>): void {
    this._ms += dtMs;
    for (const [b, f] of flights) {
      if (f.counted || b.hits.size === 0) continue;
      f.counted = true;
      if (this._firstHit < 0) this._firstHit = Math.round(this._ms);
      if (this._ms <= LOG_WINDOW_MS) this._hits15++;
    }
  }

  /** `clamped`: the same pull would have landed above the back line before. */
  thrown(f: DepthFlight, clamped: boolean): void {
    this._shots++;
    if (this._ms <= LOG_WINDOW_MS) this._shots15++;
    this._arcs[f.band]++;
    const third = (v: number): number => Math.min(2, Math.floor(v * 3));
    if (f.power !== null) this._bump(this._thirds, third(f.power));
    this._bump(this._lanes, third(f.u));
    if (clamped) this._clamped++;
  }

  private _bump(a: number[], i: number): void {
    a[i] = (a[i] ?? 0) + 1;
  }

  line(): string {
    const n = Math.max(1, this._shots);
    const a = this._arcs;
    return (
      `[df] firstHitMs ${this._firstHit}, shots15 ${this._shots15}, hits15 ${this._hits15}, ` +
      `powerThirds ${this._thirds.join('/')}, clampedShare ${(this._clamped / n).toFixed(2)}, ` +
      `laneShare ${this._lanes.map((v) => (v / n).toFixed(2)).join('/')}, ` +
      `lob/throw/zinger ${a.lob}/${a.throw}/${a.zinger}`
    );
  }

  get shots(): number {
    return this._shots;
  }
}
