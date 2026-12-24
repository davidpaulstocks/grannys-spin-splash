/**
 * What the map card gains at a win, as pure rules (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 3;
 * unit-tested in `tests/unit/cardDecor.test.ts`): Granny's flag planted as the place's colour floods
 * in, its stars stamped on it one by one, the band's faces riding the bus, and the next villain's hoard
 * with its gold on a tag. Every cue lies inside the moment's second beat: no beat or cue grows.
 */

import type { CueSpec } from '../../win/beatRules';

/** The decor's cues, ms from the start of the "next" beat (the card's own beat, 1,500 ms). */
export const CARD_CUES = {
  /** The flag goes in as the colour floods the place (the card's `bloom`). */
  flag: { beat: 'next', at: 260, ms: 420 },
  /** The stars are stamped at 520, 640 and 760 ms. */
  star1: { beat: 'next', at: 520, ms: 200 },
  star2: { beat: 'next', at: 640, ms: 200 },
  star3: { beat: 'next', at: 760, ms: 200 },
  /** The singer just freed hops into the bus as it sets off (the card's `bus` cue starts at 440). */
  hopIn: { beat: 'next', at: 440, ms: 260 },
  /** The next hoard and its tag come with the next villain. */
  hoard: { beat: 'next', at: 160, ms: 300 },
} as const satisfies Record<string, CueSpec>;

export const STAR_CUES: readonly CueSpec[] = [CARD_CUES.star1, CARD_CUES.star2, CARD_CUES.star3];

/** Looks, as shares of the card's height. */
export const CARD_LOOK = {
  flagShare: 0.22,
  starShare: 0.11,
  /** The stars stand in an arc this far above the place freed. */
  starLift: 0.27,
  starSpread: 0.11,
  faceShare: 0.09,
  /** The faces sit along this share of the bus's length. */
  faceSpan: 0.7,
  hoardShare: 0.17,
  tagShare: 0.07,
  /** Faces riding the bus besides the one just freed. */
  riders: 4,
} as const;

/** The faces in the bus: up to `riders` of the singers freed before (the latest on the journey first), then the one just freed. */
export function bandFaces(
  index: number,
  freed: ReadonlySet<number>,
  riders: number = CARD_LOOK.riders,
): number[] {
  const before = [...freed].filter((i) => i !== index && i >= 0).sort((a, b) => b - a);
  return [...before.slice(0, Math.max(0, riders)).reverse(), index];
}

/** A pop from 0 to 1 with an overshoot (a stamp landing). */
export function stampScale(k: number): number {
  if (k <= 0) return 0;
  if (k >= 1) return 1;
  return k < 0.6 ? (k / 0.6) * 1.35 : 1.35 - 0.35 * ((k - 0.6) / 0.4);
}

/** Where star `n` (0 to 2) of a place stands, from the place, in the card's px (`h` its height). */
export function starSpot(n: number, h: number): { x: number; y: number } {
  const off = (n - 1) * CARD_LOOK.starSpread * h;
  return { x: off, y: -CARD_LOOK.starLift * h - (n === 1 ? 0.025 * h : 0) };
}
