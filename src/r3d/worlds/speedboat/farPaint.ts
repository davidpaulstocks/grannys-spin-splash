/** What lies ahead of the Speedboat, painted at load onto the stage's sheet: the sun, the suspension bridge, the harbour town, a yacht, a lamp's glow and the harbour posts. */

import { box, glow, INK, oval, paint, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

export function light(c: Ctx, x: number, y: number, w: number, h: number): void {
  glow(c, x + w / 2, y + h / 2, w / 2, '255,255,255', 0.9);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(x + w / 2, y + h / 2, w * 0.13, 0, Math.PI * 2);
  c.fill();
}

export function sun(c: Ctx, x: number, y: number, w: number, h: number): void {
  glow(c, x + w / 2, y + h / 2, w / 2, '255,236,160', 0.6);
  c.fillStyle = '#fffdf0';
  c.beginPath();
  c.arc(x + w / 2, y + h / 2, w * 0.3, 0, Math.PI * 2);
  c.fill();
}

/** A coral suspension bridge: two towers, the great cables, hangers, the road across the whole width. */
export function bridge(c: Ctx, x: number, y: number, w: number, h: number): void {
  const road = y + h * 0.62;
  const towers = [0.245, 0.755];
  const top = y + h * 0.06;
  const cable = (u: number): number => {
    const [a = 0, b = 1] = towers;
    if (u >= a && u <= b) {
      const k = ((u - a) / (b - a)) * 2 - 1;
      return road - 12 - (road - 12 - top) * k * k;
    }
    const k = u < a ? u / a : (1 - u) / (1 - b);
    return road - 6 - (road - 6 - top) * k ** 1.7;
  };
  // Hangers, then the cables over them.
  c.strokeStyle = '#a34b5c';
  c.lineWidth = 2.4;
  for (let i = 1; i < 40; i++) {
    const u = i / 40;
    c.beginPath();
    c.moveTo(x + w * u, cable(u));
    c.lineTo(x + w * u, road);
    c.stroke();
  }
  const line = [...Array(61).keys()].map((i): [number, number] => [x + (w * i) / 60, cable(i / 60)]);
  stroke(c, line, '#ff8d6b', 5);
  for (const u of towers) {
    const cx = x + w * u;
    for (const d of [-1, 1]) box(c, cx + d * 15 - 7, top - 4, 14, y + h - top + 2, 3, '#ff7a5c', 3);
    for (const v of [0.02, 0.24, 0.46]) box(c, cx - 22, top + (road - top) * v, 44, 13, 3, '#ffa07a', 3);
    box(c, cx - 30, y + h - 20, 60, 20, 4, '#8d6f8c', 3);
  }
  box(c, x - 6, road - 5, w + 12, 13, 2, '#ffb489', 3);
  c.fillStyle = '#c95f63';
  c.fillRect(x, road + 6, w, 5);
  for (const u of [0.02, 0.98]) box(c, x + w * u - 13, road + 8, 26, y + h - road, 3, '#8d6f8c', 3);
}

/** The town round the harbour: stacked houses in evening colours, a church dome, a crane, lit windows, the quay. */
export function town(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(63);
  poly(c, [[x, y + h], [x + w * 0.08, y + h * 0.5], [x + w * 0.3, y + h * 0.26], [x + w * 0.52, y + h * 0.36], [x + w * 0.78, y + h * 0.2], [x + w, y + h * 0.6], [x + w, y + h]], '#9a83b4', 0);
  const cols = ['#ffb08a', '#ffd79a', '#f58fa3', '#c9a0d8', '#ffe8c0', '#8fb3d8'];
  const roofs = ['#c8544f', '#8a5a9a', '#d97a48'];
  for (const [n, base, tall] of [[13, 0.74, 0.34], [12, 0.97, 0.42]] as const)
    for (let i = 0; i < n; i++) {
      const bw = (w / n) * (0.86 + 0.2 * r());
      const bh = h * tall * (0.62 + 0.55 * r());
      const bx = x + (i * w) / n;
      const by = y + h * base - bh;
      box(c, bx, by, bw, bh + 6, 2, cols[Math.floor(r() * cols.length)] ?? '#ffb08a', 2);
      if (r() < 0.6) poly(c, [[bx - 2, by + 1], [bx + bw / 2, by - 13], [bx + bw + 2, by + 1]], roofs[i % 3] ?? '#c8544f', 2);
      c.fillStyle = '#fff0a0';
      for (let k = 0; k < 4; k++) if (r() < 0.75) c.fillRect(bx + 5 + (k % 2) * (bw * 0.44), by + 7 + Math.floor(k / 2) * 15, 6, 8);
    }
  const dx = x + w * 0.4;
  box(c, dx - 20, y + h * 0.34, 40, h * 0.28, 2, '#ffe8c0', 2.4);
  c.beginPath();
  c.arc(dx, y + h * 0.34, 20, Math.PI, 0);
  paint(c, dx - 20, y + h * 0.2, 40, 20, '#5fae9c', 2.4);
  box(c, x, y + h * 0.95, w, h * 0.06, 0, '#7a6580', 0);
}

/** A white yacht under sail. */
export function sail(c: Ctx, x: number, y: number, w: number, h: number): void {
  const mx = x + w * 0.52;
  stroke(c, [[mx, y + 4], [mx, y + h * 0.82]], '#7a5a50', 5);
  poly(c, [[mx + 5, y + h * 0.05], [mx + 5, y + h * 0.74], [x + w * 0.94, y + h * 0.74]], '#fff6e2', 3);
  poly(c, [[mx - 6, y + h * 0.12], [mx - 6, y + h * 0.74], [x + w * 0.1, y + h * 0.74]], '#ffb0a0', 3);
  poly(c, [[x + w * 0.02, y + h * 0.82], [x + w * 0.98, y + h * 0.82], [x + w * 0.82, y + h * 0.98], [x + w * 0.18, y + h * 0.98]], '#4a6fb0', 3);
}

/** A harbour post: three tarred piles bound together, a white band, a green lamp on top. Plain wood: nothing to shoot at. */
export function marker(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [u, col] of [[0.22, '#7a5546'], [0.78, '#6b4a42'], [0.5, '#936a50']] as const) stroke(c, [[x + w * (0.5 + (u - 0.5) * 0.5), y + h * 0.24], [x + w * (0.5 + (u - 0.5) * 0.86), y + h * 0.97]], col, 17);
  for (const v of [0.34, 0.62]) box(c, x + w * 0.16, y + h * v, w * 0.68, 13, 4, '#e8dcc0', 3);
  box(c, x + w * 0.3, y + h * 0.17, w * 0.4, 14, 3, '#4b4f66', 3);
  oval(c, x + w * 0.5, y + h * 0.11, 12, 15, '#4fe08c', 3);
  glow(c, x + w * 0.5, y + h * 0.11, w * 0.48, '150,255,190', 0.5);
  c.strokeStyle = INK;
  // Weed and foam at its foot.
  c.fillStyle = '#fffaf0';
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.arc(x + w * (0.08 + i * 0.17), y + h - 6, 9 + (i % 2) * 3, 0, Math.PI * 2);
    c.fill();
  }
}
