/** What hangs over the moon base, painted at load onto the stage's sheet: the Earth, a ringed planet, an old station, rocks adrift, stars, the far hills. */

import { INK, LINE, paint, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
type Pt = readonly [number, number];

const disc = (c: Ctx, x: number, y: number, r: number): void => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
};

/** A soft closed shape through points round a middle. */
function land(c: Ctx, cx: number, cy: number, pts: readonly Pt[], col: string): void {
  c.beginPath();
  const at = (i: number): Pt => {
    const [a, b] = pts[(i + pts.length) % pts.length] as Pt;
    return [cx + a, cy + b];
  };
  const mid = (i: number): Pt => {
    const [a, b] = [at(i), at(i + 1)];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  c.moveTo(...mid(-1));
  for (let i = 0; i < pts.length; i++) c.quadraticCurveTo(...at(i), ...mid(i));
  c.fillStyle = col;
  c.fill();
}

/** The Earth, blue and bright, with a halo of air. */
export function earth(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w * 0.4];
  const halo = c.createRadialGradient(cx, cy, r * 0.9, cx, cy, w * 0.5);
  halo.addColorStop(0, 'rgba(150,226,255,0.85)');
  halo.addColorStop(0.35, 'rgba(110,190,255,0.35)');
  halo.addColorStop(1, 'rgba(90,150,255,0)');
  c.fillStyle = halo;
  c.fillRect(x, y, w, h);
  c.save();
  disc(c, cx, cy, r);
  const sea = c.createRadialGradient(cx - r * 0.4, cy - r * 0.5, r * 0.1, cx, cy, r * 1.05);
  sea.addColorStop(0, '#8fe4ff');
  sea.addColorStop(0.5, '#3aa2f0');
  sea.addColorStop(1, '#2463c4');
  c.fillStyle = sea;
  c.fill();
  c.clip();
  const s = r / 100;
  const k = (pts: readonly Pt[]): Pt[] => pts.map(([a, b]) => [a * s, b * s] as const);
  const green = '#62cf74';
  // Europe and Africa facing us, the Americas going round the edge.
  land(c, cx, cy, k([[-34, -78], [4, -86], [40, -74], [62, -50], [34, -44], [22, -34], [-6, -38], [-22, -30], [-40, -40], [-30, -56]]), green);
  land(c, cx, cy, k([[-38, -20], [0, -28], [30, -18], [52, 6], [36, 14], [30, 44], [10, 76], [-6, 60], [-8, 30], [-34, 18], [-48, 0]]), green);
  land(c, cx, cy, k([[-104, -40], [-80, -48], [-70, -20], [-86, 0], [-70, 26], [-78, 58], [-104, 50]]), green);
  land(c, cx, cy, k([[70, 10], [96, 0], [104, 30], [82, 40]]), green);
  land(c, cx, cy, k([[-20, -12], [10, -18], [32, -6], [10, 4], [-22, 4]]), '#f2d98a');
  c.fillStyle = '#ffffff';
  land(c, cx, cy, k([[-40, -100], [0, -90], [44, -98], [30, -110], [-30, -112]]), '#ffffff');
  c.globalAlpha = 0.88;
  for (const [px, py, pw] of [[-60, -14, 46], [44, -22, 50], [-14, 36, 60], [56, 58, 40], [-52, 62, 34], [10, -60, 34]] as const)
    for (const [dx, dy, dr] of [[-0.4, 0, 0.13], [-0.12, -0.05, 0.19], [0.2, -0.01, 0.16], [0.44, 0.03, 0.1]] as const) {
      disc(c, cx + (px + dx * pw) * s, cy + (py + dy * pw) * s, dr * pw * s);
      c.fill();
    }
  c.globalAlpha = 1;
  const night = c.createLinearGradient(cx - r * 0.5, cy - r * 0.6, cx + r * 0.9, cy + r * 0.8);
  night.addColorStop(0.45, 'rgba(24,20,90,0)');
  night.addColorStop(1, 'rgba(24,20,90,0.62)');
  c.fillStyle = night;
  c.fillRect(x, y, w, h);
  c.restore();
  disc(c, cx, cy, r);
  c.lineWidth = 4;
  c.strokeStyle = 'rgba(214,246,255,0.9)';
  c.stroke();
}

/** A great striped world with rings round it. */
export function planet(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, h * 0.36];
  const ring = (from: number, to: number): void => {
    for (const [k, col, lw] of [[1, INK, 0.2], [1, '#ffc7e6', 0.15], [0.93, '#ff8fc4', 0.05]] as const) {
      c.beginPath();
      c.ellipse(cx, cy, w * 0.44 * k, h * 0.2 * k, -0.28, from, to);
      c.lineWidth = r * lw * 1.6;
      c.strokeStyle = col;
      c.stroke();
    }
  };
  ring(Math.PI, TAU);
  c.save();
  disc(c, cx, cy, r);
  c.fillStyle = '#ffb45c';
  c.fill();
  c.clip();
  c.translate(cx, cy);
  c.rotate(-0.28);
  for (const [yy, hh, col] of [[-0.95, 0.3, '#ff8f4a'], [-0.42, 0.2, '#ffe2a4'], [-0.02, 0.26, '#ff9a55'], [0.42, 0.16, '#ffe2a4'], [0.7, 0.4, '#f0704a']] as const) {
    c.fillStyle = col;
    c.fillRect(-r * 1.1, yy * r, r * 2.2, hh * r);
  }
  c.restore();
  c.save();
  disc(c, cx, cy, r);
  c.clip();
  const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, 'rgba(255,255,255,0.35)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(50,16,90,0.6)');
  c.fillStyle = g;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);
  c.restore();
  disc(c, cx, cy, r);
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  ring(0, Math.PI);
}

