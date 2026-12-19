/** The first-25-seconds momentum pieces (the last padlock's glow and the first Frenzy's gift egg) as one part of the Concert's extras. */

import type { ConcertBank } from '../ConcertBank';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { FirstFrenzyGift } from './FirstFrenzyGift';
import { LastPadlockGlow } from './LastPadlockGlow';

export class Momentum {
  private readonly _glow: LastPadlockGlow;
  private readonly _gift: FirstFrenzyGift;

  constructor(
    _kit: ConcertKit,
    private readonly _run: ConcertRun,
    bank: ConcertBank,
    completedPlaces: number,
  ) {
    this._glow = new LastPadlockGlow(_kit, _run);
    this._gift = new FirstFrenzyGift(_kit, _run, bank, completedPlaces);
  }

  /** The last padlock's glow is on screen, and the gifts paid (dev tools). */
  get report(): { readonly glow: boolean; readonly gifts: number } {
    return { glow: this._glow.shown, gifts: this._gift.paid };
  }

  /** One frame. */
  update(now: number): void {
    this._glow.update(now);
    if (this._run.started) this._gift.update();
  }
}
