/** Every number of the swoopers (`?verb=carnival`): the occasional big painted instrument that swoops across the stage and must be spun to full before it leaves. */

/** First swoop: live play, ms, before the first one is due (the opening wave is 14 s; the first comes about 10 s after it). */
export const SWOOP_FIRST_MS = 24000;
/** Gap from one swoop's warning to the next's: a random value in this range, ms (about 19 s a swoop on average). */
export const SWOOP_GAP_MS: readonly [number, number] = [14000, 24000];
/** From this place on the journey a second swooper may follow the first. */
export const SECOND_FROM_PLACE = 8;
export const SECOND_CHANCE = 0.2;
export const SECOND_DELAY_MS = 1400;
/** Never on screen more than this many at once. */
export const SWOOP_MAX_ALIVE = 2;

/** The warning before a swoop (arrow and glint at the entry edge, the instrument's swell), ms. */
export const WARN_MS = 1200;
/** A swooper's whole crossing, seconds: between these at the first place, then faster up to the last. */
export const DURATION_S: readonly [number, number] = [3.0, 4.2];
export const DURATION_LAST_SCALE = 0.72;
/** Places on the journey (the index of the last place). */
export const LAST_PLACE_INDEX = 24;

/** Hit radius (the character is drawn `CHAR_HEIGHT_PER_R` times it tall): a share of the playfield's smaller side, capped (a character about 2.65 times the old rail instrument's size at 1280x720). */
export const SWOOP_R_SHARE = 0.27;
/** A swoop keeps this share of each keep-clear zone's radius, plus this share of its own, clear (the zones are generous: a swooper may brush their edges). */
export const ZONE_SHRINK = 0.3;
export const DISC_CLEAR = 0.2;
/** The character's height as a multiple of the hit radius, and how wide it may be (a share of its height). */
export const CHAR_HEIGHT_PER_R = 2.2;
export const CHAR_MAX_WIDTH_SHARE = 1.25;
export const SWOOP_R_MAX = 150;
export const SWOOP_R_MIN = 96;
/** The hit radius is this share of the disc (at least `HIT_MIN_R` px), and the aim assist takes this much more. */
export const HIT_SCALE = 1;
export const HIT_MIN_R = 84;
export const ASSIST_SCALE = 1.2;

/** Play runs 0 to 100, full is 80. In play each splash counts toward the hit cap (`hitcap/`) and the play shown never fades; the fade numbers are the old rule's, kept for its tests. */
export const FULL_PLAY = 80;
export const MAX_PLAY = 100;
export const PLAY_DECAY_PER_S = 5;
/** Hits to full: 2 at the first places, 3 from this place on the journey, 4 from the next. */
export const HITS_3_FROM = 3;
export const HITS_4_FROM = 12;

/** A hit pays by its speed (slow 1, medium 2, full 4 times the old rail base); a full solo pays the bonus, which grows with the place. */
export const WIN_PAY = 360;
export const WIN_PAY_PER_PLACE = 0.04;
/** The payoff: coins in the shower, confetti, extra chain hits, how long the exit flourish runs and how fast. */
export const WIN_RAIN_COINS = 36;
export const WIN_CONFETTI = 40;
export const WIN_CHAIN_HITS = 3;
export const WIN_CHAIN_GAP_MS = 110;
/** A miss: from here along the path it sulks (grey again, drooping), and says its word. */
export const MISS_SULK_FROM = 0.78;
export const MISS_WORD = 'hmph...';

/** Path shapes: the places on the journey each is first allowed from. */
export const KIND_FROM_PLACE = {
  sine: 0,
  dive: 0,
  pendulum: 2,
  zigzag: 5,
  loop: 9,
} as const;
/** Where the crossing's centre line may sit and how far a wave swings, as shares of the playfield's height. */
export const LANE_BOTTOM = 0.72;
export const AMP_FIRST = 0.14;
export const AMP_LAST = 0.26;
export const CYCLES_FIRST = 1.5;
export const CYCLES_LAST = 2.75;
/** The loop's circle: radius as a share of the playfield's height, never under this many px. */
export const LOOP_R_SHARE = 0.12;
export const LOOP_R_MIN = 60;
/** An instrument starts and ends this many radii beyond the screen's edge. */
export const OFF_EDGE = 1.25;
/** Tries at finding a lane that keeps clear of the cage, the Gong and the blaster. */
export const LANE_TRIES = 10;

/** Ids of the swoopers' hittables (all below this, so the assist can tell them from other props). */
export const SWOOP_ID_BASE = -9000;
export const SWOOP_ID_SPAN = 900;
/** Where the blaster fires from when the scene has no rig yet (the assist leads the target to here). */
export const MUZZLE_BELOW_BOTTOM = 40;
/** The character's feet stay this far above the blaster's muzzle, px. */
export const MUZZLE_CLEAR = 50;

/** The trail: gold dots left behind. */
export const TRAIL_DOTS = 7;
export const TRAIL_GAP_PX = 34;

/** A swooper is hittable once its centre is this many radii inside the screen's edge (so none can be hit while it is off screen). */
export const HITTABLE_INSET = -0.3;

/** How many characters a place loads for its swoopers (more means more variety). */
export const SWOOP_CAST_COUNT = 8;
/** The cast steps through the 25 bandleaders this far apart (coprime with 25, so none repeats and the place's own is never in it). */
export const CAST_STEP = 3;

/** Each character's own funny motion, picked at random per swoop. */
export const MOTIONS = ['roll', 'flap', 'cartwheel', 'dance', 'wobble'] as const;
/** The motion's strength rises from this share (sulking) to 1 (full solo) with how well it plays. */
export const MOTION_MIN = 0.3;
/** It turns to colour at this play level. */
export const COLOUR_AT = 24;
