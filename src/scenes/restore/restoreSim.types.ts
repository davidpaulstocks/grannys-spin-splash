/** Shapes and the one small rule shared by the place sim (pure; lane 14). */

import { POWER_CAP, POWER_PER_RUNG } from './restore.data';
import type { BeatKind, CastSize } from './restore.types';
import type { SimPlayer } from './restoreSim.data';

/** A new thing the player sees (times in ms from the place's first playable frame). */
export type SimEventKind =
  | 'fadeIn'
  | 'back'
  | 'padlock'
  | 'giftOffered'
  | 'giftOpened'
  | 'busArrived'
  | 'cageOpen'
  | 'leaderBack'
  | 'chorus'
  | 'busLeaving';

export interface SimEvent {
  readonly kind: SimEventKind;
  readonly atMs: number;
}

export interface PlaceSimInput {
  readonly placeIndex: number;
  readonly musicians: number;
  readonly player: SimPlayer;
  /** Ladder rungs gifted so far (soak power rises with them). */
  readonly rungs: number;
  /** The first place of a first-ever launch: the gust is skipped by the first input. */
  readonly firstEver: boolean;
  /** Seconds of water at power 1 each size asks in the Garden (default `SOAK_S`: the constants as they stand; the lead's what-if). */
  /** A fixed soak power (the stubs hold 1 until the gifts lane lands); default: the power of the rungs gifted so far. */
  readonly fixedPower?: number;
  readonly soakTable?: Readonly<Record<CastSize, number>>;
}

export interface PlaceSimResult {
  readonly events: readonly SimEvent[];
  readonly beatStartsMs: readonly { readonly kind: BeatKind; readonly atMs: number }[];
  /** Ms of the beat's end paired with the want that was in view (null: none), for beats that close a loop. */
  readonly loopChecks: readonly { readonly kind: BeatKind; readonly want: string | null }[];
  /** Ms at which each padlock beat began. */
  readonly padlockMs: readonly number[];
  readonly firstBackMs: number;
  readonly leaderBackMs: number;
  /** When the bus left, ms. */
  readonly busLeavesMs: number;
  /** The next place's first playable frame, ms. */
  readonly nextPlayableMs: number;
  readonly rungsAfter: number;
  readonly finished: boolean;
}

/** Soak power for `rungs` gifted blasters. */
export function soakPowerFor(rungs: number): number {
  return Math.min(POWER_CAP, 1 + POWER_PER_RUNG * Math.max(0, rungs));
}
