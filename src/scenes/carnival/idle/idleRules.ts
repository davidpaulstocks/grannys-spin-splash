/**
 * The idle ladder (pure, unit-tested): given how long the player has been still, which rung the
 * game is on. Any input cancels every rung; the lure may start at most once in LURE_COOLDOWN_MS; and
 * nothing fires while a boss is weak (the boss fight is not a moment to be bored in).
 */

import { CALM_WAVES } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { IDLE_RUNG_MS, LURE_COOLDOWN_MS } from './idle.data';

export type IdleRung = 'none' | 'notice' | 'tiptoe' | 'lure' | 'fire';

const ORDER: readonly IdleRung[] = ['none', 'notice', 'tiptoe', 'lure', 'fire'];

/** 0 for none up to 4 for fire. */
export function rungRank(r: IdleRung): number {
  return ORDER.indexOf(r);
}

/** The rung a stillness of `ms` reaches, ignoring the lure's cool-down. */
export function rungFor(ms: number): IdleRung {
  const stillMs = ms / pick(1, CALM_WAVES.idle.slower);
  if (stillMs >= IDLE_RUNG_MS.fire) return 'fire';
  if (stillMs >= IDLE_RUNG_MS.lure) return 'lure';
  if (stillMs >= IDLE_RUNG_MS.tiptoe) return 'tiptoe';
  if (stillMs >= IDLE_RUNG_MS.notice) return 'notice';
  return 'none';
}

export interface IdleStepIn {
  readonly dtMs: number;
  /** Any input this frame (a press, a key, a real movement of the pointer). */
  readonly input: boolean;
  /** Nothing may start (a weak boss, the results beat). */
  readonly suppressed: boolean;
}

export interface IdleStepOut {
  readonly rung: IdleRung;
  /** The rungs newly reached this frame, in order. */
  readonly entered: readonly IdleRung[];
  /** The rung that input just ended (null if none was running). */
  readonly cancelled: IdleRung | null;
}

/** The ladder's clock. */
export class IdleMachine {
  rung: IdleRung = 'none';
  stillMs = 0;
  /** ms since the lure last began (starts allowed). */
  sinceLureMs = Infinity;

  step(i: IdleStepIn): IdleStepOut {
    this.sinceLureMs += i.dtMs;
    if (i.suppressed) {
      const was = this.rung;
      this._reset();
      return { rung: 'none', entered: [], cancelled: was === 'none' ? null : was };
    }
    if (i.input) {
      const was = this.rung;
      this._reset();
      return { rung: 'none', entered: [], cancelled: was === 'none' ? null : was };
    }
    this.stillMs += i.dtMs;
    let next = rungFor(this.stillMs);
    const lureOk = this.sinceLureMs >= LURE_COOLDOWN_MS || rungRank(this.rung) >= rungRank('lure');
    if (rungRank(next) >= rungRank('lure') && !lureOk) next = 'tiptoe';
    const entered: IdleRung[] = [];
    for (let r = rungRank(this.rung) + 1; r <= rungRank(next); r++) {
      const rung = ORDER[r] as IdleRung;
      entered.push(rung);
      if (rung === 'lure') this.sinceLureMs = 0;
    }
    this.rung = rungRank(next) > rungRank(this.rung) ? next : this.rung;
    return { rung: this.rung, entered, cancelled: null };
  }

  private _reset(): void {
    this.rung = 'none';
    this.stillMs = 0;
  }
}