/** The old station: a wheel with four spokes, its windows lit. */
export function station(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w * 0.38];
  for (const a of [0.4, 0.4 + Math.PI / 2]) stroke(c, [[cx - Math.cos(a) * r, cy - Math.sin(a) * r], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], '#b9c4ea', 9);
  for (const [col, lw] of [[INK, 26], ['#e6ebff', 19]] as const) {
    disc(c, cx, cy, r);
    c.lineWidth = lw;
    c.strokeStyle = col;
    c.stroke();
  }
  for (let i = 0; i < 16; i++) {
    disc(c, cx + Math.cos((i / 16) * TAU) * r, cy + Math.sin((i / 16) * TAU) * r, 4);
    c.fillStyle = i % 4 ? '#ffd23c' : '#ff6aa8';
    c.fill();
  }
  disc(c, cx, cy, w * 0.13);
  paint(c, cx - w * 0.13, cy - w * 0.13, w * 0.26, w * 0.26, '#7ee0e8');
}

function rocky(c: Ctx, x: number, y: number, w: number, h: number, seed: number, col: string, pits: readonly (readonly [number, number, number])[]): void {
  const r = seeded(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU;
    const k = 0.42 + r() * 0.07;
    pts.push([x + w / 2 + Math.cos(a) * w * k, y + h / 2 + Math.sin(a) * h * k]);
  }
  poly(c, pts, col);
  for (const [px, py, pr] of pits) {
    c.beginPath();
    c.ellipse(x + w * px, y + h * py, w * pr, h * pr * 0.9, 0.3, 0, TAU);
    c.fillStyle = shade(col, 0.72);
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = shade(col, 1.4);
    c.stroke();
  }
}
export const asteroidA = (c: Ctx, x: number, y: number, w: number, h: number): void => rocky(c, x, y, w, h, 5, '#9a8cc4', [[0.36, 0.38, 0.1], [0.62, 0.6, 0.13], [0.34, 0.68, 0.06], [0.66, 0.3, 0.05]]);
export const asteroidB = (c: Ctx, x: number, y: number, w: number, h: number): void => rocky(c, x, y, w, h, 12, '#c08aa8', [[0.42, 0.46, 0.14], [0.68, 0.36, 0.07], [0.6, 0.7, 0.08]]);

/** A star with four long rays. */
export function star(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w / 2, y + h / 2];
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, w * 0.4);
  g.addColorStop(0, 'rgba(255,255,255,0.8)');
  g.addColorStop(1, 'rgba(200,214,255,0)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const r = i % 2 ? w * 0.08 : w * 0.48;
    c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  c.fillStyle = '#ffffff';
  c.fill();
}

/** A shooting star, its head to the right. */
export function streak(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(255,214,120,0)');
  g.addColorStop(0.7, 'rgba(255,236,170,0.8)');
  g.addColorStop(1, '#ffffff');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y + h / 2);
  c.lineTo(x + w - h * 0.4, y + h * 0.18);
  c.arc(x + w - h * 0.5, y + h / 2, h * 0.32, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.fill();
}

export function glow(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** Light standing up from a lamp, fading as it goes. */
export function beam(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0.9)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w * 0.62, y + h);
  c.lineTo(x + w * 0.38, y + h);
  c.closePath();
  c.fill();
}

/** A strip of far hills, lit from the left; it meets its mirror at both ends. */
function range(c: Ctx, x: number, y: number, w: number, h: number, tops: readonly number[], rims: readonly Pt[]): void {
  const trace = (): void => {
    c.beginPath();
    c.moveTo(x - 6, y + h + 6);
    tops.forEach((t, i) => {
      const px = x + (w * i) / (tops.length - 1);
      if (i === 0) c.lineTo(px - 6, y + h * (1 - t));
      else {
        const q = x + (w * (i - 0.5)) / (tops.length - 1);
        c.bezierCurveTo(q, y + h * (1 - (tops[i - 1] ?? 0)), q, y + h * (1 - t), px, y + h * (1 - t));
      }
    });
    c.lineTo(x + w + 6, y + h + 6);
    c.closePath();
  };
  trace();
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f4eeff');
  g.addColorStop(0.5, '#bcaee6');
  g.addColorStop(1, '#a194d2');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (const [px, py] of rims) {
    c.beginPath();
    c.ellipse(x + w * px, y + h * py, w * 0.04, h * 0.07, 0, 0, TAU);
    c.fillStyle = '#8576bd';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#efe6ff';
    c.stroke();
  }
  c.restore();
  trace();
  c.lineWidth = 3;
  c.strokeStyle = '#4b3c8c';
  c.stroke();
}
export const hills = (c: Ctx, x: number, y: number, w: number, h: number): void => range(c, x, y, w, h, [0.5, 0.86, 0.42, 0.62, 0.95, 0.5, 0.36, 0.7, 0.44], [[0.16, 0.56], [0.52, 0.4], [0.86, 0.66]]);
export const ridge = (c: Ctx, x: number, y: number, w: number, h: number): void => range(c, x, y, w, h, [0.4, 0.66, 0.3, 0.52, 0.84, 0.5, 0.4], [[0.18, 0.7], [0.66, 0.6]]);

