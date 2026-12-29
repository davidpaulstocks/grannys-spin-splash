/**
 * The boss's two big attacks (owner, 2026-12-23: "should the boss LUNGE DOWN and hit you, take a heart,
 * every so often, for a bit more jeopardy? Or blast you with a much FASTER projectile?"), on top of his
 * gentle bombs. Each is told clearly in pictures, costs a heart if it lands, and is stopped by a strong
 * (drawn-back) throw landing on him while he winds up: a COUNTER that makes him recoil and take big
 * damage. Quick lobs only make him flinch. docs/CARNIVAL_JEOPARDY_DESIGN.md 3.8.
 */

export type BigKind = 'lunge' | 'fast';

/** One band of worlds (1-based, journey order): how often and how fast his big attacks come. */
export interface BigTier {
  /** The last world of the band. */
  readonly upTo: number;
  /** The lunge's wind-up (the warning shadow and arrow grow, the whoosh rises), ms. */
  readonly lungeMs: number;
  /** The fast shot's wind-up (the red lane marker), ms; 0: none in these worlds. */
  readonly fastMs: number;
  /** No big attack before this far into the fight, ms (always past the 3.5 s grace). */
  readonly firstAtMs: number;
  /** At least this long from the end of one big attack to the start of the next, ms. */
  readonly cooldownMs: number;
  /** The most in one fight. */
  readonly max: number;
  /** The order they come in (repeating). */
  readonly pattern: readonly BigKind[];
}

export const BIG_TIERS: readonly BigTier[] = [
  // World 1: the lunge is shown (HEARTLOSS 2026-12-29: the Garden's boss must visibly attack a player who waits), a long clear wind-up, no fast shot.
  {
    upTo: 1,
    lungeMs: 1400,
    fastMs: 0,
    firstAtMs: 9000,
    cooldownMs: 8000,
    max: 1,
    pattern: ['lunge'],
  },
  // Worlds 2 and 3: one lunge a fight, a long clear wind-up, no fast shot.
  {
    upTo: 3,
    lungeMs: 1400,
    fastMs: 0,
    firstAtMs: 8000,
    cooldownMs: 99000,
    max: 1,
    pattern: ['lunge'],
  },
  {
    upTo: 8,
    lungeMs: 1300,
    fastMs: 750,
    firstAtMs: 7000,
    cooldownMs: 8000,
    max: 2,
    pattern: ['lunge', 'fast'],
  },
  {
    upTo: 16,
    lungeMs: 1200,
    fastMs: 650,
    firstAtMs: 6000,
    cooldownMs: 7000,
    max: 3,
    pattern: ['lunge', 'fast'],
  },
  {
    upTo: 25,
    lungeMs: 1050,
    fastMs: 600,
    firstAtMs: 5000,
    cooldownMs: 6000,
    max: 4,
    pattern: ['fast', 'lunge'],
  },
];

/** The lunge's swoop down to Granny, and his way back up, ms. */
export const LUNGE = { diveMs: 300, backMs: 450, liftPx: 60, shake: 0.06 } as const;

/** The fast shot's streak: its speed px/s, its hit circle for a throw that meets it in flight, px, its lane's width, and the gold for knocking it out of the air. */
export const FAST = { speedPx: 1700, hitR: 42, laneW: 70, blockGold: 20 } as const;

/** A big attack not updated for this long (the fight stopped: beaten, gloating, gone) is put away, ms. */
export const BIG_STALE_MS = 1500;

/** A counter adds this many times the hit's own damage (a PERFECT counter takes a big chunk of his bar). */
export const COUNTER_MUL = 1.5;
