/** The shape of a paint droplet and its colour bands (pure, unit-tested): a teardrop, point up. */

/** A point. */
export interface DropPoint {
  readonly x: number;
  readonly y: number;
}

/** How tall the droplet's tip stands above the circle's centre, in radii. */
export const DROP_TIP_RADII = 1.7;
/** How many points trace the round part. */
const ARC_STEPS = 24;

/** The teardrop of a droplet whose round part has radius `r`, centred on (0, 0): tip up, round bottom. */
export function dropPolygon(r: number): DropPoint[] {
  const beta = Math.acos(1 / DROP_TIP_RADII);
  const start = -(Math.PI / 2 - beta);
  const end = (3 * Math.PI) / 2 - beta;
  const points: DropPoint[] = [{ x: 0, y: -r * DROP_TIP_RADII }];
  for (let i = 0; i <= ARC_STEPS; i++) {
    const a = start + ((end - start) * i) / ARC_STEPS;
    points.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
  }
  return points;
}

/** The part of `poly` between heights `y0` and `y1` (Sutherland-Hodgman against two horizontal lines). */
export function clipBand(poly: readonly DropPoint[], y0: number, y1: number): DropPoint[] {
  const clip = (input: readonly DropPoint[], keep: (p: DropPoint) => boolean, edge: number) => {
    const out: DropPoint[] = [];
    input.forEach((cur, i) => {
      const prev = input[(i + input.length - 1) % input.length] as DropPoint;
      if (keep(cur) !== keep(prev)) {
        const t = (edge - prev.y) / (cur.y - prev.y);
        out.push({ x: prev.x + (cur.x - prev.x) * t, y: edge });
      }
      if (keep(cur)) out.push(cur);
    });
    return out;
  };
  return clip(
    clip(poly, (p) => p.y >= y0, y0),
    (p) => p.y <= y1,
    y1,
  );
}

/** The heights of `n` equal bands from the droplet's top to its bottom, as [top, bottom] pairs. */
export function bandEdges(r: number, n: number): [number, number][] {
  const top = -r * DROP_TIP_RADII;
  const step = (r - top) / Math.max(1, n);
  return Array.from({ length: Math.max(1, n) }, (_, i) => [top + i * step, top + (i + 1) * step]);
}
