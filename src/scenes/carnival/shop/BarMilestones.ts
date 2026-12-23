/**
 * When the bar's notches pulse (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.2): each once a launcher, low
 * to high and `MILESTONE.gapMs` apart, as the gold the bar shows first passes it; never while the stage
 * is taken or the bar has stepped aside (a notch passed then waits); never within `afterChangeMs` of the
 * next launcher changing (a purchase resets them). The notches a launcher is first seen past (gold saved
 * from an earlier play) never pulse. Rules in `milestoneRules.ts`.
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
   * One frame: launcher `id`, the bar's true `share` and the `shown` share it draws, `blocked` while the
   * stage is taken or the bar is aside. Returns the notch that pulses now, or null.
   */
  step(id: string, share: number, shown: number, dtMs: number, blocked: boolean): NotchStep | null {
    this.sincePulse += dtMs;
    if (this._id === null) {
      this._id = id;
      this._fired = passedAt(share);
      return null;
    }
    if (id !== this._id) {
      this._id = id;
      this.reset();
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
