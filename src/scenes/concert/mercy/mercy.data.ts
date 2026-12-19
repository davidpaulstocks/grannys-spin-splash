/**
 * Mercy for slow newcomers (Poki mobile playtest, 2026-12-19: 1 of 10 phones broke the Garden's
 * third padlock, four spent 40 to 130 s in the same wall). The economy was set against a simulated
 * player several times faster than a real first-timer, so the first places lean toward the player
 * who is stuck: income swells the longer nothing is bought, a padlock forgives more missing
 * musicians the longer it waits, and a chair that can nearly be bought is pointed at again.
 */

/** The first this-many places (Garden = place 1) are covered by every rule below. */
export const MERCY_PLACES = 5;
/**
 * Places up to this index (exclusive; places 6 to 10) get a softer mercy (Poki playtests, 2026-12-19:
 * players stall in the Kitchen and Toy Shop as much as in the Garden): the same rules with a lower pay ceiling.
 */
export const MERCY_SOFT_PLACES = 10;
/** The pay ceiling of the soft places. */
export const MERCY_SOFT_MAX = 1.5;

/** No bonus for this long after a purchase (the sim's middling player buys inside it), ms. */
export const MERCY_GRACE_MS = 10_000;
/** The bonus then rises smoothly to `MERCY_MAX` over this long, ms. */
export const MERCY_RAMP_MS = 40_000;
/** The most the pay is multiplied by while nothing is bought. */
export const MERCY_MAX = 2;

/**
 * A place after the Garden opens with the mercy already this far up its ramp (Poki mobile playtest,
 * 2026-12-19: one phone's first padlock in the Kitchen took 30 s, because the pay was back to x1 for
 * the first 10 s of every new place): 0.5 is a x1.5 pay from the first second, ms of the ramp.
 */
export const NEW_PLACE_RAMP_SHARE = 0.5;

/** Model: the slow newcomer needs this long to hold a new place's band once its first padlock forgives one musician from the start, s. */
export const NEW_PLACE_FIRST_S = 5;
/** The same newcomer's hold time for each padlock of a place after the Garden (every padlock forgives one musician from the start), s. */
export const NEW_PLACE_HOLD_S: readonly number[] = [NEW_PLACE_FIRST_S, 8, 12];

/**
 * A new place's FIRST padlock in places 2 to 5 forgives one more musician from the start (Poki
 * playtest, 2026-12-19: newcomers sat 7 to 10 s in the Kitchen with the first padlock out of reach):
 * so a five-musician band needs only three at full speed, in reach within about 6 s of play.
 */
export const NEW_PLACE_FIRST_EXTRA_FORGIVE = 1;
/** The places that get it: index 1 up to (not including) this index. */
export const NEW_PLACE_FIRST_EXTRA_UNTIL = 5;

/** A waiting padlock forgives one more missing musician after each of these waits, ms. */
export const FORGIVE_AFTER_MS: readonly number[] = [10_000, 22_000];
/** The Garden's padlocks always forgive this many musicians (a newcomer cannot hold a whole band at full speed). */
export const FIRST_PLACE_FORGIVE = 1;
/** Forgiveness never passes this share of the seated band (5 seats forgive 2, so 3 must play). */
export const FORGIVE_MAX_SHARE = 0.4;

/** The chair is pointed at again once this share of its price has been held for `NUDGE_AFTER_MS` unbought. */
export const NUDGE_PRICE_SHARE = 0.8;
export const NUDGE_AFTER_MS = 8_000;
/** The nudge's beacon: its ring grows to this share over its pulse, ms. */
export const BEACON_SCALE = 1.45;
export const BEACON_PULSE_MS = 420;
export const BEACON_DEPTH = 205;
export const BEACON_ALPHA = 0.9;
/** The chair's tap area on a finger, px (at least; the buy bar's own minimum is this). */
export const CHAIR_TOUCH_RADIUS = 112;

/** The padlock's charge: one pip per seated musician on an arc above the padlock. */
export const PIP_RADIUS_PX = 7;
export const PIP_ARC_RADIUS_PX = 54;
export const PIP_ARC_SPAN_RAD = 2.2;
export const PIP_MAX = 12;
export const PIP_DEPTH = 206;
export const PIP_DIM_ALPHA = 0.28;
/** A rise in an instrument's speed share bigger than this counts as a hit for the spark. */
export const HIT_RISE_SHARE = 0.015;
/** Sparks fly at most this often, ms, and take this long to reach the padlock. */
export const SPARK_EVERY_MS = 180;
export const SPARK_FLY_MS = 480;
export const SPARK_POOL = 6;

/**
 * The Garden's THIRD padlock (Poki mobile playtest, 2026-12-19: six of ten phones never broke it):
 * it forgives this many missing musicians from the first moment it waits (3 of 5 must play), and
 * it also breaks once at least `seated - forgive` musicians have been playing (medium speed or
 * better) without a break for this long, ms.
 */
export const FIRST_PLACE_THIRD_FORGIVE = 2;
export const SUSTAIN_MS = 3_000;
/** The padlock the rules above are about (0 is the first). */
export const THIRD_PADLOCK = 2;
/** The waiting padlock's charge ring: radius, stroke, fill steps, and the gold halo round a playing instrument. */
export const CHARGE_RING = { radius: 58, stroke: 9, steps: 24, depth: 207 } as const;
export const CHARGE_LOCK_DEPTH = 206;
export const HALO = {
  pad: 10,
  stroke: 6,
  depth: 11,
  goldAlpha: 0.9,
  fullAlpha: 1,
  quietAlpha: 0.95,
  pulseMs: 800,
} as const;
/** The charge ding: the combo accent climbs to this level at most. */
export const DING_MAX_LEVEL = 5;
