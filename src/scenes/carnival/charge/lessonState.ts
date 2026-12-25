/**
 * The charge lesson's shared state: the sling's charge (`ChargeHook`) reports holds and full blasts
 * here, and the lesson on the scene (`ChargeLesson`) listens. Full blasts ever fired are kept in the
 * save (`chargeBlasts`, and `chargeFirstBlast` once the first has fired); an older save reads as none.
 */

import { saveManager } from '../../../systems/SaveManager';

/** What the lesson hears. */
export interface LessonListener {
  /** A hold has begun to build pressure. */
  holdStarted(): void;
  /** A full blast has fired; `first` when it is the first ever. */
  fullBlast(first: boolean): void;
}

let listener: LessonListener | null = null;
let holding = false;

export function setLessonListener(l: LessonListener | null): void {
  listener = l;
}

/** Full blasts ever fired. */
export function fullBlastsEver(): number {
  const s = saveManager.load();
  return s.chargeBlasts ?? (s.chargeFirstBlast ? 1 : 0);
}

/** Whether a pull is held now (read by the demo, which stops for any hold). */
export function holdingPull(): boolean {
  return holding;
}

/** The sling's pull is held past its minimum (`on`), or let go. */
export function noteHolding(on: boolean): void {
  holding = on;
}

/** The pressure has begun to build. */
export function noteHoldStarted(): void {
  listener?.holdStarted();
}

/** A full blast fired: counted in the save; returns whether it was the first ever. */
export function noteFullBlast(): boolean {
  const s = saveManager.load();
  const n = (s.chargeBlasts ?? (s.chargeFirstBlast ? 1 : 0)) + 1;
  const first = !s.chargeFirstBlast;
  saveManager.save({ ...s, chargeFirstBlast: true, chargeBlasts: n });
  listener?.fullBlast(first);
  return first;
}
