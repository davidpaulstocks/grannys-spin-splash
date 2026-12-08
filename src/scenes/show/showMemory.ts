/**
 * What the Show remembers between shows within one session: whether any show has been played
 * (the first-show floor) and how many times running each place has dried out (the easing).
 * Memory only: nothing is written to the save in this first cut.
 */

import { nextDryStreak } from './showRules';

export class ShowMemory {
  private _started = false;
  private readonly _streaks = new Map<string, number>();

  /** True until the first show of the session has begun. */
  get firstShow(): boolean {
    return !this._started;
  }

  /** A show begins. */
  markStarted(): void {
    this._started = true;
  }

  /** How many times running this place has dried out. */
  dryStreak(placeId: string): number {
    return this._streaks.get(placeId) ?? 0;
  }

  /** A show ended in this place: dried out (one more) or finished (the streak resets). */
  record(placeId: string, driedOut: boolean): void {
    this._streaks.set(placeId, nextDryStreak(this.dryStreak(placeId), driedOut));
  }

  /** Forgets everything (tests). */
  reset(): void {
    this._started = false;
    this._streaks.clear();
  }
}

/** The session's one memory. */
export const showMemory = new ShowMemory();
