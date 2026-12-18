/** Granny, gun and water particle constants (split from config.ts, which re-exports them). Pure numbers: no Phaser import. */

/** Granny's on-screen size (CLAUDE.md §8.1 sprite art, wired Sprint 3). */
export const GRANNY_WIDTH = 96;
/**
 * How tall Granny stands, in logical px (her sprite is scaled to exactly
 * this — `Granny._fitToHeight`). 216 is 30% of the 720 canvas, above §5.8's
 * "~12% of vertical real estate", which was written before any art existed
 * and reads far too small once she is an illustrated character rather than
 * a placeholder rectangle (direct user feedback, 2026-09-12: "she just
 * looks really small").
 *
 * Raised 160 → 216 together with GRANNY_Y_FROM_BOTTOM below. The two
 * compound: at 160 tall sitting at y 624 her feet landed at 704, which is
 * 56px BELOW the water bar's top edge — a third of her was hidden behind
 * the HUD, so she only ever read as ~104px. Un-hiding her and scaling up
 * together roughly doubles her on-screen presence (104 → 216), which is
 * what the feedback was actually asking for.
 *
 * She is drawn in front of the spinner wall and will overlap its bottom row
 * in the centre column on some worlds. That matches the reference prototype,
 * where the same overlap exists, and she is narrow (~111px) against a
 * 1060px-wide wall. Since she no longer walks, the overlap is fixed rather
 * than transient — worth a look if a bottom-centre spinner ever reads as
 * hard to see, though auto-aim snaps to it regardless.
 */
export const GRANNY_HEIGHT = 216;
/**
 * Vertical gap between the bottom edge and Granny's centre. Chosen so her
 * FEET (centre + GRANNY_HEIGHT/2) land just above the water bar's top edge
 * rather than 56px behind it — see GRANNY_HEIGHT. 184 puts her feet at 644
 * against a bar top of 648.
 */
export const GRANNY_Y_FROM_BOTTOM = 184;
/** Idle breath cycle duration, ms — one full scale-up-and-back (CLAUDE.md §5.6: "scale 1.0 ↔ 1.02"). */
export const GRANNY_BREATH_CYCLE_MS = 2000;
export const GRANNY_BREATH_SCALE = 1.02;

/**
 * Gun's longest on-screen dimension, px — its one picture (turned in code to
 * face the aim) targets roughly this size. Scaled with GRANNY_HEIGHT (160 → 216) by
 * the same 1.35x so the gun stays in proportion to the hands holding it.
 */
export const GUN_LENGTH_PX = 148;

/**
 * Water particle arc physics — from the reference prototype's `_spawnWater`,
 * **rescaled into this game's larger coordinate space** (2026-09-12).
 *
 * The prototype runs on a 960x540 canvas; this game runs on 1280x720, which
 * is 4/3 larger in both axes (§3 rule 1). Its speed (650) and gravity (90)
 * were originally copied across verbatim, so water crossed a 33% wider wall
 * at the prototype's speed while every spinner decay rate stayed byte-for-byte
 * identical — silently making the whole game harder than the version that was
 * actually playtested, and measurably contributing to Splash Frenzy being
 * unreachable (see BACKLOG.md's balance note). A bot firing continuously for a
 * full round could hold only 4 of Garden's 12 spinners at FULL at once.
 *
 * Scaling both by 4/3 restores the prototype's *geometry*: for a trajectory to
 * stay the same shape when positions scale by k, velocity and acceleration
 * both scale by k, and flight duration is unchanged. Particle lifetime derives
 * from speed (`WaterParticle._lifeSeconds`), so it follows automatically.
 */
const PROTOTYPE_SCALE = 4 / 3;
/**
 * 2026-11-26: speed raised 1.6x (867 -> 1387 px/s). Owner: "The actual
 * gameplay of aiming isn't very fun. As you move your finger around on the
 * cursor it just doesn't feel very good. It's quite hard work to reach the
 * spinners at the top." The water took about half a second to reach the top
 * row, so it lagged the hand. Gravity is scaled by the square of the same
 * factor: droop is g*t^2/2 and flight time shrinks by 1.6, so this keeps the
 * same gentle sag as before rather than a dead-straight line.
 */
const WATER_SPEED_BOOST = 1.6;
export const WATER_PARTICLE_SPEED = Math.round(650 * PROTOTYPE_SCALE * WATER_SPEED_BOOST);
export const WATER_PARTICLE_GRAVITY = Math.round(
  90 * PROTOTYPE_SCALE * WATER_SPEED_BOOST * WATER_SPEED_BOOST,
);
export const WATER_PARTICLE_RADIUS = 5;
export const WATER_PARTICLE_MAX_POOL = 160;
/** Random horizontal wobble added to each shot's direction, in radians. */
export const WATER_PARTICLE_WOBBLE = 0.04;
/** Super Soaker power-up: horizontal shear on its two extra side streams (prototype: `wobbleExtra`, ±0.12). */
export const SOAKER_EXTRA_WOBBLE = 0.12;
