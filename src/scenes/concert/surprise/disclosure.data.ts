/** How the Concert reveals new things one at a time (Poki research S7: one new on-screen element at a time). */

/** For this long (ms of live play in the session) nothing new appears within `DISCLOSURE_GAP_MS` of another. */
export const DISCLOSURE_WINDOW_MS = 180_000;
/** The quiet between one new element appearing and the next, ms. */
export const DISCLOSURE_GAP_MS = 8_000;

/**
 * What can be disclosed, in the order it should be: the musician (its button and the ghost seat),
 * the blaster's button, the "+N/s" rate, the helper button, the prize strip, and then the
 * surprises (the ladder's events), which repeat and so are never remembered as seen.
 */
export const DISCLOSURE_ORDER = ['seat', 'blaster', 'rate', 'helper', 'prize', 'event'] as const;
