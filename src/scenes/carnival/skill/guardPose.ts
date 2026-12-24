/**
 * Where the boss's shield is and how it leans (pure, unit-tested). Covering, it sits square over his
 * weak point. When his guard drops it swings up and off to one side like an opening door, so the open
 * weak point is seen being uncovered; it swings back down when he covers up. A quick lob that bounces
 * off pushes it back and wobbles it; a strong throw knocks it aside for a moment.
 */

export interface GuardPoseIn {
  /** 1 covering, 0 fully open. */
  readonly shown: number;
  /** A lob's bounce, 1 just hit, decaying to 0. */
  readonly wobble: number;
  /** A strong throw's knock, 1 just hit, decaying to 0. */
  readonly knock: number;
  /** The side it swings to, +1 right or -1 left. */
  readonly side: number;
  /** The weak point's radius, px. */
  readonly r: number;
}

export interface GuardPose {
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
  /** Size, a share of covering size. */
  readonly scale: number;
  readonly alpha: number;
}

/** How far it swings when open, in weak-point radii and radians, and how it shrinks. */
export const GUARD_POSE = {
  swingX: 1.3,
  swingY: 1.5,
  swingRot: 1.2,
  shrink: 0.3,
  /** It stays fully seen until this far open, then fades. */
  fadeFrom: 0.55,
  bounceSquash: 0.14,
  bounceRot: 0.3,
  knockRot: 0.55,
  knockX: 0.45,
} as const;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export function guardPose(p: GuardPoseIn): GuardPose {
  const open = 1 - clamp01(p.shown);
  // Ease the swing so it starts quickly and settles.
  const e = 1 - (1 - open) * (1 - open);
  const wob = Math.sin(p.wobble * 34) * p.wobble;
  const P = GUARD_POSE;
  return {
    dx: p.side * (e * P.swingX + p.knock * P.knockX) * p.r,
    dy: -e * P.swingY * p.r,
    rot: p.side * (e * P.swingRot + p.knock * P.knockRot) + wob * P.bounceRot,
    scale: (1 - e * P.shrink) * (1 - p.wobble * P.bounceSquash),
    alpha: open <= P.fadeFrom ? 1 : clamp01(1 - (open - P.fadeFrom) / (1 - P.fadeFrom)),
  };
}
