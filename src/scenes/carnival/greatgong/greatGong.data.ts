/** Every number of the Great Gong (`?verb=carnival`): the rare huge gong that floats across the stage and, struck anywhere, sets the whole screen ringing. */

/** Waves of a round that must have gone by before the first gong of a run (the owner: after wave two). */
export const GG_FIRST_AFTER_WAVES = 2;
/** Once armed, the first gong comes this long after (random in the range), live ms. */
export const GG_FIRST_DELAY_MS: readonly [number, number] = [1200, 3500];
/** The gap from one gong's warning to the next gong's, live ms: one about every 35 to 50 s. */
export const GG_GAP_MS: readonly [number, number] = [35000, 50000];
/** No gong's warning starts in the first ms of a wave (its banner and burst own the stage)... */
export const GG_WAVE_INTRO_MS = 3500;
/** ...nor in the last ms before the boss comes. */
export const GG_BEFORE_BOSS_MS = 13000;
/** The Gong is a rare jackpot: one a lap, in the wave the world's plan gives it (`setpiece/setPieceRules.ts`), never in wave 1, and never within this long of a set piece or a boss, ms. */
export const GG_CLEAR_OF_FEATURE_MS = 20000;
/** A swooper must have left this long before a gong's warning, and none starts while the gong is up. */
export const GG_AFTER_SWOOPER_MS = 800;

/** The warning, ms: the echoing bong on the entry side and the chevron. */
export const GG_WARN_MS = 1500;
/** The crossing's time, seconds (slow: it is a prize, not a dodge). */
export const GG_DURATION_S: readonly [number, number] = [8.5, 10.5];
/** A struck gong drifts on at this share of its speed and fades over this many ms. */
export const GG_AFTER_SPEED = 0.55;
export const GG_FADE_MS = 2600;

/** The gong's size unit R: a share of the playfield's smaller side, between the limits. The whole painted gong in its stand is `GG_PICTURE_H_PER_R` R tall (about 3.5 times a normal target), its disc about 0.66 R across the radius. */
export const GG_R_SHARE = 0.3;
export const GG_R_MIN = 104;
export const GG_R_MAX = 165;
export const GG_PICTURE_H_PER_R = 2.5;
/** The painted picture's shape (512 by 498) and where its disc sits: its radius as a share of the picture's width. */
export const GG_PICTURE_ASPECT = 512 / 498;
export const GG_DISC_R_SHARE = 0.255;
/** The lane is planned for a body this many R in plan radius (the plan's radius times 2.2 is the body's height). */
export const GG_PLAN_SCALE = GG_PICTURE_H_PER_R / 2.2;
/** The hit radius is this share of R (never under the floor): anywhere on the face, and then some. */
export const GG_HIT_SCALE = 0.82;
export const GG_HIT_MIN_R = 110;
/** The aim assist takes this much more. */
export const GG_ASSIST_SCALE = 1.35;
/** The painted picture (cut from the owner's Gemini painting by tools/cut-great-gong.py) and its texture key. */
export const GG_PICTURE = {
  key: 'carn_great_gong',
  path: 'sprites/carnival/great_gong.webp',
} as const;
/** The hittable's id: inside the swooper range so the plain prop assist leaves it to the rails' own entry. */
export const GG_ID = -9899;

/** Pay: the lump, and the growth with the place on the journey. */
export const GG_PAY = 900;
export const GG_PAY_PER_PLACE = 0.04;
/** The shockwave knocks the nearest targets first, at most this many, in a ripple at this speed (px/s, never later than the cap, ms). */
export const GG_KNOCK_MAX = 14;
export const GG_RIPPLE_SPEED = 1500;
export const GG_RIPPLE_MAX_MS = 650;
/** Coins in the rain and the burst. */
export const GG_RAIN_COINS = 70;
export const GG_BURST_COINS = 22;
/** The camera shake (ms, strength) and the screen's flash (peak alpha, ms). */
export const GG_SHAKE_MS = 520;
export const GG_SHAKE = 0.014;
export const GG_FLASH_ALPHA = 0.5;
export const GG_FLASH_MS = 520;
/** The gold shockwave rings: how many, how late each starts, and how long (each swells past the screen's far corner). */
export const GG_RING_STAGGER_MS = 170;
export const GG_RING_COUNT = 3;
export const GG_RING_MS = 1100;
/** The word. */
export const GG_WORD = 'GONG!';
/** How long the strike's word holds the banner, ms. */
export const GG_WORD_MS = 1100;
export const GG_MISS_WORD = 'bwong...';

/** The hum builds from entering (0) to full at this share of the crossing, and eases off past the second. */
export const GG_HUM_FULL_AT = 0.45;
export const GG_HUM_EASE_FROM = 0.8;
