/**
 * Which window events pause the game (pure, unit-tested). Only a hidden document pauses (a tab
 * switch or a minimised window). A plain `blur` never does, on any device: Poki's own HTML5 guide
 * asks for no pause on focus loss (it asks only for gameplayStop and a muted, input-free game
 * around ads), and the game runs inside Poki's iframe, where focus changes whenever the page
 * around it is clicked or its recorder runs. Poki's desktop playtest showed a pause card appearing
 * for players who had done nothing, and both left within seconds.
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

/** Whether a window event pauses: a hidden document only; a blur never does, on any device. */
export function awayPauses(event: 'blur' | 'hidden', _facts: AwayFacts): boolean {
  return event === 'hidden';
}
