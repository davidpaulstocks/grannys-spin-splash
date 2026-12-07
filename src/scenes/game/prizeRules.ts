/**
 * The rules of the prizes in sight (2026-12-07), free of Phaser so they can be tested: where the
 * next blaster stands on the score bar, how much of it is saved, and the stretch of stepping
 * stones Granny walks between gigs toward the next world.
 */

/** Coins this gig has to earn before the blaster can be paid for. */
export function blasterNeed(cost: number, vault: number): number {
  return Math.max(0, Math.round(cost - vault));
}

/** How far along the score bar (0 to 1) the blaster stands: at the coins it needs, or at the end when out of this gig's reach. */
export function badgeShare(need: number, barCoins: number): number {
  if (barCoins <= 0) return 1;
  return Math.max(0, Math.min(1, need / barCoins));
}

/** How much of the blaster's price is already saved, 0 to 1. */
export function savedShare(vault: number, gigCoins: number, cost: number): number {
  if (cost <= 0) return 1;
  return Math.max(0, Math.min(1, (vault + gigCoins) / cost));
}

/** A world as the tour beat needs it. */
export interface TourWorld {
  readonly id: string;
  readonly starsToOpen: number;
}

/** The stretch of stepping stones shown between gigs. */
export interface TourSpan {
  /** Stars at the first stone and at the prize. */
  readonly from: number;
  readonly to: number;
  /** Where Granny stood and where she lands (never past the prize). */
  readonly before: number;
  readonly after: number;
  /** The world at the end of the stretch. */
  readonly prizeId: string;
  /** She reached it: the world opens. */
  readonly opened: boolean;
}

/**
 * The stretch from the last world the stars opened to the next one still locked when the gig
 * began. Null when nothing moved or no world is left to open.
 */
export function tourSpan(
  worlds: readonly TourWorld[],
  starsBefore: number,
  starsAfter: number,
): TourSpan | null {
  if (starsAfter <= starsBefore) return null;
  const sorted = [...worlds].sort((a, b) => a.starsToOpen - b.starsToOpen);
  const prize = sorted.find((w) => w.starsToOpen > starsBefore);
  if (!prize) return null;
  let from = 0;
  for (const world of sorted) {
    if (world.starsToOpen <= starsBefore) from = Math.max(from, world.starsToOpen);
  }
  return {
    from,
    to: prize.starsToOpen,
    before: starsBefore,
    after: Math.min(starsAfter, prize.starsToOpen),
    prizeId: prize.id,
    opened: starsAfter >= prize.starsToOpen,
  };
}

/** The hops of the tour beat fit in this long however many there are, ms. */
export const HOPS_BUDGET_MS = 900;
const HOP_MAX_MS = 220;

/** How long one hop takes when there are `hops` of them, ms. */
export function hopMs(hops: number): number {
  if (hops <= 0) return 0;
  return Math.min(HOP_MAX_MS, HOPS_BUDGET_MS / hops);
}

/** The beat's parts, ms: the strip arriving, a pause after the last hop, and the extra a world reveal takes. */
export const TOUR_BEAT = { inMs: 320, afterHopsMs: 420, revealMs: 1250 } as const;

/** How long the gig waits before GO while the tour beat plays, ms. */
export function tourBeatMs(span: TourSpan): number {
  const hops = span.after - span.before;
  return (
    TOUR_BEAT.inMs +
    Math.round(hopMs(hops) * hops) +
    TOUR_BEAT.afterHopsMs +
    (span.opened ? TOUR_BEAT.revealMs : 0)
  );
}
