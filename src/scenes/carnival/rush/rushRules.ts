/** Pure rules of RUSH (unit-tested): the arm, the schedule by world, and when a bomb may be thrown. */

import {
  FIRST_WAVE_IN_WORLD_ONE,
  GENTLE_GAP_SCALE,
  RUSH_SHARE,
  RUSH_TIERS,
  WAVE_SETTLE_S,
  type RushTier,
} from './rush.data';

export type RushArm = 'on' | 'off';

/** The tier of world number `world` (1-based; past the table, its last row). */
export function rushTier(world: number): RushTier {
  const i = Math.max(0, Math.min(RUSH_TIERS.length - 1, Math.floor(world) - 1));
  return RUSH_TIERS[i] as RushTier;
}

/** Ms until the next throw: a draw between the tier's least and most gap, doubled under gentle mode. */
export function nextGapMs(tier: RushTier, gentle: boolean, rng: () => number): number {
  const s = tier.gapMinS + (tier.gapMaxS - tier.gapMinS) * Math.min(1, Math.max(0, rng()));
  return s * 1000 * (gentle ? GENTLE_GAP_SCALE : 1);
}

/** The arm for one session, dealt once from `rng` (half the sessions on). */
export function dealRush(rng: () => number): RushArm {
  return rng() < RUSH_SHARE ? 'on' : 'off';
}

/**
 * The session's arm, pure over its inputs: the kill switch first (off deals nobody in), then a
 * forced `?arm=rush:on|off` (`forced`, only where test links work), else the deal.
 */
export function resolveRushArm(
  killSwitch: boolean,
  forced: string | undefined,
  deal: () => RushArm,
): RushArm {
  if (!killSwitch) return 'off';
  if (forced === 'on' || forced === 'off') return forced;
  return deal();
}

/** What the rush reads of the game to decide whether a bomb may be thrown now. */
export interface RushView {
  readonly world: number;
  /** The wave on the director's count (1 is the world's first). */
  readonly wave: number;
  /** The director is in its waves (not the calm before the boss, the boss or the results). */
  readonly inWaves: boolean;
  /** The wave's own beat is its run (not its intro, clear or breather). */
  readonly running: boolean;
  /** Ms the wave's run has gone on. */
  readonly runMs: number;
  /** The boss is on the way or out. */
  readonly bossNear: boolean;
  /** The cold open, the cage's finale or climax holds the stage. */
  readonly stageHeld: boolean;
  /** A knock-out card, a pick, a level-up wash or anything else holds the rush. */
  readonly held: boolean;
  readonly playing: boolean;
  readonly hearts: number;
  /** Hearts bombs have taken in this world. */
  readonly hitsInWorld: number;
  /** Bombs in the air now. */
  readonly inAir: number;
}

/** True when the villain may throw now (never in a barred phase, never past the world's caps). */
export function mayThrow(v: RushView): boolean {
  const tier = rushTier(v.world);
  if (!v.playing || v.held || v.stageHeld || v.bossNear || !v.inWaves || !v.running) return false;
  if (v.world <= 1 && v.wave < FIRST_WAVE_IN_WORLD_ONE) return false;
  if (v.runMs < WAVE_SETTLE_S * 1000) return false;
  if (v.hitsInWorld >= tier.maxHits) return false;
  // Where no knock-out is allowed, a Granny on her last heart is left alone.
  if (!tier.canKnockOut && v.hearts <= 1) return false;
  // Never two warnings at once where one bomb is thrown at a time.
  return v.inAir === 0;
}

/** The marks `liveMs` has crossed since `fromMs`, in order. */
export function marksCrossed(marksS: readonly number[], fromMs: number, liveMs: number): number[] {
  return marksS.filter((s) => fromMs < s * 1000 && liveMs >= s * 1000);
}
