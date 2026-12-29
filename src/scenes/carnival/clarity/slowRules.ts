/** When the last stretch of a flight slows down, and by how much (pure, unit-tested). */

import { NEAR_SLOW as N } from './clarity.data';

export interface Body {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** The villain, a golden creature, a prize. */
  readonly big?: boolean;
  readonly boss?: boolean;
}

export interface Coming {
  /** Where it is, where it will come down, and how wide it hits. */
  readonly x: number;
  readonly y: number;
  readonly endX: number;
  readonly endY: number;
  readonly reach: number;
  readonly power: number;
}

/** How far the way from (x, y) to its end passes from `b`'s middle. */
export function passes(c: Coming, b: Body): number {
  const [dx, dy] = [c.endX - c.x, c.endY - c.y];
  const len2 = dx * dx + dy * dy;
  const k = len2 > 0 ? ((b.x - c.x) * dx + (b.y - c.y) * dy) / len2 : 0;
  const on = Math.max(0, Math.min(1, k));
  return Math.hypot(b.x - c.x - dx * on, b.y - c.y - dy * on);
}

/** Why this flight is worth slowing: it is about to hit something big, or to miss by a whisker; null when neither. */
export function worthSlowing(c: Coming, bodies: readonly Body[]): 'big' | 'near' | null {
  let near = false;
  for (const b of bodies) {
    const gap = passes(c, b) - b.r - c.reach;
    if (gap <= 0) {
      if (b.boss) return c.power >= N.bossPower ? 'big' : null;
      // It hits: only a big one is worth it, whatever it also brushes past.
      return b.big ? 'big' : null;
    }
    if (!b.boss && gap <= N.nearPx) near = true;
  }
  return near ? 'near' : null;
}

/** The world's speed `sinceMs` after the slow stretch ended: easing back to 1. */
export function easeBack(sinceMs: number): number {
  const k = Math.max(0, Math.min(1, sinceMs / N.easeMs));
  return N.scale + (1 - N.scale) * k * k * (3 - 2 * k);
}

/** Whether the last slow stretch was long enough ago. */
export const rested = (sinceMs: number): boolean => sinceMs >= N.coolMs;
