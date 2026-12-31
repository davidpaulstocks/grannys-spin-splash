/** What swims, shines and rises Under the Sea, painted at load onto the stage's sheet: fish, the far whale and ridge, the net of light, bubbles, a glow. */

import { INK, oval, paint, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];

function fish(c: Ctx, x: number, y: number, w: number, h: number, col: string, band: string): void {
  c.beginPath();
  c.moveTo(x + w * 0.3, y + h * 0.5);
  c.lineTo(x + w * 0.03, y + h * 0.14);
  c.quadraticCurveTo(x + w * 0.12, y + h * 0.5, x + w * 0.03, y + h * 0.86);
  c.closePath();
  paint(c, x, y, w * 0.3, h, band, 3);
  oval(c, x + w * 0.6, y + h * 0.5, w * 0.37, h * 0.4, col, 3.4);
  c.save();
  c.beginPath();
  c.ellipse(x + w * 0.6, y + h * 0.5, w * 0.35, h * 0.38, 0, 0, 7);
  c.clip();
  c.fillStyle = band;
  c.fillRect(x + w * 0.42, y, w * 0.1, h);
  c.fillRect(x + w * 0.64, y, w * 0.07, h);
  c.restore();
  c.fillStyle = INK;
  c.beginPath();
  c.arc(x + w * 0.83, y + h * 0.42, 4, 0, 7);
  c.fill();
}
/** Little fish that look to the right. */
export const fishA = (c: Ctx, x: number, y: number, w: number, h: number): void => fish(c, x, y, w, h, '#ffe07a', '#ff9a4a');
export const fishB = (c: Ctx, x: number, y: number, w: number, h: number): void => fish(c, x, y, w, h, '#d6f4ff', '#6fb8ff');

/** The great far shape: a whale, all one blue. It looks to the left. */
export function whale(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2f7fc6');
  g.addColorStop(1, '#6fb9ea');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y + h * 0.56);
  c.bezierCurveTo(x + w * 0.04, y + h * 0.16, x + w * 0.42, y + h * 0.1, x + w * 0.66, y + h * 0.36);
  c.quadraticCurveTo(x + w * 0.8, y + h * 0.5, x + w * 0.88, y + h * 0.36);
  c.quadraticCurveTo(x + w * 0.88, y + h * 0.12, x + w, y + h * 0.04);
  c.quadraticCurveTo(x + w * 0.97, y + h * 0.34, x + w * 0.93, y + h * 0.44);
  c.quadraticCurveTo(x + w * 0.99, y + h * 0.5, x + w, y + h * 0.7);
  c.quadraticCurveTo(x + w * 0.9, y + h * 0.56, x + w * 0.85, y + h * 0.56);
  c.quadraticCurveTo(x + w * 0.6, y + h * 0.84, x + w * 0.4, y + h * 0.84);
  c.lineTo(x + w * 0.42, y + h);
  c.quadraticCurveTo(x + w * 0.28, y + h * 0.96, x + w * 0.26, y + h * 0.84);
  c.quadraticCurveTo(x + w * 0.04, y + h * 0.84, x, y + h * 0.56);
  c.fill();
}

/** A strip of far reef, one pale blue cut-out; it meets its mirror at its ends. */
export function ridge(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#cfe9ff');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = 0; i <= 160; i++) {
    const u = i / 160;
    const m = 0.4 + 0.24 * Math.sin(u * Math.PI * 3 + 0.6) + 0.1 * Math.sin(u * 17) + 0.035 * Math.sin(u * 61);
    c.lineTo(x + w * u, y + h * (1 - Math.max(0.1, m)));
  }
  c.lineTo(x + w, y + h);
  c.fill();
  const r = seeded(11);
  for (let i = 0; i < 22; i++) {
    const u = 0.02 + (i / 22) * 0.96;
    const m = 0.4 + 0.24 * Math.sin(u * Math.PI * 3 + 0.6) + 0.1 * Math.sin(u * 17);
    const by = y + h * (1 - Math.max(0.1, m)) + 8;
    const l = h * (0.12 + r() * 0.16);
    for (let k = -2; k <= 2; k++) stroke(c, [[x + w * u, by], [x + w * u + k * l * 0.4, by - l * (1 - Math.abs(k) * 0.16)]], '#ffffff', 8, false);
  }
}

/** One tile of the light the surface throws on the floor: bright seams between round dark cells. It meets itself at its edges. */
export function net(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 128;
  const r = seeded(31);
  const pts = [...Array(11).keys()].map((): Pt => [r() * n, r() * n]);
  const img = new ImageData(n, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let [a, b] = [1e9, 1e9];
      for (const [px, py] of pts) {
        const dx = Math.abs(i - px);
        const dy = Math.abs(j - py);
        const d = Math.hypot(Math.min(dx, n - dx), Math.min(dy, n - dy));
        if (d < a) [a, b] = [d, a];
        else if (d < b) b = d;
      }
      const k = Math.max(0, 1 - (b - a) / 11);
      const o = (j * n + i) * 4;
      img.data[o] = 236;
      img.data[o + 1] = 255;
      img.data[o + 2] = 246;
      img.data[o + 3] = 235 * k * k * (0.55 + 0.45 * Math.min(1, a / 26));
    }
  const t = document.createElement('canvas');
  t.width = t.height = n;
  t.getContext('2d')?.putImageData(img, 0, 0);
  c.drawImage(t, x, y, w, h);
}

export function bubble(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w * 0.46];
  const g = c.createRadialGradient(cx, cy, r * 0.4, cx, cy, r);
  g.addColorStop(0, 'rgba(200,244,255,0.1)');
  g.addColorStop(0.8, 'rgba(206,246,255,0.36)');
  g.addColorStop(1, 'rgba(255,255,255,0.95)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, r, 0, 7);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.beginPath();
  c.ellipse(cx - r * 0.4, cy - r * 0.42, r * 0.24, r * 0.15, -0.7, 0, 7);
  c.fill();
}

export function glow(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
