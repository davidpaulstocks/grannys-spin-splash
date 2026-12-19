/**
 * The first thing to do in every place (pure, unit-tested): ONE objective at a time, the empty
 * chair. It wears a ring and an arrow; a painted hand shows the whole gesture for the device and
 * repeats every HAND_PERIOD_MS until the chair is bought; it stops the moment the player aims at
 * the chair on their own. After the first purchase of the place the next chair gets only the ring,
 * and the hand returns only for a player who has been idle.
 */

/** How long after the scene opens the first hand waits, ms. */
export const HAND_FIRST_MS = 600;
/** The hand's period (show then rest), ms, and how long each showing lasts: the touch demo's whole gesture. */
export const HAND_PERIOD_MS = 6000;
export const HAND_SHOW_MS = 4300;
/** A player idle this long is shown the hand again, ms. */
export const HAND_IDLE_MS = 8000;
/** The ring and arrow show while fewer than this many chairs have been bought in the place. */
export const RING_UNTIL_PURCHASES = 3;
/** The crosshair counts as "on the chair" within this share of the chair's radius, plus a margin in px. */
/** A finger counts as active this long after its last move or press, ms. */
export const TOUCH_ACTIVE_MS = 1500;
export const AIM_ON_SHARE = 1.3;
export const AIM_ON_MARGIN_PX = 20;

/** What the guide reads each frame. */
export interface GuideInput {
  /** An empty chair is on the wall now. */
  readonly chair: boolean;
  /** Chairs bought in this place since it opened. */
  readonly boughtHere: number;
  readonly now: number;
  readonly openedAt: number;
  /** The player's last real input (move, press, key), ms; openedAt when none. */
  readonly lastInputAt: number;
  /** The player has put the crosshair on the chair themselves at least once in this place. */
  readonly aimedEver: boolean;
  /** The crosshair is on the chair this frame (by the player, not by the hand's demo). */
  readonly aimingNow: boolean;
  /** A finger has been on the screen this moment: a phone player who is steering is never run over by the demo. */
  readonly touchActive: boolean;
  /** The chair has been nearly affordable and unbought for a while (mercy/): how long it has been pointed at again, ms; null for not. */
  readonly nudgedForMs?: number | null;
  /** A padlock waits and the objective is a quiet instrument: its ring shows from the first frame, whatever has been bought. */
  readonly padlockQuiet?: boolean;
}

/** True when the ring and arrow show: an empty chair, early in the place. */
export function ringShows(i: GuideInput): boolean {
  return (
    i.chair &&
    (i.boughtHere < RING_UNTIL_PURCHASES ||
      (i.nudgedForMs ?? null) !== null ||
      i.padlockQuiet === true)
  );
}

/** The hand's clock, ms since it was allowed (null: not allowed now). */
export function handClock(i: GuideInput): number | null {
  if (!i.chair || i.aimingNow || i.touchActive) return null;
  if ((i.nudgedForMs ?? null) !== null) return i.nudgedForMs ?? null;
  const idle = i.now - Math.max(i.lastInputAt, i.openedAt);
  const idleClock = idle >= HAND_IDLE_MS ? idle - HAND_IDLE_MS : null;
  if (i.boughtHere > 0 || i.aimedEver) return idleClock;
  const first = i.now - i.openedAt - HAND_FIRST_MS;
  return first >= 0 ? first : null;
}

/** True while the hand is on screen at `clock` (null clock: never). It shows, rests and repeats. */
export function handShows(clock: number | null): boolean {
  return clock !== null && clock % HAND_PERIOD_MS < HAND_SHOW_MS;
}

/** True when the crosshair at `hand` is on a chair of `radius` at `chair`. */
export function aimedAtChair(
  hand: { readonly x: number; readonly y: number },
  chair: { readonly x: number; readonly y: number },
  radius: number,
): boolean {
  return Math.hypot(hand.x - chair.x, hand.y - chair.y) <= radius * AIM_ON_SHARE + AIM_ON_MARGIN_PX;
}

/**
 * How many more instruments must play for a waiting padlock: the band minus the musicians it
 * forgives, less those already at full speed (never below 0).
 */
export function needRemaining(seated: number, forgive: number, playing: number): number {
  return Math.max(0, Math.max(1, seated - forgive) - playing);
}

/**
 * Where the need chip sits: above the arrow over an instrument, or, when that would reach the
 * top bar (`topLimit`), under the instrument instead.
 */
export function needChipPoint(
  at: { readonly x: number; readonly y: number },
  radius: number,
  aboveGap: number,
  belowGap: number,
  topLimit: number,
): { readonly x: number; readonly y: number } {
  const above = at.y - radius - aboveGap;
  return above >= topLimit ? { x: at.x, y: above } : { x: at.x, y: at.y + radius + belowGap };
}
