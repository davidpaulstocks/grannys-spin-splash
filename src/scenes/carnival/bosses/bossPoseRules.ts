/** Which painted pose a villain shows (pure): defeated beats wind-up beats hurt beats idle. */

export type BossPose = 'idle' | 'windup' | 'hurt' | 'defeated';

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
}

/** The pose to show for a state. */
export function poseFor(s: PoseState): BossPose {
  if (s.defeated) return 'defeated';
  if (s.hurtMs > 0) return 'hurt';
  if (s.tell) return 'windup';
  return s.stage >= s.hurtFromStage ? 'hurt' : 'idle';
}
