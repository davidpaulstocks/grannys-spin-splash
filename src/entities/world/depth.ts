/** Depth on the wall (the Show): how large a row is, far rows smaller. Pure. */

/** The size of row `rank` (0 the far top row) of `rows`, as a multiple of a near instrument's. */
export function rowScale(rank: number, rows: number, depth: number): number {
  if (rows <= 1) return 1;
  return 1 - depth * (1 - Math.min(rows - 1, Math.max(0, rank)) / (rows - 1));
}
