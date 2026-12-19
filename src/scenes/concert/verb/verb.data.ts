/** Every number of the blast's feel in the Concert (verb/): hit-stop, droplets, the beat window, pressure, near misses. */

/** A hit holds the instrument's blades still for this long, ms (that instrument alone, never the show). */
export const HIT_STOP_MS = 50;
/** One instrument shows its full hit feedback at most this often, ms (a stream lands many drops a second). */
export const FX_COOLDOWN_MS = 150;
/** Droplets thrown by a hit, and on a phone. */
export const DROPLETS = 8;
export const DROPLETS_LOW = 4;
/** A droplet's size (px), how far it flies (px) and its life (ms). */
export const DROPLET = { size: 4, reach: 46, fall: 18, ms: 380 } as const;
/** The ring a hit throws round the instrument: radius as a share of the instrument's, growth, stroke, life. */
export const HIT_RING = { share: 0.9, growth: 1.9, stroke: 5, ms: 300 } as const;
/** The camera's nudge toward a hit, px, and how long it takes to go and come back, ms. */
export const NUDGE = { px: 2.5, ms: 70 } as const;
/** Haptics on a finger: ms of buzz, and the least gap between buzzes, ms. */
export const HAPTIC_MS = 9;
export const HAPTIC_GAP_MS = 70;
/** A press this close to a beat (ms) is on the beat; the PERFECT ring and the double fill follow. */
export const BEAT_WINDOW_MS = 90;
/** Extra fill, as a share of one blast, for an on-the-beat press, a bullseye and a moving target. */
export const PERFECT_EXTRA = 1;
export const BULLSEYE_EXTRA = 0.5;
export const MOVING_EXTRA = 0.5;
/** A hit this close to an instrument's centre (in radii) is a bullseye. */
export const BULLSEYE_SHARE = 0.3;
/** An instrument that moves this fast (px a second) is a moving target; the words repeat at most this often, ms. */
export const MOVING_PX_PER_S = 60;
export const MOVING_WORD_GAP_MS = 2400;
/** No NICE SHOT word this long (ms) after a chain word, which would print on top of it. */
export const CHAIN_WORD_QUIET_MS = 1600;
/** At the chain of this length the groove jumps a level, at most this often, ms. */
export const GROOVE_CHAIN = 8;
export const GROOVE_GAP_MS = 15_000;
/** Chain links that pay in each minute in the Concert (the economy is set against this). */
export const CONCERT_CHAIN_PAY_PER_MIN = 8;
/** The chain words' tiers, for the accent a word plays (1 at NICE, up to 4 at SPLASH-TASTIC). */
export const CHAIN_TIERS: readonly number[] = [3, 5, 8, 12];

/** Holding the trigger builds pressure: one press for every this many ms held. */
export const HOLD_PRESS_MS = 240;
/** Pressure's width on the jet: idle is exactly 1 (never weaker); this much more at full pressure, and in a MAX surge. */
export const PRESSURE_JET = { full: 0.5, surge: 0.9 } as const;
/** The blaster's shake while pressure is up, px at full pressure. */
export const PRESSURE_SHAKE_PX = 2.5;
/** The shake starts above this pressure and repeats this often, ms. */
export const SHAKE_FROM = 0.4;
export const SHAKE_GAP_MS = 90;

/** Aim within this many px outside an instrument's edge is a near miss: a sparkle, at most this often, ms. */
export const NEAR_MISS_PX = 40;
export const NEAR_MISS_GAP_MS = 650;
/** A first-ever player's aim help is this much wider, so a near miss pulls in a little. */
export const FIRST_AIM_PULL = 1.3;
/** The lock ring pops when the aim comes onto an instrument: start scale, ms. */
export const LOCK_RING = { from: 1.5, ms: 160, stroke: 4 } as const;
