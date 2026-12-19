/**
 * Why the game was paused. Esc and the pause button are the player's own doing: the screen waits
 * for them to resume. Losing the window (another tab, another window) is not: coming back
 * resumes by itself. The cause is noted just before the pause event is emitted and read by the
 * pause screen as it opens. There is no time limit on a note: a hidden tab stops animation frames,
 * so the pause screen may not open until the player is back. Every player-made pause notes
 * 'player' first, which replaces any note left by a window loss that opened no screen.
 */

export type PauseCause = 'player' | 'away';

let noted: PauseCause = 'player';

/** Records why the pause that is about to open happened. */
export function notePauseCause(cause: PauseCause): void {
  noted = cause;
}

/** The cause of the pause that has just opened; clears the note back to the player's. */
export function takePauseCause(): PauseCause {
  const cause = noted;
  noted = 'player';
  return cause;
}
