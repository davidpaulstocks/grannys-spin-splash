/** Counts one try at a duel for the funnel (package D7): questions, returns, blows, windows; told once a try. */

import { duelTried } from '../../../systems/funnelDuel';
import type { DuelEvent } from './duel.types';

const NONE = { asked: 0, returned: 0, perfect: 0, landed: 0, windows: 0 };

export class DuelCount {
  private _n = { ...NONE };
  private _attempt = 1;

  constructor(
    private readonly _place: string,
    /** Knock-outs at this boss so far, and whether he is beaten. */
    private readonly _knockOuts: () => number,
    private readonly _won: () => boolean,
  ) {
    this._attempt = _knockOuts() + 1;
  }

  on(e: DuelEvent): void {
    const n = this._n;
    if (e.type === 'windup') {
      // The try is known by its first question: the knock-out's own count may be set after the cancel.
      if (n.asked === 0) this._attempt = this._knockOuts() + 1;
      n.asked++;
    } else if (e.type === 'returned') {
      n.returned++;
      if (e.perfect) n.perfect++;
    } else if (e.type === 'landed') n.landed++;
    else if (e.type === 'open') n.windows++;
    else if (e.type === 'cancel' || e.type === 'over') this._tell(e.type === 'over' && this._won());
  }

  private _tell(won: boolean): void {
    if (this._n.asked === 0) return;
    duelTried({ place: this._place, attempt: this._attempt, won, ...this._n });
    this._n = { ...NONE };
  }
}
