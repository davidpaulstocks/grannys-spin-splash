/** Aim, reticle and crosshair constants (split from config.ts, which re-exports them). Pure numbers: no Phaser import. */

/** Auto-aim snap radius in px, desktop (CLAUDE.md §6.4). Mobile scales this at call sites. */
export const AIM_SNAP_RADIUS = 96;

/**
 * Free aim with a soft snap (2026-11-27). Owner: "when you're aiming at the
 * spinny things, you kind of aim and they seem to just get stuck on one
 * predetermined point of each of the spinners rather than giving you free
 * aim, which makes it harder to hit the treats or hit the barriers, because
 * it's almost like your aim is semi-controlled." The day before he had said
 * aiming at the top row was "hard work", so the help stays but is local:
 * the water goes where the pointer is, and only inside an instrument's
 * capture radius does it snap to that instrument's centre (ring shown).
 * Capture radius = the larger of radius x AIM_CAPTURE_SCALE and
 * radius + AIM_CAPTURE_EXTRA px. Once snapped, it holds until the pointer is
 * AIM_MAGNET_MARGIN beyond the capture radius, so it does not flicker.
 * Kept only a little bigger than the instrument itself (they were 1.6 and 36,
 * which left no free band between two rows of large instruments, where
 * blockers park and treats fly).
 */
export const AIM_CAPTURE_SCALE = 1.2;
export const AIM_CAPTURE_EXTRA = 14;
export const AIM_MAGNET_MARGIN = 28;
/**
 * Free aim (2026-12-07): the water no longer snaps to an instrument's centre and is no longer
 * clamped into the band; it goes where the pointer is. A pointer in an instrument's outer rim
 * (between this share of its radius and its capture radius) is drawn in to this share, so water
 * aimed at the very edge still lands on the body.
 */
export const AIM_BODY_EDGE = 0.85;
/**
 * A finger's snap (Poki's first playtest, 2026-12-07: phone players' water flew past the
 * instruments and they earned a fifth of what mouse players did). Wider than the mouse's ever was:
 * the larger of radius x this and radius + this many px.
 */
export const AIM_TOUCH_CAPTURE_SCALE = 1.5;
export const AIM_TOUCH_CAPTURE_EXTRA = 30;
/**
 * Mouse/trackpad reach assist: the aim point is the pointer pushed away from
 * a pivot at the wall's bottom-centre by this factor, so the top row is
 * reachable without the hand travelling the whole way. 1 turns it off. Touch
 * is always 1:1 (a finger must hit what it touches).
 */
export const AIM_REACH_GAIN = 1.15;
/**
 * The aim cannot leave the band (2026-11-27). Owner, watching children on a
 * trackpad: "they often end up pushing a bit too high". The aim point is
 * clamped into the box around the instruments' centres, grown by this
 * fraction of an instrument's radius, so an overshoot lands on the top row
 * (or the outer column) instead of empty sky. The reach boost was lowered
 * from 1.3 to 1.15 with it: the clamp now absorbs the overshoot, and a big
 * boost only made small hand movements sloppy for little fingers while the
 * top row was already within reach.
 */
export const AIM_BOX_GROW = 0.5;
/** Extra px around a power-up pickup within which aim goes to the pickup instead of the magnet. */
export const AIM_PICKUP_MARGIN = 16;
/** How close a water particle must pass to collect a power-up pickup, px (mirrors PowerUp.ts). */
export const AIM_PICKUP_RADIUS = 22;
/**
 * The Golden Spinner takes the aim like a visitor (2026-11-30; the owner: "your
 * aim snaps to the nearest actual spinner" when going for it): always within
 * its radius plus the pad, and out to the reach while the pointer is not on an
 * instrument's body. Its ring is gold and this thick.
 */
export const AIM_BONUS_PAD = 12;
export const AIM_BONUS_REACH = 90;
export const AIM_BONUS_RING_STROKE = 6;
/** Targeting ring: gap outside the spinner's radius, stroke width, and scale-in time on a new target. */
export const AIM_RING_PADDING = 6;
export const AIM_RING_STROKE = 4;
export const AIM_RING_POP_MS = 100;
/** The ring starts this much larger than its final size when it lands on a new target. */
export const AIM_RING_POP_FROM = 1.4;
/** Reticle at the free aim point (mouse and touch; hidden while snapped): radius and stroke, px. */
export const AIM_RETICLE_RADIUS = 11;
export const AIM_RETICLE_STROKE = 3;
/** The Ink outline around the reticle's Cloud ring, and the centre dot's radius, px. */
export const AIM_RETICLE_OUTLINE = 3;
export const AIM_RETICLE_DOT_RADIUS = 3;
/**
 * The mouse crosshair (2026-12-07, the owner: "quite hard to see where your cursor is"). The OS
 * cursor is hidden while a mouse steers, so this stands in for it the whole time, snapped or not:
 * a ring with four ticks through it, Cloud on a thick Ink outline with a Heat Orange centre, big
 * enough to find at Poki's smallest size (640x360, where 1 logical px is half a screen px).
 */
export const CROSSHAIR_RING_RADIUS = 20;
export const CROSSHAIR_STROKE = 5;
export const CROSSHAIR_OUTLINE = 4;
/** Each tick runs from this far out to this far out from the centre, px. */
export const CROSSHAIR_TICK_FROM = 12;
export const CROSSHAIR_TICK_TO = 34;
export const CROSSHAIR_DOT_RADIUS = 5;
/** Where free-aimed water lands is splashed this often while it flows (ms), so a child sees where it is going. */
export const AIM_LANDING_SPLASH_MS = 130;
/** The landing pulse ring: start radius, how far it grows (x), its stroke and how long it lasts (ms). */
export const AIM_LANDING_RING_RADIUS = 12;
export const AIM_LANDING_RING_GROWTH = 2.6;
export const AIM_LANDING_RING_STROKE = 4;
export const AIM_LANDING_RING_MS = 320;
/** Depth of the reticle: above the wall, below floating text. */
export const AIM_RETICLE_DEPTH = 160;
/** The mouse crosshair is drawn above every effect (glows, rings, droplets, popups), so it is never lost in a Frenzy. */
export const CROSSHAIR_DEPTH = 950;

/** A mouse may aim this far below the band (a single row used to pin it to one line); past it the crosshair stops, so it never rests on the grass. */
export const AIM_BELOW_BAND_PX = 300;
/** Inside an instrument's capture, the water leans this share of the way to its centre (the soft help that keeps the aim free). */
export const AIM_MOUSE_MAGNET = 0.35;
