/** The pictures of the ice itself: the aurora's rays, ice and snow, the igloo's blocks, water, cracks, tracks, the small lights. Drawn in code at load. */

import { glow, LINE, poly, rrPath, seeded, type Ctx } from '../toyshop/toyDraw';

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
/** The line round things that stand in this light: a deep blue, not black. */
export const COLD = '#27305e';

/** A curtain of light: bright at its foot, gone at its top, in rays. White; each curtain gives its own colour. */
export const aurora: Draw = (c, x, y, w, h) => {
  const r = seeded(9);
  for (let i = 0; i < 90; i++) {
    const [cx, half, up] = [x + r() * w, 5 + r() * 24, 0.45 + r() * 0.55];
    const g = c.createLinearGradient(0, y + h, 0, y + h * (1 - up));
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.07, 'rgba(255,255,255,0.3)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.13)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    // A ray that leaves one side comes in at the other: the pieces of a curtain meet.
    for (const off of [-w, 0, w]) c.fillRect(cx - half + off, y, half * 2, h);
  }
};

/** A face of ice: pale at the top, seams and bubbles in it, a white cut edge. */
export const ice: Draw = (c, x, y, w, h) => {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#eaf8ff');
  g.addColorStop(0.5, '#b8e2f6');
  g.addColorStop(1, '#86c4ea');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  const r = seeded(21);
  for (let i = 0; i < 9; i++) {
    c.strokeStyle = i % 3 ? 'rgba(255,255,255,0.55)' : 'rgba(58,120,190,0.3)';
    c.lineWidth = 1.5 + r() * 4;
    const [x0, y0] = [x + r() * w, y + r() * h];
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x0 + (r() - 0.3) * 70, y0 + 24 + r() * 60);
    c.lineTo(x0 + (r() - 0.5) * 110, y0 + 60 + r() * 90);
    c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 30; i++) c.fillRect(x + r() * w, y + r() * h, 3 + r() * 5, 2 + r() * 3);
};

/** Snow that has lain: near white, soft hollows. */
export const snow: Draw = (c, x, y, w, h) => {
  c.fillStyle = '#fbfdff';
  c.fillRect(x, y, w, h);
  const r = seeded(33);
  for (let i = 0; i < 26; i++)
    glow(c, x + r() * w, y + r() * h, 14 + r() * 34, i % 2 ? '176,206,240' : '255,255,255', 0.34);
};

/** Four blocks by five courses of cut snow, each course with its own light. */
export const blocks: Draw = (c, x, y, w, h) => {
  const r = seeded(4);
  const [bw, bh] = [w / 4, h / 5];
  c.fillStyle = '#6f97cf';
  c.fillRect(x, y, w, h);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 4; i++) {
      const [bx, by] = [x + i * bw + 3, y + j * bh + 2.5];
      const g = c.createLinearGradient(bx, by, bx, by + bh);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, r() < 0.5 ? '#c9e0f6' : '#d8e9fa');
      c.fillStyle = g;
      rrPath(c, bx, by, bw - 6, bh - 5, 7);
      c.fill();
    }
};

/** The igloo's mouth: an arch of blocks round a warm hole, a mat, a small lantern. */
export const arch: Draw = (c, x, y, w, h) => {
  const [cx, foot, r] = [x + w / 2, y + h, w / 2 - 3];
  const trace = (k: number): void => {
    c.beginPath();
    c.moveTo(cx - r * k, foot);
    c.lineTo(cx - r * k, foot - h * 0.36 * k);
    c.ellipse(cx, foot - h * 0.36 * k, r * k, h * 0.6 * k, 0, Math.PI, 0);
    c.lineTo(cx + r * k, foot);
    c.closePath();
  };
  trace(1);
  c.fillStyle = '#eef7ff';
  c.fill();
  c.strokeStyle = COLD;
  c.lineWidth = LINE;
  c.stroke();
  c.strokeStyle = '#8fb4e0';
  c.lineWidth = 3;
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * r * 0.7, foot - h * 0.36 + Math.sin(a) * h * 0.42);
    c.lineTo(cx + Math.cos(a) * r, foot - h * 0.36 + Math.sin(a) * h * 0.6);
    c.stroke();
  }
  trace(0.7);
  const g = c.createRadialGradient(cx, foot - h * 0.2, 4, cx, foot - h * 0.2, r);
  g.addColorStop(0, '#fff0b8');
  g.addColorStop(0.4, '#ffbf5e');
  g.addColorStop(1, '#a8502e');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = COLD;
  c.lineWidth = LINE;
  c.stroke();
};

/** Light on the sea: short dashes that meet end to end. */
export const water: Draw = (c, x, y, w, h) => {
  const r = seeded(17);
  for (let i = 0; i < 80; i++) {
    const [cx, cy, l] = [x + r() * w, y + 4 + r() * (h - 8), 14 + r() * 46];
    c.fillStyle = r() < 0.65 ? 'rgba(236,246,255,0.75)' : 'rgba(255,196,186,0.7)';
    for (const off of [-w, 0, w]) {
      c.beginPath();
      c.ellipse(cx + off, cy, l / 2, 1.6 + r() * 1.4, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
};

/** A white soft bar: the ice's lit lip. */
export const gleam: Draw = (c, x, y, w, h) => {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(236,248,255,0.8)');
  g.addColorStop(1, 'rgba(200,226,250,0)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
};

/** Snow blown up into a low bank. */
export const drift: Draw = (c, x, y, w, h) => {
  c.beginPath();
  c.moveTo(x, y + h);
  c.bezierCurveTo(x + w * 0.1, y + h * 0.7, x + w * 0.2, y + h * 0.2, x + w * 0.36, y + h * 0.1);
  c.bezierCurveTo(x + w * 0.52, y, x + w * 0.56, y + h * 0.5, x + w * 0.7, y + h * 0.46);
  c.bezierCurveTo(x + w * 0.84, y + h * 0.42, x + w * 0.9, y + h * 0.8, x + w, y + h);
  c.closePath();
  const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#e2effc');
  g.addColorStop(1, '#a9c6ec');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = 'rgba(60,86,150,0.55)';
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(x + w * 0.44, y + h * 0.22);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.6, x + w * 0.66, y + h * 0.66);
  c.stroke();
};

/** Bergs on the horizon, small and pale. */
export const bergs: Draw = (c, x, y, w, h) => {
  const one = (cx: number, half: number, up: number, k: number): void => {
    const f = y + h;
    poly(
      c,
      [
        [cx - half, f],
        [cx - half * 0.86, f - up * 0.5],
        [cx - half * 0.3, f - up],
        [cx + half * 0.1, f - up * 0.8],
        [cx + half * 0.5, f - up * 0.86],
        [cx + half, f],
      ],
      k ? '#cfe3f6' : '#b7d2ee',
      0,
    );
    c.fillStyle = 'rgba(96,140,204,0.5)';
    c.beginPath();
    c.moveTo(cx + half * 0.1, f - up * 0.8);
    c.lineTo(cx + half * 0.5, f - up * 0.86);
    c.lineTo(cx + half, f);
    c.lineTo(cx + half * 0.2, f);
    c.fill();
  };
  one(x + w * 0.2, w * 0.17, h * 0.55, 0);
  one(x + w * 0.52, w * 0.13, h * 0.9, 1);
  one(x + w * 0.82, w * 0.15, h * 0.42, 0);
};
