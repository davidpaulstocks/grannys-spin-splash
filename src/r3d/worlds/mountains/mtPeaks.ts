/** The Mountains' peaks as real faceted bodies: sharp ridges, bowls between them, snow that lies lower in the bowls, a lit side and a blue one. Beyond the rim, their feet in the valley. */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import type { Builder } from '../../diorama/stageBuilder';
import { PEAKS, ROCK as R, type Peak } from './mountains.data';
import { blend, dot, pick, type P3 } from './mtKit';
import { litBy, peakPoint, snowOn } from './mtRules';

const FROM = -Math.PI / 2 - 0.1;
const SPAN = Math.PI + 0.2;

function peak(b: Builder, s: Stage, p: Peak): void {
  const at = standAt(s, { x: pick(s, p.x), z: p.z, h: pick(s, p.h) });
  const h = at.h * (1 + R.sink);
  const foot = s.floorY - at.h * R.sink;
  const angle = (i: number): number => FROM + (SPAN * i) / R.segs;
  const spot = (i: number, r: number, out = 0): P3 => {
    const [x, y, z] = peakPoint(p, angle(i), r / R.rows);
    const k = 1 + out / Math.max(0.12, Math.hypot(x, z));
    return [at.x + x * h * k, foot + (y + (r === 0 ? out * 1.6 : 0)) * h, at.z + z * h * k];
  };
  // Its Ink edge, a hair wider than itself.
  const edge = [...Array(R.rows + 1).keys()].map((r) =>
    [...Array(R.segs + 1).keys()].map((i) => dot(b, spot(i, r, 0.012), R.ink, R.haze)),
  );
  for (let r = 0; r < R.rows; r++)
    for (let i = 0; i < R.segs; i++)
      b.quad(
        edge[r]?.[i] ?? 0,
        edge[r]?.[i + 1] ?? 0,
        edge[r + 1]?.[i + 1] ?? 0,
        edge[r + 1]?.[i] ?? 0,
      );
  // Every facet one flat colour: its own three points.
  const facet = (q: readonly [P3, P3, P3], down: number, turn: number): void => {
    const [u, v] = [q[1].map((n, i) => n - (q[0][i] ?? 0)), q[2].map((n, i) => n - (q[0][i] ?? 0))];
    const c = (i: number, j: number): number =>
      (u[i] ?? 0) * (v[j] ?? 0) - (u[j] ?? 0) * (v[i] ?? 0);
    const n: [number, number, number] = [c(1, 2), c(2, 0), c(0, 1)];
    const lit = litBy(n[2] < 0 ? [-n[0], -n[1], -n[2]] : n);
    const rock = blend(R.dark, R.lit, lit);
    const rgb = snowOn(p, down, turn)
      ? blend(R.snowDark, R.snowLit, Math.min(1, lit * 1.25))
      : down > 0.86
        ? blend(rock, R.turf, 0.6)
        : rock;
    const ids = q.map((one) => dot(b, one, rgb, R.haze));
    b.index.push(ids[0] ?? 0, ids[1] ?? 0, ids[2] ?? 0);
  };
  for (let r = 0; r < R.rows; r++)
    for (let i = 0; i < R.segs; i++) {
      const [a, c, d, e] = [spot(i, r), spot(i + 1, r), spot(i + 1, r + 1), spot(i, r + 1)];
      const mid = angle(i + 0.5);
      const down = (r + 0.5) / R.rows;
      if (r > 0) facet((i + r) % 2 ? [a, c, d] : [a, c, e], down - 0.03, mid);
      facet((i + r) % 2 && r > 0 ? [a, d, e] : r > 0 ? [c, d, e] : [a, d, e], down + 0.03, mid);
    }
}

export function peaks(b: Builder, s: Stage, full: boolean): void {
  PEAKS.forEach((p, i) => {
    if (full || i !== 2) peak(b, s, p);
  });
}
