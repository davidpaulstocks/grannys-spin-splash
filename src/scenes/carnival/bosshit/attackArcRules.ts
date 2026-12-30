/** The throw's ground arc (pure, unit-tested): a dotted curve from the boss to the ring where the thing will land. */

export interface Pt {
  x: number;
  y: number;
}

/** Dots along the arc, and how far above the straight line its middle rises (share of the length). */
export const ARC = { dots: 9, lift: 0.3, dotPx: 16, depth: 40.4, marchPerS: 0.9 } as const;

/** The point `u` (0..1) along a quadratic curve from `a` to `b` bowed upward. */
export function arcPoint(a: Pt, b: Pt, u: number, lift: number = ARC.lift): Pt {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2 - len * lift;
  const v = 1 - u;
  return {
    x: v * v * a.x + 2 * v * u * cx + u * u * b.x,
    y: v * v * a.y + 2 * v * u * cy + u * u * b.y,
  };
}

/** The dots' look: bigger and brighter nearer the landing, marching toward it. `i` of `n`, `clockS` seconds, `k` how near the throw is (0..1). */
export function dotLook(
  i: number,
  n: number,
  clockS: number,
  k: number,
): { u: number; scale: number; alpha: number } {
  const u = (((i / n + clockS * ARC.marchPerS) % 1) + 1) % 1;
  return { u, scale: 0.55 + 0.7 * u, alpha: Math.min(1, (0.25 + 0.6 * k) * (0.35 + 0.65 * u)) };
}
