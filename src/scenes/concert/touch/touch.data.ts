/** Every number of the Concert's phone controls (scenes/concert/touch): the thumb stick, the lifted reticle, the hint and the flight read. */

/**
 * Grab-the-gun aiming (ESTIMATES from reports/Shooting game study.md 5b: tune by feel). The thumb
 * drags the aim, relative to where it is, so the finger stays down by the gun and never covers
 * the target: the aim moves GRAB_GAIN px for every px the thumb moves, with no inertia.
 */
export const GRAB_GAIN = 1.15;
/** Movement under this many px in the first GRAB_IGNORE_MS after touch-down is ignored (no jump on pickup). */
export const GRAB_IGNORE_PX = 4;
export const GRAB_IGNORE_MS = 80;
/** How fast the crosshair catches the thumb, per second (about 75 ms to settle: no overshoot, no twitch). */
export const GRAB_EASE_PER_S = 40;
/** A drag longer than this many px counts as having used the grab. */
export const GRAB_USED_PX = 24;
/** The grab zone is the lower share of the screen (the gun stands there). */
export const GRAB_ZONE_SHARE = 0.45;
/** The aim stays inside the wall's box grown by one instrument radius beyond the instruments' edges (centres plus two radii). */
export const WALL_BOX_GROW = 2;
/** The crosshair starts this share of the way down the wall's box. */
export const START_Y_SHARE = 0.5;
/** A tap in the grab zone is a squirt at the current aim for this long, ms. */
export const GRAB_TAP_FIRE_MS = 320;

/** The gun is the hero: a squirt shakes the camera this much (a couple of px) and flashes at the muzzle. */
export const SQUIRT_SHAKE = { ms: 60, intensity: 0.002 } as const;
export const MUZZLE_FLASH = { radius: 26, growth: 2.2, ms: 160 } as const;
/** The soft glow on the gun while it is held. */
export const GRIP_GLOW_ALPHA = 0.45;
/** The rear view stands this much taller on a finger (the gun is the hero). */
export const TOUCH_RIG_BOOST = 1.2;

/** The hands-free arcade turret prototype (variant B): off by default, on with `?turret=1` in a test build. */
export const TURRET_MOUNT_VIEW = false;
/** Its gun's length as a share of the view's height, and where its pivot stands above the bottom edge (share of height). */
export const TURRET_GUN_SHARE = 0.36;
export const TURRET_PIVOT_LIFT_SHARE = 0.17;

/** Before the stick is used, a finger on the wall aims this far above the finger, logical px, so it never hides the target. */
export const FINGER_LIFT_PX = 90;

/** The painted hand: first shows this long after the scene opens, stays this long, rests this long. */
export const HINT_FIRST_MS = 3000;
export const HINT_SHOW_MS = 3600;
export const HINT_REST_MS = 6000;

/** The flight read: the tip sparkle's size, how many streams carry one, and the landing marks. */
export const TIP_SPARKLES = 3;
export const TIP_SIZE = 0.9;
export const TIP_DEPTH = 22;
/** A landing within this many px of a target's edge is a hit. */
export const HIT_SLACK_PX = 14;
/** The least gap between two landing marks of one kind, ms. */
export const LANDING_GAP_MS = 110;
/** The miss ripple: radius, thickness, growth, duration (ms) and alpha. */
export const MISS_RIPPLE = { radius: 14, stroke: 4, growth: 2.4, ms: 480, alpha: 0.7 } as const;
/** The hit tick: a small mint ring on the instrument. */
export const HIT_TICK = { radius: 18, stroke: 4, growth: 1.8, ms: 300, alpha: 0.95 } as const;
export const LANDING_DEPTH = 21;

/** The thumb controls keep this far from the screen's edges, logical px, and the Poki pill (top left) is this big in CSS px. */
export const THUMB_EDGE_PX = 16;
export const POKI_PILL_CSS = { width: 130, height: 95 } as const;
