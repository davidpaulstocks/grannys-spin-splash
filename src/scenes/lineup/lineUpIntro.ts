/**
 * The Line-Up's opening (pure, unit-tested in `tests/unit/lineUpLayout.test.ts`). The owner wanted
 * opening it to be "almost a SHOCK moment": in about half a second the cards burst out of the little
 * pip the finger held, the one in hand first and its neighbours fanning out after it, overshooting a
 * little and settling; then the newest launcher owned sparkles in its rarity's colour. Wordless.
 */

import type { CardPose } from './lineUpLayout';

export const INTRO = {
  /** The dark behind fades in over this, ms. */
  dimMs: 140,
  /** Each card's flight, and how much later a card one place further out starts. */
  cardMs: 300,
  staggerMs: 60,
  /** The buttons pop in from here. */
  controlsAtMs: 220,
  /** The newest launcher sparkles at this, and the whole opening is over by `doneMs`. */
  sparkleAtMs: 380,
  doneMs: 520,
  /** The overshoot of the settle (the house's celebratory Back.Out). */
  overshoot: 1.6,
} as const;

/** Back.Out of `k` (0 to 1) with the house overshoot. */
export function backOut(k: number, s: number = INTRO.overshoot): number {
  const t = Math.min(1, Math.max(0, k)) - 1;
  return t * t * ((s + 1) * t + s) + 1;
}

/** How far card `offset` places from the middle is through its flight at `t` ms (0 to 1, eased). */
export function introK(t: number, offset: number): number {
  const k = (t - Math.abs(offset) * INTRO.staggerMs) / INTRO.cardMs;
  return k <= 0 ? 0 : backOut(k);
}

/** A card's pose part-way through its flight from the pip at `from`. */
export function introPose(pose: CardPose, from: { x: number; y: number }, k: number): CardPose {
  return {
    x: from.x + (pose.x - from.x) * k,
    y: from.y + (pose.y - from.y) * k,
    scale: pose.scale * Math.max(0.04, k),
    alpha: pose.alpha * Math.min(1, k * 2),
    depth: pose.depth,
  };
}
