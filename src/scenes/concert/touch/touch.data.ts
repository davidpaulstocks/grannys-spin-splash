/** Every number of the Concert's phone controls (scenes/concert/touch): the thumb stick, the lifted reticle, the hint and the flight read. */

/**
 * Grab-the-gun aiming (ESTIMATES from reports/Shooting game study.md 5b: tune by feel). The thumb
 * drags the aim, relative to where it is, so the finger stays down by the gun and never covers
 * the target: the aim moves GRAB_GAIN px for every px the thumb moves, with no inertia.
 */
export const GRAB_GAIN = 1.8;
/**
 * The gain follows the thumb's speed (px per ms): a slow drag is precise (GRAB_GAIN_SLOW), a fast
 * flick travels further (GRAB_GAIN_FAST), blended linearly between the two speeds. At a normal
 * drag (about 0.6 px/ms) it is close to GRAB_GAIN.
 */
export const GRAB_GAIN_SLOW = 1.35;
export const GRAB_GAIN_FAST = 2.7;
export const GRAB_SPEED_SLOW = 0.15;
export const GRAB_SPEED_FAST = 1.6;
/** The shortest time a move event is taken to span when reading speed, ms (events can arrive back to back). */
export const GRAB_MIN_DT_MS = 8;
/** Movement under this many px in the first GRAB_IGNORE_MS after touch-down is ignored (no jump on pickup). */
export const GRAB_IGNORE_PX = 4;
export const GRAB_IGNORE_MS = 80;
/** The crosshair is a critically damped spring on the goal: omega 55 per second settles in about 75 ms with no overshoot. */
export const SPRING_OMEGA = 55;
/** The longest step the spring takes in one go, ms (a long frame is split, never integrated blind). */
export const SPRING_MAX_STEP_MS = 50;

/**
 * Assist: travelling toward an instrument pulls the crosshair gently onto it, so going from one
 * target to the next lands cleanly. It never takes over: a fast flick is not pulled, and the pull
 * holds ASSIST_STICKY_MS after the last time it chose that instrument.
 */
export const ASSIST_REACH_PX = 150;
export const ASSIST_PULL = 0.45;
export const ASSIST_STICKY_MS = 250;
/** Within this many radii of an instrument the pull settles the crosshair onto it from any direction (an overshoot is brought back). */
export const ASSIST_SETTLE_SCALE = 2.4;
/** The instrument must lie within this cosine of the direction of travel (0.35 is about 70 degrees). */
export const ASSIST_CONE_COS = 0.35;
/** The thumb's speed (px per ms) at which the pull has faded to nothing. */
export const ASSIST_FADE_SPEED = 1.2;
/** The speed reading decays with this time constant, ms, once the thumb slows. */
export const SPEED_DECAY_MS = 120;
/** A thumb moving slower than this px per ms has no direction of travel. */
export const TRAVEL_MIN_SPEED = 0.05;
/** A drag longer than this many px counts as having used the grab. */
export const GRAB_USED_PX = 24;
/** The grab zone is the lower share of the screen (the gun stands there). */
export const GRAB_ZONE_SHARE = 0.45;
/** The aim stays inside the wall's box grown by one instrument radius beyond the instruments' edges (centres plus two radii). */
export const WALL_BOX_GROW = 2;
/** The crosshair starts this share of the way down the wall's box. */
export const START_Y_SHARE = 0.5;
/** The grab ring and the gun's glow stand this far above the bottom edge. */
export const GRIP_LIFT_PX = 150;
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

/**
 * The coach (touch/TouchCoach.ts): from this long after the scene opens a painted hand shows how
 * to drag the gun, then press FIRE; a touch stops it, and it comes back once after this long idle.
 */
export const COACH_START_MS = 700;
export const COACH_IDLE_RETURN_MS = 8000;
/** The most times a touch may interrupt the coach before it stays away. */
export const COACH_MAX_INTERRUPTS = 2;
/** One round of the coach, ms: rest at the gun, drag out, hold and squirt, drag back, then the FIRE press. */
export const COACH_BEATS = {
  rest: 500,
  out: 900,
  hold: 700,
  back: 800,
  toFire: 500,
  press: 900,
} as const;
/** The grab ring around the gun: radius, faint alpha for the whole session, bright alpha while the coach shows. */
export const GRAB_RING = {
  radius: 74,
  stroke: 5,
  arrow: 16,
  alpha: 0.25,
  brightAlpha: 0.85,
  pulseMs: 800,
} as const;
/** The hand: its scale, and its depth above the buy bar. */
export const COACH_HAND_SCALE = 1.2;
export const COACH_DEPTH = 241;
