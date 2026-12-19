/** When a first-ever player who has not touched anything is shown where to aim (pure). */

/** Quiet time after the first frame (or the last touch) before the hand comes, ms. */
export const IDLE_AIM_DELAY_MS = 4000;
/** Between one showing and the next while the player stays idle, ms. */
export const IDLE_AIM_REPEAT_MS = 6000;
/** How long the hand shows each time before it fades, ms. */
export const IDLE_AIM_SHOW_MS = 3600;

/** What the rule reads. */
export interface IdleAimInput {
  /** True for a first-ever player only. */
  readonly firstEver: boolean;
  /** True once the first purchase has been made. */
  readonly bought: boolean;
  /** Now, ms on the scene clock. */
  readonly now: number;
  /** When the scene's first frame was, ms. */
  readonly openedAt: number;
  /** The last pointer move, press or key, ms (openedAt when there has been none). */
  readonly lastActive: number;
  /** When the hand was last shown, ms, or null when never. */
  readonly lastShown: number | null;
}

/** True when the hand should be shown now. */
export function idleAimDue(i: IdleAimInput): boolean {
  if (!i.firstEver || i.bought) return false;
  const quiet = i.now - Math.max(i.lastActive, i.openedAt);
  if (quiet < IDLE_AIM_DELAY_MS) return false;
  return i.lastShown === null || i.now - i.lastShown >= IDLE_AIM_SHOW_MS + IDLE_AIM_REPEAT_MS;
}
