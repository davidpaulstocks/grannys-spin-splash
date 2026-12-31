/** The small moving things of the Jungle, painted in code: the falling water, its foam, a firefly, a blue butterfly (wings open and half shut), a pair of eyes in the leaves. */

import { glow, INK, seeded, type Ctx } from '../toyshop/toyDraw';

export type Friend = 'fall' | 'foam' | 'fly' | 'morpho' | 'morpho_shut' | 'eyes';

/** The water: long pale streaks that meet themselves at the ends, softer at both sides. */
function fall(c: Ctx, w: number, h: number): void {
  c.fillStyle = '#8fdcf0';
  c.fillRect(0, 0, w, h);
  const r = seeded(19);
  c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * w;
    const [y, l] = [r() * h, h * (0.2 + r() * 0.5)];
    c.strokeStyle = ['rgba(255,255,255,0.85)', 'rgba(214,247,255,0.8)', 'rgba(79,172,214,0.5)'][i % 3] as string;
    c.lineWidth = 2 + r() * 5;
    for (const d of [-h, 0, h]) {
      c.beginPath();
      c.moveTo(x, y + d);
      c.lineTo(x, y + d + l);
      c.stroke();
    }
  }
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.12, 'rgba(0,0,0,0.95)');
  g.addColorStop(0.88, 'rgba(0,0,0,0.95)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
}

function foam(c: Ctx, w: number, h: number): void {
  for (const [x, y, q] of [[0.3, 0.6, 0.24], [0.68, 0.62, 0.24], [0.5, 0.42, 0.3]] as const) {
    const g = c.createRadialGradient(x * w, y * h, 1, x * w, y * h, q * w);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.65, 'rgba(236,252,255,0.9)');
    g.addColorStop(1, 'rgba(210,245,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
}

function morpho(c: Ctx, w: number, h: number, open: number): void {
  const [cx, cy] = [w / 2, h / 2];
  for (const s of [-1, 1])
    for (const [dy, a, b, tilt] of [[-0.12, 0.23, 0.2, -0.5], [0.18, 0.17, 0.15, 0.5]] as const) {
      const rx = a * w * open;
      c.beginPath();
      c.ellipse(cx + s * (rx + 2), cy + dy * h, rx, b * h, s * tilt * open, 0, 7);
      const g = c.createRadialGradient(cx, cy, 2, cx, cy, w * 0.46);
      g.addColorStop(0, '#9fe6ff');
      g.addColorStop(0.6, '#3f9df2');
      g.addColorStop(1, '#3559c8');
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = INK;
      c.stroke();
    }
  c.fillStyle = INK;
  c.beginPath();
  c.ellipse(cx, cy, 4, h * 0.24, 0, 0, 7);
  c.fill();
}

function eyes(c: Ctx, w: number, h: number): void {
  for (const s of [-1, 1]) {
    c.fillStyle = '#fff6b8';
    c.beginPath();
    c.ellipse(w / 2 + s * w * 0.24, h / 2, w * 0.18, h * 0.42, 0, 0, 7);
    c.fill();
    c.fillStyle = INK;
    c.beginPath();
    c.ellipse(w / 2 + s * w * 0.21, h / 2 + 2, w * 0.075, h * 0.26, 0, 0, 7);
    c.fill();
  }
}

export function drawFriend(c: Ctx, what: Friend, w: number, h: number): void {
  if (what === 'fall') fall(c, w, h);
  else if (what === 'foam') foam(c, w, h);
  else if (what === 'eyes') eyes(c, w, h);
  else if (what === 'fly') {
    glow(c, w / 2, h / 2, w / 2, '232,255,120', 0.75);
    glow(c, w / 2, h / 2, w * 0.2, '255,255,226', 1);
  } else morpho(c, w, h, what === 'morpho' ? 1 : 0.38);
}
