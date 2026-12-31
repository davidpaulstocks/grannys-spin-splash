/**
 * The win and the wheel, every shared number (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, section 3, the
 * guards and caps, and the owner's switches of section 16). No Phaser and no logic: the rules are in
 * `rewardRules.ts`. Times are milliseconds on the sequence's wall clock (`rewardClock.ts`).
 */

/** The kill switch: false gives the game as it was before, padlocks and all. `?reward2=0` does the same in test-link builds. Read it through `rewardOn()`. */
export const REWARD_V2_ON = true;
export const REWARD_PARAM = 'reward2';

// The owner's switches (section 16). Read them through `rewardSwitch.ts`, which gives today's answer when the kill switch is off.

/** Padlocks on the cage and the bar. */
export const PADLOCKS = false;
/** Rungs up the ladder the one blaster a world is worth (the ones between are owned without a show). */
export const RUNGS_PER_WORLD = 3;
/** The choice of two launcher cards. */
export const PICK_ON = false;
/** The level bar in play. */
export const LEVEL_ON = true;
/** The wheel for every player, not a dealt arm. */
export const WHEEL_FOR_ALL = true;
/** A returning launch whose last world was won: true shows the reveal and the claim only, never a spin. */
export const LAUNCH_REVEAL_ONLY = true;

/** The sequence's lengths. The blaster is bought in A (since 2026-12-31): the time that takes came out of C and D, so the whole is as long as it was. */
export interface RewardTimes {
  /** A: the Big Win, from the killing blow to the end of its tail. */
  readonly winMs: number;
  /** B: when the wheel starts to swing up (under A's tail) and when it is up. */
  readonly wheelFromMs: number;
  readonly wheelUpMs: number;
  /** C: how long the wheel waits for a pull before it pulls itself. */
  readonly readyMs: number;
  /** D: the spin at the self-pull's charge. */
  readonly spinMs: number;
  /** E: the reveal's pop, then its fuse. */
  readonly popMs: number;
  readonly fuseMs: number;
  /** F: the look at the whole route, the flight along it and the dive (the owner, 2026-12-31: "the zoom across the map is super fast and you barely see what's going on"). */
  readonly flightMs: number;
}

/** Every win after the first. */
export const LATER_TIMES: RewardTimes = {
  winMs: 3330,
  wheelFromMs: 2970,
  wheelUpMs: 3330,
  readyMs: 620,
  spinMs: 1650,
  popMs: 300,
  fuseMs: 600,
  flightMs: 1700,
};

/** A player's first win. */
export const FIRST_TIMES: RewardTimes = {
  winMs: 4230,
  wheelFromMs: 3820,
  wheelUpMs: 4380,
  readyMs: 1120,
  spinMs: 2100,
  popMs: 400,
  fuseMs: 1100,
  flightMs: 2200,
};

/** The longest an untouched sequence may be. */
export const TOTAL_CAP_MS = { later: 8400, first: 11500 } as const;

/** What a press may and may not do (the ladder is `pressAct`). */
export const PRESS = {
  /** A: the first presses are the last throws of the fight, still coming down: the cage has blown up and the friend stands there before one counts. */
  winGuardMs: 1430,
  /** A hurried: the prizes land at once and the wheel is up this much later. */
  hurriedWheelUpMs: 400,
  /** D: too early to hurry, then the easing a hurried wheel still runs. */
  spinGuardMs: 400,
  spinLandMs: 300,
  /** F: the hurried flight. */
  flightMs: 400,
} as const;

/** How the hold becomes a charge, and what a charge changes: the show only, never the result. */
export const CHARGE = {
  /** A held press is full after this long. */
  fullMs: 600,
  /** A press shorter than this is a plain tap or click. */
  tapMs: 180,
  /** The charge of a tap, a click and the wheel's own pull. */
  tap: 0.6,
  /** The spin's length with no charge and with a full one (`spinMs` is its length at `tap`). */
  slowestMs: 1500,
  longestMs: 2200,
  /** Whole turns with no charge and with a full one; with reduced motion always `reducedTurns`. */
  minTurns: 3,
  maxTurns: 5,
  reducedTurns: 1.5,
  /** From this charge the pegs throw sparks and the crowd says "ooh". */
  sparksFrom: 0.9,
} as const;

/** The wall clock's largest step (a hidden tab or a long hitch does not jump the sequence). */
export const CLOCK_MAX_STEP_MS = 500;

/** Below this frame rate in the world just played, the lite wheel. */
export const LITE_BELOW_FPS = 20;

/** Pooled particles in the whole sequence. */
export const PARTICLE_CAP = { full: 60, light: 24 } as const;

/** The flash budget, for everyone. */
export const FLASH = {
  perSequence: 1,
  maxAlpha: 0.6,
  ms: 120,
  /** The warm tint that stands in for it with reduced motion. */
  reducedMs: 200,
  /** Fewer than this many brightness changes in any `windowMs`. */
  changesUnder: 3,
  windowMs: 1000,
} as const;

/** The only words the big banner may show between a world's first wave and its Big Win, with the villain's name. */
export const PLAY_BANNERS: readonly string[] = ['COUNTER!', 'BLOCKED!'];
