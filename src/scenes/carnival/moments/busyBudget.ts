/**
 * One big thing at a time (pure, unit-tested; docs/GARDEN_CALM_2026-12-29.md): everything that wants the
 * whole stage for a moment asks here first. One plays at a time, then the stage is quiet for a while;
 * two of a kind keep their own distance; and a padlock that is due soon keeps the stage free for itself.
 * Only the calm Garden asks: everywhere else the answer is always yes.
 */

import { calmNow } from '../calm/calmRules';
import { BUSY } from '../calm/calm.data';
import { firstLockWaitMs } from '../firstmin/firstLock';

export type BigKind = keyof typeof BUSY.holds;

export interface BigStart {
  readonly kind: BigKind;
  /** The budget's own clock, ms of play. */
  readonly at: number;
}

export class BusyBudget {
  private _now = 0;
  private _until = -Infinity;
  private readonly _last = new Map<BigKind, number>();
  /** The wave that earns a padlock is nearly over, or the padlock is waiting: nothing else may start. */
  lockSoon = false;
  /** What has played (the tests and the read-out). */
  readonly log: BigStart[] = [];

  get now(): number {
    return this._now;
  }

  step(dtMs: number): void {
    this._now += Math.max(0, dtMs);
  }

  /** Quiet for long enough for `kind`? */
  may(kind: BigKind): boolean {
    if (kind !== 'lock' && this.lockSoon) return false;
    if (this._now < this._until + BUSY.gapMs) return false;
    const again =
      kind === 'lock' ? BUSY.lockGapMs : (BUSY.again as Partial<Record<BigKind, number>>)[kind];
    return again === undefined || this._now - (this._last.get(kind) ?? -Infinity) >= again;
  }

  /** `kind` begins: it holds the stage. */
  start(kind: BigKind): void {
    this._until = Math.max(this._until, this._now + BUSY.holds[kind]);
    this._last.set(kind, this._now);
    this.log.push({ kind, at: Math.round(this._now) });
    if (kind === 'lock') this.lockSoon = false;
  }

  /** An earned padlock that has waited `waitedMs`: its turn, or it has waited long enough. */
  lockTurn(waitedMs: number): boolean {
    return this.may('lock') || waitedMs >= firstLockWaitMs(BUSY.lockWaitMaxMs);
  }
}

/** The one in play: a fresh one for each scene. */
let live = new BusyBudget();
export const freshBudget = (): BusyBudget => (live = new BusyBudget());
export const busyNow = (): BusyBudget => live;

/** Whether `kind` may begin now (always, outside the calm Garden). */
export const mayStart = (kind: BigKind): boolean => !calmNow() || live.may(kind);
/** `kind` has begun. */
export function bigStarted(kind: BigKind): void {
  if (calmNow()) live.start(kind);
}

/** Whether a wave that earns a padlock is nearly over: all but `few` of its things thrown. */
export function lockIsSoon(
  s: {
    readonly inRound: number;
    readonly phase: string;
    readonly thrown: number;
    readonly quota: number;
  },
  lockAfter: readonly number[],
  few = 2,
): boolean {
  return lockAfter.includes(s.inRound) && s.phase === 'run' && s.thrown >= s.quota - few;
}
