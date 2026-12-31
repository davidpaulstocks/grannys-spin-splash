/** The Desert's painted surfaces: the tent's front and its scalloped edge, banded rock, courses of stone, a carved column, a camel's print (canvas, at load). */

import { INK, paint, poly, seeded, shade, type Ctx } from '../toyshop/toyDraw';

/** The tent's front: striped cloth, the flaps tied back from a warm lamplit inside. */
export function tentFront(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 12;
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? '#fff0d2' : '#f2747a';
    c.fillRect(x + (w * i) / n, y, w / n + 1, h);
  }
  c.beginPath();
  c.moveTo(x + w * 0.34, y + h);
  c.quadraticCurveTo(x + w * 0.36, y + h * 0.2, x + w * 0.5, y + h * 0.1);
  c.quadraticCurveTo(x + w * 0.64, y + h * 0.2, x + w * 0.66, y + h);
  c.closePath();
  const g = c.createRadialGradient(x + w / 2, y + h * 0.62, 4, x + w / 2, y + h * 0.62, h * 0.8);
  g.addColorStop(0, '#ffe08a');
  g.addColorStop(0.5, '#e98a4a');
  g.addColorStop(1, '#8e3f5e');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  for (const s of [-1, 1]) {
    const m = x + w / 2;
    poly(c, [[m + s * w * 0.02, y + h * 0.06], [m + s * w * 0.2, y + h * 0.08], [m + s * w * 0.21, y + h], [m + s * w * 0.15, y + h], [m + s * w * 0.165, y + h * 0.6]], '#38b6ac', 3.4);
    c.fillStyle = '#ffd46a';
    c.fillRect(m + s * w * 0.18 - 14, y + h * 0.56, 28, 9);
  }
}

/** The roof's scalloped edge with its tassels. */
export function valance(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const [l, r] = [x + (w * i) / n, x + (w * (i + 1)) / n];
    c.beginPath();
    c.moveTo(l, y);
    c.lineTo(r, y);
    c.lineTo(r, y + h * 0.4);
    c.quadraticCurveTo((l + r) / 2, y + h * 1.1, l, y + h * 0.4);
    c.closePath();
    paint(c, l, y, r - l, h, i % 2 ? '#ffd067' : '#2fb0a6', 2.6);
  }
}

/** Banded red rock. */
export function rock(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(17);
  const cols = ['#dd7a5a', '#c9614f', '#eb9468', '#b8544f', '#d87052', '#f0a878'];
  let top = y;
  let i = 0;
  while (top < y + h) {
    const t = 13 + r() * 24;
    const [a, b] = [r() * 6, 3 + r() * 5];
    c.fillStyle = cols[i++ % cols.length] ?? '#e8936c';
    c.beginPath();
    for (let px = 0; px <= w; px += 8) c.lineTo(x + px, top + Math.sin(px * 0.035 + a) * b);
    c.lineTo(x + w, y + h);
    c.lineTo(x, y + h);
    c.fill();
    c.strokeStyle = 'rgba(120,46,70,0.4)';
    c.lineWidth = 2.6;
    c.beginPath();
    for (let px = 0; px <= w; px += 8) c.lineTo(x + px, top + Math.sin(px * 0.035 + a) * b);
    c.stroke();
    top += t;
  }
  c.lineCap = 'round';
  for (let k = 0; k < 22; k++) {
    const [px, py, l] = [x + r() * w, y + r() * h, 10 + r() * 26];
    c.strokeStyle = k % 2 ? 'rgba(255,200,150,0.22)' : 'rgba(110,40,68,0.4)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + (r() - 0.5) * 10, py + l);
    c.stroke();
  }
}

/** Courses of cut stone (a pyramid's face, a beam). */
export function brick(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(9);
  const rows = 11;
  c.fillStyle = '#b87a62';
  c.fillRect(x, y, w, h);
  for (let i = 0; i < rows; i++)
    for (let k = -1; k < 8; k++) {
      const [bw, bh] = [w / 7, h / rows];
      const [px, py] = [x + (k + (i % 2 ? 0.5 : 0)) * bw, y + i * bh];
      c.fillStyle = shade('#f4c08c', 0.88 + r() * 0.26);
      c.fillRect(px + 1.5, py + 1.5, bw - 3, bh - 3);
      c.fillStyle = 'rgba(255,240,206,0.5)';
      c.fillRect(px + 1.5, py + 1.5, bw - 3, 3);
    }
}

/** A column unrolled: a carved cap, a shaft of picture signs in bands, a plain foot. */
export function stone(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#eab88c';
  c.fillRect(x, y, w, h);
  const r = seeded(3);
  c.fillStyle = '#3fb3a8';
  c.fillRect(x, y, w, h * 0.12);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#ffd06a' : '#e4635e';
    c.beginPath();
    c.moveTo(x + (w * i) / 9, y + h * 0.12);
    c.lineTo(x + (w * (i + 0.5)) / 9, y + 4);
    c.lineTo(x + (w * (i + 1)) / 9, y + h * 0.12);
    c.fill();
  }
  c.strokeStyle = 'rgba(140,74,72,0.85)';
  c.fillStyle = 'rgba(140,74,72,0.85)';
  c.lineWidth = 4;
  c.lineCap = 'round';
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 5; k++) {
      const [px, py] = [x + w * (0.1 + k * 0.2), y + h * (0.24 + i * 0.17)];
      const what = Math.floor(r() * 4);
      c.beginPath();
      if (what === 0) c.arc(px, py, 8, 0, Math.PI * 2);
      else if (what === 1) for (let q = -2; q <= 2; q++) c.lineTo(px + q * 6, py + (q % 2 ? -5 : 5));
      else if (what === 2) c.ellipse(px, py, 11, 5, 0, 0, Math.PI * 2);
      else {
        c.moveTo(px, py + 11);
        c.lineTo(px, py - 8);
        c.lineTo(px + 9, py - 11);
      }
      c.stroke();
    }
  for (const k of [0.15, 0.325, 0.49, 0.66, 0.84]) {
    c.fillStyle = 'rgba(168,92,84,0.55)';
    c.fillRect(x, y + h * k, w, 4);
  }
}

/** A camel's print: two soft toes, a lit rim on the far side. */
export function print(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const s of [-1, 1]) {
    c.fillStyle = 'rgba(255,236,200,0.75)';
    c.beginPath();
    c.ellipse(x + w / 2 + s * w * 0.19 + 3, y + h * 0.5 + 3, w * 0.19, h * 0.38, s * 0.16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(168,92,96,0.72)';
    c.beginPath();
    c.ellipse(x + w / 2 + s * w * 0.19, y + h * 0.48, w * 0.17, h * 0.36, s * 0.16, 0, Math.PI * 2);
    c.fill();
  }
}
