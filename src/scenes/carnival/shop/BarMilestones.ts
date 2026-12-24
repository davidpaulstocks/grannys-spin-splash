/**
 * When the bar's notches pulse (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.2): each once a launcher, low
 * to high and `MILESTONE.gapMs` apart, as the gold the bar shows first passes it; never while the stage
 * is taken or the bar has stepped aside (a notch passed then waits); never within `afterChangeMs` of the
 * next launcher changing (a purchase resets them). The notches a launcher is first seen past (gold saved
 * from an earlier play, or gold left over after a purchase) never pulse: only gold that crosses a notch
 * during play does (2026-12-24: a rich save pulsed all four after every purchase). Rules in
 * `milestoneRules.ts`.
 */

import { notchDue, passedAt } from './milestoneRules';
import { MILESTONE, type NotchStep } from './shop.data';

export class BarMilestones {
  private _id: string | null = null;
  private _fired: boolean[] = passedAt(0);
  private _waitMs = 0;
  /** Ms since the last pulse began (none yet: Infinity). */
  sincePulse = Number.POSITIVE_INFINITY;

  /** The notches pulsed (or passed when the launcher was first seen), low to high. */
  get fired(): readonly boolean[] {
    return this._fired;
  }

  /** The bar was spent: every notch may pulse again, after `afterChangeMs`. */
  reset(): void {
    this._fired = passedAt(0);
    this._waitMs = MILESTONE.afterChangeMs;
  }

  /**
   * One frame: launcher `id`, the bar's `share` and the `shown` share it draws, `blocked` while the
   * stage is taken or the bar is aside, and `truth`, the share the bank really holds (the bar's own may
   * still be pouring in). Returns the notch that pulses now, or null.
   */
  step(
    id: string,
    share: number,
    shown: number,
    dtMs: number,
    blocked: boolean,
    truth: number = share,
  ): NotchStep | null {
    this.sincePulse += dtMs;
    if (this._id === null || id !== this._id) {
      const first = this._id === null;
      this._id = id;
      if (!first) this.reset();
      this._fired = passedAt(Math.max(share, truth));
      return null;
    }
    this._waitMs = Math.max(0, this._waitMs - dtMs);
    if (blocked || this._waitMs > 0) return null;
    const i = notchDue(shown, this._fired);
    const step = MILESTONE.steps[i];
    if (step === undefined) return null;
    this._fired[i] = true;
    this._waitMs = MILESTONE.gapMs;
    this.sincePulse = 0;
    return step;
  }
}
