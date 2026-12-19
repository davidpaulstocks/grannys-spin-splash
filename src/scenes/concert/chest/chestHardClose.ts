/**
 * A real-time hard stop for the chest's blaster slam (Poki mobile playtest, 2026-12-19: it sat
 * unchanged for about 5 s over the live Kitchen). The slam closes itself from the scene's clock; on a
 * slow phone, or if that clock is held or its update stops, it never gets there. This clock is the
 * window's, which a scene restart or a stalled frame cannot hold: it closes the slam whatever happens.
 */

/** The slam is closed by the real clock this long after it opened, ms (its own close is about 2 s). */
export const CHEST_HARD_CLOSE_MS = 3200;

/** True once `nowMs` is `CHEST_HARD_CLOSE_MS` or more past `openedMs` on the same real clock. */
export function hardCloseDue(openedMs: number, nowMs: number): boolean {
  return nowMs - openedMs >= CHEST_HARD_CLOSE_MS;
}

/** Arms the hard stop: `close` runs once after `CHEST_HARD_CLOSE_MS`; call the returned function to disarm. */
export function armHardClose(close: () => void): () => void {
  const id = window.setTimeout(close, CHEST_HARD_CLOSE_MS);
  return () => window.clearTimeout(id);
}
