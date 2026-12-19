/**
 * A target a thumb keeps missing grows (Poki mobile playtest, 2026-12-19: a big bullseye pulsed for
 * 40 s without being hit). After it has stood affordable and unhit for `GROW_AFTER_MS` a finger's
 * target swells up to `GROW_MAX` over `GROW_RAMP_MS`, and any touch within `TOUCH_HIT_SCALE` times
 * its drawn radius counts.
 */
export const GROW_AFTER_MS = 10_000;
export const GROW_RAMP_MS = 8_000;
export const GROW_MAX = 1.6;
/** A finger's hit counts this far out, as a multiple of the drawn radius. */
export const TOUCH_HIT_SCALE = 1.5;
