/** When a level-up's wash reaches each creature (pure, unit-tested): a ring running out from the big icon, the nearest first. */

/** The delay (ms) before each point is reached by a ring from `origin` at `speedPxS`, never later than `maxMs`. */
export function rippleDelays(
  points: readonly { x: number; y: number }[],
  origin: { x: number; y: number },
  speedPxS: number,
  maxMs: number,
): number[] {
  return points.map((p) => {
    const d = Math.hypot(p.x - origin.x, p.y - origin.y);
    return Math.round(Math.min(maxMs, (d / Math.max(1, speedPxS)) * 1000));
  });
}

/** How far the ring must run to pass the farthest corner of a box from `origin`. */
export function rippleReach(
  origin: { x: number; y: number },
  box: { left: number; right: number; top: number; bottom: number },
): number {
  const dx = Math.max(origin.x - box.left, box.right - origin.x);
  const dy = Math.max(origin.y - box.top, box.bottom - origin.y);
  return Math.hypot(dx, dy);
}
