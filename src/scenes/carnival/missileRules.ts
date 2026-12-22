/** Pure rules of the boss's missiles: where one will land, how loud its warning is, and what a hit may cost. */

export interface Flying {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

/** Where a missile will reach the floor line `landY` (null if it is not falling toward it). */
export function landingPoint(m: Flying, landY: number): { x: number; y: number } | null {
  if (m.vy <= 0) return null;
  const t = Math.max(0, (landY - m.y) / m.vy);
  return { x: m.x + m.vx * t, y: landY };
}

/** Seconds until it lands (Infinity when it is not falling). */
export function secondsToLand(m: Flying, landY: number): number {
  return m.vy <= 0 ? Infinity : Math.max(0, (landY - m.y) / m.vy);
}

/** The warning marker's strength, 0 to 1: it fades in as the missile comes down and is full for the last second. */
export function warnStrength(secondsLeft: number, lead = 2.2): number {
  if (!Number.isFinite(secondsLeft)) return 0;
  return Math.min(1, Math.max(0, 1 - (secondsLeft - 1) / (lead - 1)));
}

/**
 * What a landed missile may still take when `lost` has already gone this round: losses never pass
 * `capShare` of what the counter would hold without them (an ignored boss emptied the bank before).
 */
export function cappedLoss(cost: number, gold: number, lost: number, capShare: number): number {
  return Math.max(0, Math.min(cost, Math.floor(capShare * (gold + lost)) - lost));
}

/** What a landed missile costs: a small share of the coins carried, at least `floor`, never more than are carried. */
export function missileCost(gold: number, share: number, floor: number): number {
  if (gold <= 0) return 0;
  return Math.min(gold, Math.max(floor, Math.round(gold * share)));
}

/** Folds a new loss into the one shown if the last was this recent (ms), else starts a new one. */
export function foldLoss(shown: number, sinceMs: number, add: number, windowMs: number): number {
  return sinceMs <= windowMs ? shown + add : add;
}
