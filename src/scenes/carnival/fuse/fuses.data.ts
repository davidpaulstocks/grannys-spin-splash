/** The fuses (docs/BREAKTHROUGH_STRATEGY.md section 5, M1): objects on screen from the first frame whose payoff is late and rationed by time. One row each. */

export type FuseLook = 'button' | 'bottle';
export type FusePayoff = 'flood' | 'unveil';

export interface FuseRow {
  readonly id: string;
  readonly look: FuseLook;
  /** Cracks (or shakes) before the next shot sets it off. */
  readonly stages: number;
  /** Live-play ms at which stage one is first ready, and its jitter either way. */
  readonly firstReadyAtMs: number;
  readonly firstJitterMs: number;
  /** After a crack, ms until the next is ready, and its jitter either way. */
  readonly readyEveryMs: number;
  readonly jitterMs: number;
  /** The last crack can never be ready before this live-play time, whatever the seed. */
  readonly earliestFinalMs: number;
  /** After the last crack, ms before a shot may set the fuse off (the glass goes, the player sees it). */
  readonly pressDelayMs: number;
  /** When it first stands on the stage (0 = from the first frame). */
  readonly standsFromMs: number;
  readonly payoff: FusePayoff;
}

/** The fuses, left side first, then right. Both stand from the first frame, so two questions are always open. */
export const FUSES: readonly FuseRow[] = [
  {
    id: 'button',
    look: 'button',
    stages: 5,
    firstReadyAtMs: 44000,
    firstJitterMs: 3000,
    readyEveryMs: 36000,
    jitterMs: 6000,
    earliestFinalMs: 170000,
    pressDelayMs: 3500,
    standsFromMs: 0,
    payoff: 'flood',
  },
  {
    id: 'bottle',
    look: 'bottle',
    stages: 5,
    firstReadyAtMs: 205000,
    firstJitterMs: 5000,
    readyEveryMs: 38000,
    jitterMs: 6000,
    earliestFinalMs: 330000,
    pressDelayMs: 3500,
    standsFromMs: 0,
    payoff: 'unveil',
  },
];

/** Hits within this gap of each other are one burst of tinks; each climbs a note, up to the cap. */
export const TINK_BURST_GAP_MS = 900;
export const TINK_MAX_INDEX = 6;

/** Where a fuse stands and how big its hit circle is, px. */
export const FUSE_HIT_RADIUS = 70;
export const FUSE_MARGIN_PX = 150;
export const FUSE_BOTTOM_PX = 150;
export const FUSE_SIZE_PX = 150;

/** The flood (the button's payoff). */
export const FLOOD = {
  totalMs: 12000,
  riseMs: 1500,
  drainMs: 1500,
  payMul: 3,
  /** Share of the stage's height the water reaches. */
  topShare: 0.96,
  tint: 0x4db3e5,
  alpha: 0.38,
  bubbles: 12,
  bubbleLowPower: 12,
  floatPxPerS: 60,
  depth: 40,
} as const;

/** The bottle's payoff: the cork pops and fizz rains coins. */
export const UNVEIL = { totalMs: 3500, coins: 60, confetti: 40, payMul: 1, bonus: 600 } as const;
