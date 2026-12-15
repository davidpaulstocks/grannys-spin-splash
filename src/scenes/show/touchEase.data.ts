/**
 * The touch ease (2026-12-15, Poki's fit test of build 14d): on phones and tablets the Kitchen and
 * later shows were far harder than on desktop (Kitchen show completed 42% against 72%, Sir Blowdry
 * soaked 33% against 78%). A finger is slower and less exact than a mouse, so a touch player gets
 * these multipliers from the second place of the journey (index 1) on. The Garden (index 0), the
 * Grand Finale and every mouse player are untouched.
 */

/** The first place index (0 is the Garden) that the ease applies to. */
export const TOUCH_EASE_FROM_PLACE = 1;

export const TOUCH_EASE = {
  /** Both Dry-lings' health (seconds of water to soak) is this share of the plain figure. */
  healthScale: 0.6,
  /** The star's fill is this many times as fast, on top of the journey ramp and `PLAY_EASE`. */
  fillScale: 1.25,
  /** The show clock is this many times as long, on top of the first-show and eased scales. */
  timeScale: 1.2,
} as const;
