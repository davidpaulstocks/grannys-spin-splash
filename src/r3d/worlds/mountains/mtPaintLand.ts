/** The Mountains' far land, painted in code: the blue range, the pine forest of the valley, the meadow's rim. */

import { INK, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];
const TAU = Math.PI * 2;

/** The farthest range: small jagged tops, blue with distance, each with a cap of snow. Its two ends meet. */
export function range(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(17);
  const n = 11;
  const tops = [...Array(n).keys()].map((i) => ({
    at: x + ((i + 0.5) * w) / n,
    up: h * (0.42 + 0.5 * r()),
    half: (w / n) * (0.86 + r() * 0.4),
    lean: (r() - 0.5) * 14,
  }));
  c.fillStyle = '#a9bce2';
  c.fillRect(x, y + h * 0.78, w, h * 0.3);
  const draw = (q: (typeof tops)[number], dx: number): void => {
    const [px, top, foot] = [q.at + dx, y + h - q.up, y + h + 4];
    const l: Pt = [px - q.half, foot];
    const m: Pt = [px + q.lean, top];
    const e: Pt = [px + q.half, foot];
    const cut: Pt = [px + q.half * 0.12, foot];
    const fill = (pts: readonly Pt[], col: string): void => {
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.fillStyle = col;
      c.fill();
    };
    fill([l, m, cut], '#bccbec');
    fill([cut, m, e], '#92a6d6');
    const at = (a: Pt, b: Pt, k: number): Pt => [
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
    ];
    fill([m, at(m, l, 0.42), at(m, cut, 0.3), at(m, l, 0.2), at(m, cut, 0.46)], '#ffffff');
    fill([m, at(m, cut, 0.46), at(m, e, 0.24), at(m, cut, 0.62), at(m, e, 0.42)], '#dfe9fb');
    stroke(c, [l, m, e], 'rgba(74,84,140,0.6)', 2.2, false);
  };
  for (const q of [...tops].sort((a, b) => b.up - a.up)) for (const dx of [-w, 0, w]) draw(q, dx);
}

/** One small fir as a stack of skirts. */
function fir(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  col: string,
  line: number,
  tiers = 4,
): void {
  for (let i = 0; i < tiers; i++) {
    const [a, b] = [(tiers - 1 - i) / tiers, (tiers - 1 - i) / tiers + 0.42];
    const half = (w / 2) * (0.42 + 0.58 * ((tiers - 1 - i) / Math.max(1, tiers - 1)));
    const [top, low] = [foot - h * (1 - a), foot - h * (1 - Math.min(1, b))];
    poly(
      c,
      [
        [x, top],
        [x + half, low],
        [x + half * 0.4, low - h * 0.02],
        [x, low + h * 0.02],
        [x - half * 0.4, low - h * 0.02],
        [x - half, low],
      ],
      shade(col, 1 + i * 0.05),
      line,
    );
  }
}

/** The valley's forest: a crowd of firs, dark and cool, two rows deep. Its two ends meet. */
export function forest(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(29);
  for (const [n, up, col] of [
    [19, 1, '#5f9aa0'],
    [23, 0.74, '#4c8a82'],
  ] as const) {
    const all = [...Array(n).keys()].map((i) => ({
      at: x + ((i + 0.3 + r() * 0.4) * w) / n,
      h: h * up * (0.72 + 0.26 * r()),
      w: (w / n) * (1.3 + r() * 0.5),
    }));
    for (const q of all)
      for (const dx of [-w, 0, w]) fir(c, q.at + dx, y + h + 6, q.w, q.h, col, 1.8);
  }
}

/** The meadow's far lip: tufts of grass against the valley. Its two ends meet. */
export function rim(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(43);
  const n = 34;
  const tufts = [...Array(n).keys()].map((i) => ({
    at: x + ((i + 0.5) * w) / n,
    up: h * (0.42 + r() * 0.4),
    rx: (w / n) * (0.9 + r() * 0.5),
  }));
  for (const [grow, col] of [
    [3, INK],
    [0, '#8fcb68'],
  ] as const)
    for (const t of tufts)
      for (const dx of [-w, 0, w]) {
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(t.at + dx, y + h, t.rx + grow, t.up + grow, 0, Math.PI, TAU);
        c.fill();
      }
  c.fillStyle = 'rgba(236,255,170,0.5)';
  for (const t of tufts)
    for (const dx of [-w, 0, w]) {
      c.beginPath();
      c.ellipse(
        t.at + dx - t.rx * 0.25,
        y + h - t.up * 0.62,
        t.rx * 0.5,
        t.up * 0.26,
        -0.2,
        0,
        TAU,
      );
      c.fill();
    }
}
