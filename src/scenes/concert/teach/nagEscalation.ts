/**
 * What the target nag does when the player keeps ignoring it (pure, unit-tested). Poki mobile
 * playtest, 2026-12-19: one player sat 30 s on the third padlock aiming at a flute while the
 * target chair stood unbought at the top; the ring and hand were up but nothing changed, so there
 * was nothing new to notice. Now the prompt gets louder and never stops: after `afterMs` of the
 * aim staying away from the target the ring pulses harder, it pops again every `repeatMs` for the
 * rest of the place, a finger is shown once the drag that reaches it, and a chair that can be
 * bought sparkles every `sparkleMs`.
 */

/** The escalation's numbers. */
export const ESCALATE = {
  /** The aim has stayed away from the objective this long (and it has stood unhit this long): the prompt gets stronger, ms. */
  afterMs: 12_000,
  /** Then the prompt pops again this often, for as long as it stays unhit, ms. */
  repeatMs: 8_000,
  /** A chair that is affordable but unbought sparkles this often, ms. */
  sparkleMs: 6_000,
  /** The one-time drag demo is held on this long, ms. */
  reachDemoMs: 3_500,
} as const;

/** How loud the prompt is: 0 none, 1 the normal ring and tapping hand, 2 the stronger pulse. */
export type NagStrength = 0 | 1 | 2;

/** The strength for an objective unhit for `waitedMs` while the aim has been away for `awayMs`. */
export function nagStrength(shown: boolean, waitedMs: number, awayMs: number): NagStrength {
  if (!shown) return 0;
  return waitedMs >= ESCALATE.afterMs && awayMs >= ESCALATE.afterMs ? 2 : 1;
}

/** True when a boundary of a clock of period `periodMs` starting at `firstMs` lies in (prevMs, nowMs]. */
function crossed(prevMs: number, nowMs: number, firstMs: number, periodMs: number): boolean {
  if (nowMs < firstMs || nowMs <= prevMs) return false;
  const k = (ms: number): number => (ms < firstMs ? -1 : Math.floor((ms - firstMs) / periodMs));
  return k(nowMs) > k(prevMs);
}

/** True on the frame the prompt should pop again: at 12 s of waiting and then every 8 s, forever. */
export function repeatDue(prevMs: number, nowMs: number, awayMs: number): boolean {
  return awayMs >= ESCALATE.afterMs && crossed(prevMs, nowMs, ESCALATE.afterMs, ESCALATE.repeatMs);
}

/** True on the frame a buyable chair should sparkle: every 6 s of waiting unbought. */
export function sparkleDue(prevMs: number, nowMs: number, buyable: boolean): boolean {
  return buyable && crossed(prevMs, nowMs, ESCALATE.sparkleMs, ESCALATE.sparkleMs);
}

/** True on the one frame the touch reach demo starts: the first time the wait reaches the escalation. */
export function reachDemoDue(prevMs: number, nowMs: number, awayMs: number): boolean {
  return awayMs >= ESCALATE.afterMs && prevMs < ESCALATE.afterMs && nowMs >= ESCALATE.afterMs;
}

/** The aim's time away from the objective: grows while away, resets the moment it is on it. */
export function nextAway(awayMs: number, onTarget: boolean, dtMs: number): number {
  return onTarget ? 0 : awayMs + Math.max(0, dtMs);
}
