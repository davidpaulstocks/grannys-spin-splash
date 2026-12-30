/**
 * HUD truth (docs/WP6_HUD_2026-12-30.md; docs/FABLE_ASSESSMENT_2026-12-30.md WP6): three small things the lean HUD had
 * hidden or hurt, each with its own kill switch (a constant, and `?<param>=0` in a test-link build), and a mute toggle.
 * Every number lives here.
 */

/** A coin total under the hearts: one number that counts up as coins land. */
export const LEAN_GOLD_ON = true;
export const LEAN_GOLD_PARAM = 'leangold';

/** The level as a thin ring round the launcher's pouch, in place of the hidden bar. */
export const LEVEL_RING_ON = true;
export const LEVEL_RING_PARAM = 'levelring';

/** A miss takes one off the chain and does not clear it. */
export const MISS_ONE_ON = true;
export const MISS_ONE_PARAM = 'missone';

/** A mute toggle on the pause card. */
export const PAUSE_MUTE_ON = true;
export const PAUSE_MUTE_PARAM = 'pausemute';

export const LEAN_GOLD = {
  depth: 70,
  /** Air under the hearts' row, px. */
  gapPx: 6,
  /** The coin picture's size against its baked size, and the air between it and the number, px. */
  coinScale: { landscape: 1.15, portrait: 1.3 },
  coinGapPx: 8,
  /** How fast the shown number catches the real one, a share of the gap a second, with a floor so the last units land. */
  easePerS: 7,
  minPerS: 60,
  /** The number pops this much bigger when coins land, easing back over `popMs`. */
  pop: 0.22,
  popMs: 220,
} as const;

export const LEVEL_RING = {
  depth: 47,
  /**
   * The ring's radius round the pouch and its stroke, logical px. The launcher is drawn by the 3D layer, which sits
   * above everything Phaser draws, so a ring hugging the pouch is hidden behind the shark: it is wide enough to
   * clear the launcher's arms, and its top half is what shows. The fill starts at nine o'clock and runs over the top.
   */
  radiusPx: { landscape: 135, portrait: 150 },
  strokePx: 9,
  /** Steps the fill is drawn in: one baked picture each (twelve, to keep the baked memory small). */
  steps: 12,
  /** The track and fill colours (hex), and the ready colour once a level is owed. */
  trackAlpha: 0.32,
  fillAlpha: 0.95,
  /** The ring fades in and out at this rate, a share a second. */
  fadePerS: 5,
  /** A level-up: the burst ring's growth, its life ms, and the ring's own pop. */
  burstScale: 1.3,
  burstMs: 520,
  popScale: 1.18,
  popMs: 260,
  /** How quickly the shown fill catches the real one, a share a second. */
  easePerS: 3,
} as const;

/** What a miss takes off a chain. */
export const MISS_TAKES = 1;
