/**
 * Which window events pause the game (pure, unit-tested). A computer pauses when the tab is hidden
 * or the window loses focus. A phone is different: Poki's frame, the address bar, a notification
 * shade or a keyboard fire `blur` while the player is still playing, so there only a hidden
 * document pauses (Poki's phone playtest: players left a game that had paused for no reason).
 */

/** An upright frame no wider than this is a phone, or Poki's phone preview on a computer, CSS px. */
export const PHONE_FRAME_MAX_WIDTH = 900;

/** What the page can tell about where it runs. */
export interface AwayFacts {
  /** A touchscreen with a coarse pointer, or a phone's operating system (`LOW_POWER`). */
  readonly handheld: boolean;
  readonly width: number;
  readonly height: number;
}

/** True on a phone, or in an upright phone-width frame. */
export function isPhoneLike(facts: AwayFacts): boolean {
  return facts.handheld || (facts.height > facts.width && facts.width <= PHONE_FRAME_MAX_WIDTH);
}

/** Whether a window event pauses: a hidden document always, a plain blur only away from phones. */
export function awayPauses(event: 'blur' | 'hidden', facts: AwayFacts): boolean {
  return event === 'hidden' || !isPhoneLike(facts);
}
