/**
 * The idle-mouse "aim ping" (pure, unit-tested). Poki desktop playtest, 2026-12-19: a player's mouse
 * stopped after 2.5 s and the stream sat on the middle instrument for 9 s while the hint hand
 * pointed at the target. Now, when a desktop mouse has not moved for 4 s while a target is waiting,
 * the aim itself jumps to the target for a moment (a faint line shows where the water goes) and the
 * hand slides there, so the player sees the stream go there and learns what to aim at. Once per 10 s.
 */

/** The ping's numbers (ms). */
export const IDLE_PING = {
  /** The mouse has not moved this long before a ping. */
  idleMs: 4000,
  /** At most one ping this often. */
  repeatMs: 10_000,
  /** The aim is held on the target this long, and the faint line is drawn. */
  aimMs: 600,
  /** The hand stays on the target this long (it slides in during the first part). */
  handMs: 2400,
  /** The faint line's opacity and thickness (px). */
  lineAlpha: 0.35,
  lineWidth: 8,
} as const;

/** What the rule reads each frame. */
export interface IdlePingInput {
  /** The player's pointer is a finger (the phone coach owns that case). */
  readonly touch: boolean;
  /** A target is on screen waiting to be hit. */
  readonly targetWaiting: boolean;
  /** Ms since the mouse last moved over the game. */
  readonly idleMs: number;
  /** Ms since the last ping (Infinity if none yet). */
  readonly sincePingMs: number;
  /** An ad, pause or climax owns the stage. */
  readonly busy: boolean;
}

/** True on the frame a ping should start. */
export function idlePingDue(i: IdlePingInput): boolean {
  if (i.touch || i.busy || !i.targetWaiting) return false;
  return i.idleMs >= IDLE_PING.idleMs && i.sincePingMs >= IDLE_PING.repeatMs;
}

/** True while the aim is held on the target, `sincePingMs` after the ping began. */
export function pingAimHeld(sincePingMs: number): boolean {
  return sincePingMs >= 0 && sincePingMs < IDLE_PING.aimMs;
}

/** True while the hint hand is shown for a ping. */
export function pingHandShown(sincePingMs: number): boolean {
  return sincePingMs >= 0 && sincePingMs < IDLE_PING.handMs;
}
