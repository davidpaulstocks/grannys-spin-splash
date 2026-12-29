/**
 * How worn each cover of the running Garden is. `wornCovers` is the one hook (`Occluders`): what is drawn,
 * what hides a creature and what a bomb comes down in are all the same smaller leaves, so whoever hides
 * creatures behind them (the acts, or the peeking) needs nothing more. `canHide` says which are still worth
 * sending anyone to.
 */

import type { CoverId } from '../occluder.data';
import type { Cover } from '../occluderRules';
import { COVER_WEAR } from './cover.data';
import { WHOLE, hidesAt, shrunk, sizeAt, stageOf, type Size } from './coverRules';

interface Wear {
  soaks: number;
  size: Size;
}

export class CoverState {
  private readonly _all = new Map<string, Wear>();

  private _of(id: string): Wear {
    let w = this._all.get(id);
    if (!w) this._all.set(id, (w = { soaks: 0, size: WHOLE }));
    return w;
  }

  stage(id: string): number {
    return stageOf(this._all.get(id)?.soaks ?? 0);
  }

  /** Whether creatures can still hide behind it. */
  canHide(id: string): boolean {
    return hidesAt(this.stage(id));
  }

  size(id: string): Size {
    return this._all.get(id)?.size ?? WHOLE;
  }

  /** A bomb has come down in it: true when it has just lost a part. */
  soak(id: string): boolean {
    const was = this.stage(id);
    this._of(id).soaks++;
    return this.stage(id) > was;
  }

  /** Between waves they grow back: true when any was worn. */
  regrow(): boolean {
    let any = false;
    for (const w of this._all.values()) {
      any ||= stageOf(w.soaks) > 0;
      w.soaks = 0;
    }
    return any;
  }

  step(dtMs: number): void {
    for (const [id, w] of this._all) {
      const to = sizeAt(id, stageOf(w.soaks));
      const tau = to.h < w.size.h ? COVER_WEAR.wearTauMs : COVER_WEAR.growTauMs;
      const k = 1 - Math.exp(-Math.max(0, dtMs) / tau);
      const go = (a: number, b: number): number => (Math.abs(b - a) < 1e-3 ? b : a + (b - a) * k);
      w.size = { w: go(w.size.w, to.w), h: go(w.size.h, to.h) };
    }
  }
}

/** What stands on the stage now, and how to shake it (`CoverFlats` puts itself here). */
export const coverBoard: {
  state: CoverState | null;
  covers: readonly Cover[];
  flats: { rustle(id: CoverId, force: number): void } | null;
} = { state: null, covers: [], flats: null };

/** The covers as worn (as they are with the feature off). */
export function wornCovers(covers: Cover[]): Cover[] {
  const s = coverBoard.state;
  const out = s ? covers.map((c) => shrunk(c, s.size(c.id))) : covers;
  coverBoard.covers = out;
  return out;
}

/** Whether cover `id` is still worth hiding behind (always, with the feature off). */
export const canHide = (id: string): boolean => coverBoard.state?.canHide(id) ?? true;
