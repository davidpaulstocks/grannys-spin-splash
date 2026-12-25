/** Where the teaching trail's dots go along a straight stretch (pure, unit-tested). */

/** Points every `gap` px from (x0, y0) to (x1, y1), the end included, at most `max`. */
export function trailDots(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  gap: number,
  max: number,
): { x: number; y: number }[] {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (gap <= 0 || max <= 0) return [];
  const n = Math.min(max, Math.max(1, Math.floor(len / gap)));
  const out: { x: number; y: number }[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    out.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t });
  }
  return out;
}
