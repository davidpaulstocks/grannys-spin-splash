/**
 * What each of the show's three stars shows (pure, unit-tested). A star once earned is solid gold
 * for good; only the star being worked on (the first one not yet earned) is an outline that fills
 * with gold from the bottom as its act's progress rises; the stars after it are empty outlines.
 * Playtest, 2026-12-08: the second star showed full gold the moment act one was won (the old act's
 * progress of 1 was still held when the HUD moved to the next star) and fell back to empty as the
 * next act's musicians arrived. The fill is read from the acts done, never from the act index.
 */

/** The star being worked on fills to this share and no further until its act is won. */
const IN_HAND_MAX = 0.85;

/** How much of star `index` (0-based) is gold, 0 to 1: 1 once earned, `progress` while it is the one being worked on, else 0. */
export function starShare(index: number, actsDone: number, progress: number): number {
  if (index < actsDone) return 1;
  // Never quite full until the act is won, so a near miss cannot read as a star already earned.
  if (index === actsDone) return Math.min(1, Math.max(0, progress)) * IN_HAND_MAX;
  return 0;
}
