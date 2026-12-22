/** Every number of the carnival prototype (`?verb=carnival`): waves, firing, combo, effects. */

/** One wave lasts this long, ms; five make 70 s, then the boss. */
export const WAVE_MS = 14000;
export const WAVES_PER_ROUND = 5;
/** The waves' length; the boss fight follows and ends the round. */
export const ROUND_MS = WAVE_MS * WAVES_PER_ROUND;
/** Each lap of the round after the first is this much harder (speed, spawn rate, health). */
export const LOOP_HARDER = 0.35;
/** The results beat holds this long, then the next, harder round begins by itself. */
export const RESULTS_HOLD_MS = 4200;

/** Targets alive at once: the director's ceiling for wave 1 and for the last wave. */
export const MAX_ALIVE_FIRST = 9;
export const MAX_ALIVE_LAST = 20;
/** Hard cap on live target objects (pooling and frame cost). */
export const TARGET_CAP = 28;
/** Spawn gap, ms: wave 1 and wave 6. */
export const SPAWN_GAP_FIRST_MS = 1050;
export const SPAWN_GAP_LAST_MS = 480;
/** Targets thrown in the instant a wave begins: a base plus one per wave. */
export const WAVE_BURST_BASE = 3;
/** The opening burst of the whole run (action from the first second). */
export const OPENING_BURST = 5;
/** Singing characters on the wall at once (from SINGER_FROM_MS), and the wait before one replaces a lost one. */
export const SINGER_FROM_MS = 15000;
/** Hits that drench a singer (its showpiece), the gold that pays, and how long the pose lasts, ms. */
export const DRENCH_BONUS = 120;
export const DRENCH_POSE_MS = 6500;
/** Singers at the showpiece needed for the whole band to play the tune. */
export const SINGERS_FOR_TUNE = 3;
export const INSTRUMENT_SLOTS = 3;
export const INSTRUMENT_RESPAWN_MS = 1500;
/** Fillers are thinned (gap multiplied) and limited while the boss is on the wall. */
export const BOSS_FILLER_GAP_SCALE = 2.4;
export const BOSS_FILLER_MAX = 5;

/** Firing: ms between bolts while held, bolt speed px/s, bolt's own radius px. */
export const FIRE_INTERVAL_MS = 85;
export const BOLT_SPEED = 2600;
export const BOLT_RADIUS = 16;
/** A bolt travels this far past the aim point, px, then splashes where it lands. */
export const BOLT_OVERSHOOT = 70;
export const BOLT_CAP = 40;
/** Fingers are less exact: every target's hit circle is this much bigger on touch. */
export const TOUCH_HIT_SCALE = 1.25;
/** The smallest hit radius any target has, px. */
export const MIN_HIT_RADIUS = 34;
/** A target's hit circle is this share of its drawn size. */
export const HIT_SHARE = 0.42;

/** Hit feeling. */
export const SQUASH_AMOUNT = 0.32;
export const SQUASH_DECAY_PER_S = 9;
export const FLASH_MS = 40;
export const KNOCK_PX = 16;
export const HITSTOP_KILL_MS = 70;
export const HITSTOP_BIG_MS = 110;
export const HITSTOP_HIT_MS = 22;
/** Stream hits may only freeze the world this often, ms, so a held stream does not stutter. */
export const HITSTOP_MIN_GAP_MS = 130;
export const KICK_SHAKE_MS = 70;
export const KICK_SHAKE = 0.0032;
export const KICK_SHAKE_BIG = 0.007;
export const DYING_MS = 220;

/** The chain of hits: it breaks after this long without a hit. */
export const COMBO_WINDOW_MS = 1400;
/** The gold multiplier rises by this much every this many chain hits, and stops at the cap. */
export const COMBO_MULT_STEP = 0.5;
export const COMBO_MULT_EVERY = 5;
export const COMBO_MULT_MAX = 4;
/** Chain lengths that shout a word. */
export const COMBO_WORDS: readonly { readonly at: number; readonly word: string }[] = [
  { at: 5, word: 'NICE!' },
  { at: 10, word: 'WOW!' },
  { at: 20, word: 'SPLASHTASTIC!' },
  { at: 35, word: 'UNSTOPPABLE!' },
];

/** The band grows with the chain: one seat joins per this many chain hits, and decays slowly. */
export const BAND_SEATS = 8;
export const BAND_HITS_PER_SEAT = 3;
export const BAND_FALL_PER_S = 0.35;
export const BAND_RISE_PER_HIT = 0.9;

/** Gold: what a thief takes (a share of the counter, with a floor), and the extra a baddie pays. */
export const THIEF_SHARE = 0.1;
export const THIEF_MIN_STEAL = 40;
export const BADDIE_BONUS = 1.6;
/** A thief that escapes loses its loot for good; one shot returns it with this bonus. */
export const THIEF_RETURN_BONUS = 1.5;

/** Particles. */
export const DROPLET_CAP = 110;
export const RING_CAP = 14;
export const COIN_CAP = 46;
export const TEXT_CAP = 12;
export const KILL_DROPLETS = 14;
export const HIT_DROPLETS = 4;
/** Coin pops by gold paid: one coin per this much, between 1 and the cap. */
export const GOLD_PER_COIN = 25;
export const COINS_PER_POP_MAX = 8;

/** The hand shows for the very first seconds, or until the first shot, once. */
export const HAND_FADE_MS = 400;
export const FIRST_SHOT_GRACE_MS = 9000;

/** Layout. */
export const PORTRAIT_SIZE_SCALE = 0.72;
/** Targets are kept above this strip at the bottom (the blaster stands in it), px. */
export const BOTTOM_STRIP_PX = 150;
export const TOP_STRIP_PX = 70;
export const OFFSCREEN_MARGIN_PX = 140;

/** The wave director never leaves a half-second without something on the wall. */
export const MIN_ALIVE_IDLE = 3;
