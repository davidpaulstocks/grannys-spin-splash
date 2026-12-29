/** Every number of the carnival prototype (`?verb=carnival`): waves, firing, combo, effects. */

import { SWARM, SWARM_ON } from './waves/swarm.data';

/** A wave's nominal length, ms (the economy model's); a real wave ends when its things are cleared (`waves/`). */
export const WAVE_MS = 14000;
export const WAVES_PER_ROUND = 5;
/** The waves' length; the boss fight follows and ends the round. */
export const ROUND_MS = WAVE_MS * WAVES_PER_ROUND;
/** Each lap of the round after the first is this much harder (speed, spawn rate, health). */
export const LOOP_HARDER = 0.35;
/** The results beat holds this long, then the next, harder round begins by itself. */
export const RESULTS_HOLD_MS = 4200;

/**
 * The Piggy Zeppelin used to float across every round, in wave 3, this far into its run, ms. It is now one
 * of the big bonus moments that take turns by world (`bigmoment/`); a wave's stragglers are still not washed
 * away before this point of its run.
 */
export const SUB_BOSS_AT_MS = 4500;

/** Targets alive at once: the director's ceiling for wave 1 and for the last wave. */
export const MAX_ALIVE_FIRST = SWARM_ON ? SWARM.maxAliveFirst : 9;
export const MAX_ALIVE_LAST = 22;
/** Hard cap on live target objects (pooling and frame cost). */
export const TARGET_CAP = 28;
/** Spawn gap, ms: wave 1 and wave 6. */
export const SPAWN_GAP_FIRST_MS = 950;
export const SPAWN_GAP_LAST_MS = 380;
/** Targets thrown in the instant a wave begins: a base plus one per wave. */
export const WAVE_BURST_BASE = 4;
/** The opening burst of the whole run (action from the first second). */
export const OPENING_BURST = 3;
/** Singing characters on the wall at once (from SINGER_FROM_MS), and the wait before one replaces a lost one. */
export const SINGER_FROM_MS = 15000;
/** The gold a drenched singer pays (it then leaves the stage at once: `impact/singerSendOff.ts`). */
export const DRENCH_BONUS = 120;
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
/** A target's hit circle is this share of its drawn size (0.42 before free aim: the drawn body reaches 0.5, so its outer rim was a visible hit that missed). */
export const HIT_SHARE = 0.48;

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

/** Gold: what a thief takes (a share of the counter, with a floor), and the extra a baddie pays. */
export const THIEF_SHARE = 0.1;
export const THIEF_MIN_STEAL = 40;
/** A thief grabs only if it is still there (unsplashed) this long after it arrives, ms: bad things happen only when ignored. */
export const THIEF_GRAB_DELAY_MS = 2200;
export const BADDIE_BONUS = 1.6;
/** A thief that escapes loses its loot for good; one shot returns it with this bonus. */
export const THIEF_RETURN_BONUS = 1.5;

/** Particles. */
export const DROPLET_CAP = 110;
export const RING_CAP = 14;
export const COIN_CAP = 46;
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
/** The field's bottom: the play-area line, where the blaster's band begins (`playArea.ts`). */
export { playBottom } from './playArea';
export const OFFSCREEN_MARGIN_PX = 140;

/** The wave director never leaves a half-second without something on the wall. */
export const MIN_ALIVE_IDLE = 3;

/**
 * The cage. Padlocks 0 and 1 break by themselves when the wave that earns them is cleared (the owner,
 * 2026-12-23: shooting the corner cage was confusing, since most of the time it could not be hit); the
 * last lock is the climax after the boss, which one hit on the cage frees. Every number the cage rules read.
 */
export const CAGE = {
  /** Progress thresholds (indexes into LOCK_THRESHOLDS) that light locks 0 and 1; lock 2 is the climax after the boss. */
  milestoneLocks: 2,
  /** A padlock earned by a wave's clear pops this long after the clear, ms: just after the wave's wash, so it reads as cause and effect. */
  autoBreakMs: 800,
  /** How hard the cage rattles as that padlock is about to pop, px at its peak. */
  autoRattlePx: 6,
  /** One hit on the final lock frees the creature; with no hit it frees itself after `finalAutoMs`. */
  finalHitFill: 1,
  finalTapFill: 1,
  finalAutoMs: 2500,
  /** The fat hit-box of the final cage, as a multiple of its size. */
  finalHitGrow: 1.3,
  /** The final lock is drawn this much bigger than the others. */
  finalLockBoost: 1.6,
  /** After this long without a hit the final fill leaks away, per second. */
  finalIdleMs: 500,
  finalDecayPerS: 0.1,
  /** The final lock's hit radius (its ring is drawn to it), and the aim's extra reach toward the final cage. */
  lockHitRadius: 95,
  finalAssistPad: 140,
  /** Crack stages of the final cage (the bars chip a stage at a time). */
  crackStages: 6,
  /** The final climax: how long the damage beat, the burst and the whole finish take, ms. */
  damageMs: 1500,
  burstMs: 3600,
  /** Heartbeat gap at an empty ring and at a full one, ms. */
  heartSlowMs: 900,
  heartFastMs: 330,
  /** Camera push on the cage and the dark round it (0 to 1). */
  pushZoom: 1.15,
  /** The cage's depth while it steps forward (a padlock about to pop, the singer calling). */
  spotDepth: 40,
  dimAlpha: 0.7,
  /** Slow-motion and hit-stop on a padlock's crack and on the final burst, ms. */
  crackStopMs: 130,
  burstStopMs: 200,
  burstSlowMs: 1300,
  /** The final ring's line width, and the lit final lock's pulse. */
  ringWidth: 12,
  pulseHz: 2.4,
  /** The drawn padlock hangs looser for each lock broken: tilt and swing (degrees), swing rate, drop (share of the cage's height). */
  looseTiltDeg: 9,
  looseSwingDeg: 3,
  looseSwingHz: 0.7,
  looseDrop: 0.025,
} as const;

/**
 * Sideways pays this share of upright for the same play. Measured with a child-paced bot (a shot every
 * 0.85 s, 75% on target, 45 s, four runs a size): sideways at about 5,200 coins unscaled against about
 * 2,000 to 2,300 upright, so 0.4 (the QA's single boss-time sample read 4x; the runs vary a lot).
 */
export const LANDSCAPE_PAY = 0.4;
