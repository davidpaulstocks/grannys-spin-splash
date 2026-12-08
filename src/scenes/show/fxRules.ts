/**
 * The numbers behind the Show's drying and joining effects (pure, unit-tested): how dry a
 * musician looks for its charge, when a musician has "joined" (reached full speed for the first
 * time since it last fell silent), and how a crowd of joins is staggered so each reads as a burst.
 */

/** A musician is in full colour from this charge up, and fades toward the sketch's grey below it. */
export const DRY_FROM_CHARGE = 0.6;
/** Dryness is shown in this many steps, so the pictures are re-tinted only when it changes. */
export const DRY_STEPS = 12;

/** The dryness (0 full colour to 1 sketch) of a musician at `charge` (0 to 1), in steps. */
export function drynessFor(charge: number): number {
  const raw = 1 - Math.min(1, Math.max(0, charge) / DRY_FROM_CHARGE);
  return Math.round(raw * DRY_STEPS) / DRY_STEPS;
}

/** A join burst's ring reaches at most this many instrument radii out. */
export const BURST_REACH_RADII = 1.8;
/** Never less than this many radii, so the ring is always seen beyond the disc. */
export const BURST_MIN_RADII = 1.15;

/** A neighbouring instrument: its offset from this one and its radius. */
export interface Neighbour {
  readonly dx: number;
  readonly dy: number;
  readonly r: number;
}

/**
 * How far out a join burst's ring may reach for an instrument of radius `r`: BURST_REACH_RADII
 * radii, but never past halfway across the gap to the nearest neighbour, so the ring is not drawn
 * over a neighbour's picture.
 */
export function burstReach(r: number, neighbours: readonly Neighbour[]): number {
  let reach = r * BURST_REACH_RADII;
  for (const n of neighbours) {
    const gap = Math.hypot(n.dx, n.dy) - r - n.r;
    reach = Math.min(reach, r + gap / 2);
  }
  return Math.max(r * BURST_MIN_RADII, reach);
}

/** Joins closer together than this are staggered, ms: three in a quarter second read as three bursts. */
export const JOIN_GAP_MS = 90;

/**
 * When a join asked for at `now` should burst, given the time the last burst was set for: at once
 * when the last was long enough ago, else JOIN_GAP_MS after it.
 */
export function joinTime(now: number, lastBurstAt: number): number {
  return Math.max(now, lastBurstAt + JOIN_GAP_MS);
}

/** Tracks which musicians are due a join burst: one fires when a silent musician reaches full speed. */
export class JoinWatch<T> {
  private readonly _armed = new WeakMap<object, boolean>();

  /** One look at a musician: true exactly when it has just reached full speed after being silent (new ones start silent). */
  look(key: T & object, speed: number, atFull: boolean): boolean {
    const armed = this._armed.get(key) ?? true;
    if (speed <= 0) {
      this._armed.set(key, true);
      return false;
    }
    if (atFull && armed) {
      this._armed.set(key, false);
      return true;
    }
    return false;
  }
}
