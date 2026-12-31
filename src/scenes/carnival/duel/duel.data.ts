/**
 * "Splat it back", the boss duel (docs/BOSS_DUEL_ASSESSMENT_2026-12-31.md, section 3): he winds up and
 * throws one gold-rimmed thing; hit it and it flies back into his face; dazed, every hit on him is a
 * heavy blow. Three rounds and he falls. Every number that is the same in all worlds is here; what
 * changes by stage and after a knock-out is in `duelTiers.data.ts`. Times ms, lengths logical px.
 */

/** The kill switch (`?duel=0` where test links work): off is the old fight exactly. */
export const DUEL_ON = true;
export const DUEL_PARAM = 'duel';
/** Deal `duel` 50/50 and keep it in the save (one fit test's switch); off, everyone has `DUEL_ARM`. */
export const DUEL_DEALT = false as boolean;
export const DUEL_ARM: 'on' | 'off' = 'on';

/** A warning (gold in sight to the blow) is never shorter than this, whatever a tier or a rung says. */
export const MIN_WARN_MS = 900;

/** The fight's beats. */
export const BEAT = {
  /** Before the first wind-up of a fight, and between two rounds. */
  firstRestMs: 2000,
  restMs: 1200,
  /** From one question answered (or landed) to the next of the same series. */
  betweenMs: 800,
  /** The thing's flight back into his face: plain, and after a perfect return. */
  returnMs: 450,
  perfectReturnMs: 300,
  /** He shakes the daze off; his shield comes back at the end of it. */
  recoverMs: 700,
  /** A return in the last stretch before the blow is perfect. */
  perfectMs: 400,
  /** A flight nobody reports the end of is dropped this long after its blow was due (no heart is lost). */
  stallMs: 2000,
} as const;

/** How long he stays open. */
export const OPEN_MS = {
  full: 2500,
  /** Every question returned, at least one of them perfectly. */
  perfect: 3500,
  /** Some returned, some landed. */
  partial: 1500,
  /** The third rung of the ladder: he opens by himself after a throw that was not returned. */
  self: 2500,
} as const;

/** What a hit takes: shares of his whole health, so a fight's length does not hang on his hit points. */
export const HIT = {
  /** Three open windows, each worth at most this part of him: three rounds, always. */
  rounds: 3,
  /** Open hits on the weak point that empty one window. */
  hitsPerWindow: 3,
  /** A hit while he is shut, against the same hit while he is open. */
  shutShare: 0.25,
  /** A hit off the weak point, and a PERFECT pull while he is open, against a plain hit on it. */
  body: 0.7,
  perfectPull: 1.5,
  /** A window with less than this share of a plain open hit left after a blow gives it to that blow. */
  crumb: 0.35,
} as const;

/**
 * The rubber band of a duel, the silent floor for a player who never returns anything (hits while he is
 * shut only). Plain hits closer together than `everyMs` share one hit's worth, so neither
 * tapping fast nor a launcher that throws a handful beats returning; from `startMs` into the fight each is worth 1 more every `rampMs`.
 */
export const PLAIN = { everyMs: 1000, startMs: 16000, rampMs: 5000 } as const;

/** His row of hearts: this many fall with each round (six in all). */
export const HEARTS_PER_ROUND = 2;

/** His one shield: hits that break it for the round (a crack for each before the last). */
export const SHIELD_HITS = 3;

/** How close a throw must come to the gold thing: a finger's and a mouse's circle. */
export const RETURN_HIT_PX = { finger: 60, mouse: 42 } as const;

/** The feel of the return (package D6): the world's hold, a slow beat, the phone's buzz. */
export const RETURN_FEEL = {
  holdMs: 80,
  perfectHoldMs: 140,
  perfectSlowMs: 250,
  perfectSlowScale: 0.4,
  /** A perfect return's streak against a plain one's. */
  perfectStreak: 2,
  buzzMs: 25,
  perfectBuzzMs: 60,
} as const;

/** The white ring that opens where it is hit, px across at its end; `minPx` is the most on the slowest pages. */
export const RETURN_RING = {
  plainPx: 300,
  perfectPx: 640,
  minPx: 220,
  ms: 320,
  depth: 44,
} as const;

/** The one lesson (package D7): the first-ever gold throw of the Garden's boss comes at this share of its speed, with the hand tapping it. Kept in the save under `key`. */
export const LESSON = { place: 'garden', key: 'carnivalGoldBack', slowScale: 0.35 } as const;

/** Shut and open told apart by ear on a phone: the clang lives above, the thump inside, Hz. */
export const DUEL_VOICE = { clangFromHz: 2000, thumpHz: [200, 800] } as const;
