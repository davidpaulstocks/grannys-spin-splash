/**
 * SHOOTERS (the owner, 2026-12-25: "enemies other than the boss who are shooting things at you... you
 * better either hit the enemy or hit the projectiles, or they're going to hit you and take a life").
 * Some of the ordinary creatures in a wave are angry: they wear a red glow and an angry badge, aim a
 * red line at Granny, then throw an angry bomb that floats down at her. Pop the creature while it
 * aims and the throw is cancelled; pop the bomb and it splatters; let it land and a heart goes.
 * Every number lives here.
 */

/** The kill switch: false and no creature ever shoots (no marks, no bombs). */
export const SHOOTERS_ON = true;

/** How angry creatures behave in one stretch of the journey. */
export interface ShooterTier {
  /** The last world number (1-based) this row covers. */
  readonly upTo: number;
  /** The share of a wave's creatures that are angry (0 to 1). */
  readonly share: number;
  /** Creatures aiming or with a bomb in the air at once, at most. */
  readonly maxAttacking: number;
  /** Seconds between one attack starting and the next, least and most (a seeded draw each time). */
  readonly gapMinS: number;
  readonly gapMaxS: number;
  /** Seconds the creature aims (the red line grows) before it throws. */
  readonly telegraphS: number;
  /** Seconds from leaving the creature to reaching Granny's hands. */
  readonly flightS: number;
  /** Hearts angry creatures may take in one world before they stop throwing (Infinity: no cap). */
  readonly maxHits: number;
}

/**
 * Gentle in the Garden (one at a time, a long aim, a slow float, at most two hearts and never the
 * last: the jeopardy keeps world one's last heart), harder a notch at a time along the journey.
 */
export const SHOOTER_TIERS: readonly ShooterTier[] = [
  {
    upTo: 1,
    share: 0.25,
    maxAttacking: 1,
    gapMinS: 7,
    gapMaxS: 9,
    telegraphS: 1.4,
    flightS: 3.2,
    maxHits: 2,
  },
  {
    upTo: 2,
    share: 0.25,
    maxAttacking: 1,
    gapMinS: 5.5,
    gapMaxS: 7.5,
    telegraphS: 1.3,
    flightS: 2.9,
    maxHits: Infinity,
  },
  {
    upTo: 3,
    share: 0.28,
    maxAttacking: 2,
    gapMinS: 5,
    gapMaxS: 7,
    telegraphS: 1.25,
    flightS: 2.7,
    maxHits: Infinity,
  },
  {
    upTo: 8,
    share: 0.3,
    maxAttacking: 2,
    gapMinS: 4.5,
    gapMaxS: 6.5,
    telegraphS: 1.15,
    flightS: 2.5,
    maxHits: Infinity,
  },
  {
    upTo: 16,
    share: 0.33,
    maxAttacking: 2,
    gapMinS: 4,
    gapMaxS: 6,
    telegraphS: 1.05,
    flightS: 2.35,
    maxHits: Infinity,
  },
  {
    upTo: 25,
    share: 0.35,
    maxAttacking: 3,
    gapMinS: 3.5,
    gapMaxS: 5.5,
    telegraphS: 1.0,
    flightS: 2.2,
    maxHits: Infinity,
  },
];

/** In the Garden the first angry creature comes in this wave (its wave one is never angry). */
export const FIRST_WAVE_GARDEN = 2;
/** A first-ever player (the FIRST TEN SECONDS opening ran this session) meets them a wave later. */
export const FIRST_WAVE_GARDEN_NEWCOMER = 3;
/** From world two the first wave may have them. */
export const FIRST_WAVE_LATER = 1;
/** No attack before a wave's run has gone on this long, s. */
export const WAVE_SETTLE_S = 2;
/** The first attack of a wave comes this soon once attacks are allowed, s. */
export const FIRST_GAP_S = 1.2;
/** Under the jeopardy's gentle mode the gap is this many times as long. */
export const GENTLE_GAP_SCALE = 1.8;
/** One creature attacks again no sooner than this after its last throw, s. */
export const REPEAT_COOLDOWN_S = 5;
/** Threats alive at once (bombs in the air from shooters and the rush, plus creatures aiming), at most. */
export const THREAT_CAP = 3;
export const THREAT_CAP_LIGHT = 2;
/** Angry creatures marked at once, at most (the rest are not angry this wave). */
export const MARK_CAP = 6;
export const MARK_CAP_LIGHT = 4;

/** The very first angry creature of the session: a longer aim, the slowest float, a hand, and a near miss. */
export const TEACH = {
  telegraphS: 1.9,
  flightS: 3.4,
  /** The bomb comes down this far to Granny's side, px: a near miss, no heart. */
  nearMissPx: 120,
  /** The hand points at the bomb this long after it leaves, s (unless it has been shot). */
  handAfterS: 0.35,
} as const;

/** A creature may aim only from inside these margins of the view (px) and this far above the play line. */
export const AIM_ZONE = { sidePx: 110, topPx: 80, abovePlayPx: 110 } as const;

/** Pay: a shot-down bomb this many missile golds, a creature popped mid-aim this many (the chain's own pay comes on top). */
export const SHOT_DOWN_GOLDS = 8;
export const CANCEL_GOLDS = 12;

/** Hittable ids for the shooters' bombs (clear of the rush's -20000 down and the boss pool's 100000 up). */
export const SHOOTER_ID_BASE = -30000;
/** A heart lost within this long of a shooter's bomb landing is counted as the bomb's, s. */
export const HIT_WINDOW_S = 1.6;
/** After a heart is lost to a shooter, no attack starts for this long, s. */
export const AFTER_HIT_HOLD_S = 2.5;

/** The look of the aim line and the marks. */
export const AIM_LOOK = {
  dots: 16,
  dotsLight: 10,
  /** The line reaches all the way to Granny over this share of the aim, then holds and flashes. */
  growShare: 0.7,
  /** It flashes white this often in its last stretch, Hz. */
  flashHz: 7,
  /** Pulse of the creature's red ring, Hz (faster while it aims). */
  ringHz: 1.6,
  ringAimHz: 5,
} as const;

/**
 * Who the balance tests assume a competent player is (`shooterRules.simulateAttacks`): reacts in
 * 0.6 s, then throws about every 1.1 s, and 60% of throws at a threat hit it.
 */
export const COMPETENT = { reactionS: 0.6, shotEveryS: 1.1, hitRate: 0.6 } as const;
/** Granny's blink after a hit, s (the jeopardy's `HEALTH.mercyMs`). */
export const MERCY_S = 1.5;
