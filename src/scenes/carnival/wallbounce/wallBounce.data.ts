/**
 * Side-wall bounces (owner, 2026-12-25: "it's easy for kids to miss and shoot off to one side by
 * mistake, so it makes it feel rewarding"): a bomb heading out through the play field's left or right
 * edge bounces back in, keeping its speed. The ceiling is not a wall. `WALL_BOUNCE_ON` false puts
 * every bomb back to flying off the side as before.
 */

export const WALL_BOUNCE_ON = true;

export const WALL = {
  /** Bounces a plain bomb gets; a bouncer launcher, or the level-up ricochet power, gets `bouncyMax`. */
  plainMax: 1,
  bouncyMax: 2,
  /** The wall stands this far in from the view's edge, px (so the bounce is seen, not cut off). */
  insetPx: 10,
  /** After a bounce a bomb flies on at least this share of the view's width (clamped below), so it reaches the field. */
  carryShare: 0.6,
  carryMinPx: 320,
  carryMaxPx: 700,
  /** A pop by a bomb that has bounced pays this many times its pay (a bank shot)... */
  bankPayMul: 1.25,
  /** ...at most this many times a wave. */
  bankCapPerWave: 6,
  /** The first bounce of a session draws the bomb's way as dots for this long, ms. */
  trailMs: 1200,
  /** Dots in that trail, and their spacing along the way, px. */
  trailDots: 28,
  trailGapPx: 30,
  /** The ping's loudness against a pinball's ding. */
  pingLevel: 0.5,
  /** The spark at the wall and the bank-shot stamp, ms. */
  sparkMs: 260,
  stampMs: 700,
} as const;
