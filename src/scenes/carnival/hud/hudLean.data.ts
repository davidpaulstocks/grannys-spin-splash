/**
 * THE LEAN HUD (the owner, 2026-12-28, on his phone: "Is there just too much going on in the HUD?... You
 * don't really know where to aim... there's this icon top middle which flashes up, and there are several of
 * those which are just a bit ambiguous"). An arm, dealt 50/50 a session (`?arm=hud:lean|full` forces it in a
 * test-link build). Lean only shows less: the rules, the pay and every hidden piece's bookkeeping run on.
 * The audit behind each choice is `docs/HUD_AUDIT_2026-12-28.md`. Every number of the arm lives here.
 */

/** The kill switch: false gives every player the full HUD. */
export const HUD_LEAN_ON = true;

/** Whether the arm's own names (`hud/lean/start`, `hud/<arm>-60/start`) are sent: off while the dealt 3D game forces the lean HUD on (the event-name budget, docs/SHIP3D_2026-12-30.md). */
export const HUD_REPORTED = false as boolean;

/** The factor's name in a link. */
export const HUD_FACTOR = 'hud';

/** The share of sessions that play the lean HUD. */
export const HUD_LEAN_SHARE = 0.5;

/** The survival mark (seconds of live play) each arm reports. */
export const HUD_ALIVE_S = 60;

/** The band strip shows at most this many faces, all of friends already freed. */
export const LEAN_STRIP_FACES = 3;

/**
 * The one "do this now" cue: a gold arrow bouncing over the easiest creature once the player has thrown
 * nothing for `idleMs` in a wave. Gone at the next throw.
 */
export const AIM_CUE = {
  idleMs: 3500,
  /** The arrow's size against its drawing, and the air between its tip and the creature, px. */
  scale: { landscape: 0.95, portrait: 1.35 },
  gapPx: 10,
  bouncePx: 12,
  bounceMs: 620,
  fadeMs: 180,
  /** Only a creature this far inside the field's edges is pointed at, px. */
  insetPx: 40,
  /** What makes a creature hard, in px of distance: each hit it needs past the first. */
  perHitPx: 260,
  depth: 60,
} as const;
