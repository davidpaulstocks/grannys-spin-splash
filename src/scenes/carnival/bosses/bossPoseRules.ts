/** Which painted pose a villain shows (pure): defeated beats wind-up beats hurt beats idle. */

export type BossPose = 'idle' | 'windup' | 'hurt' | 'defeated' | 'laugh';

export interface PoseState {
  /** True once beaten. */
  readonly defeated: boolean;
  /** True while the warning before an attack runs (the wind-up). */
  readonly tell: boolean;
  /** Ms left of the flash after a hit. */
  readonly hurtMs: number;
  /** Health stage, 0 fresh to the last; from `hurtFromStage` the hurt pose stays between attacks. */
  readonly stage: number;
  readonly hurtFromStage: number;
  /** True while it taunts (a laugh shows between attacks, never over a hit or a wind-up). */
  readonly laughing?: boolean;
}

/** The pose to show for a state. */
export function poseFor(s: PoseState): BossPose {
  if (s.defeated) return 'defeated';
  if (s.hurtMs > 0) return 'hurt';
  if (s.tell) return 'windup';
  if (s.stage >= s.hurtFromStage) return 'hurt';
  return s.laughing ? 'laugh' : 'idle';
}
