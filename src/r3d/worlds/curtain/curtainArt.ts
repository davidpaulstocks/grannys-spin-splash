/** Paints the theatre curtain: one half of velvet in folds with a gold edge, the pelmet over both, and the plaque with the place's name. Fetched and painted a world ahead, once. */

import { CURTAIN, CURTAIN_LOOK as C } from './stageCurtain.data';

type G = CanvasRenderingContext2D;

const FOLDS = 5;

function sheet(w: number, h: number, paint: (g: G) => void): HTMLCanvasElement {
  const k = Math.min(CURTAIN.density, window.devicePixelRatio || 1);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d');
  if (g) {
    g.scale(k, k);
    paint(g);
  }
  return c;
}

const across = (g: G, x0: number, x1: number, stops: readonly [number, string][]): CanvasGradient => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  for (const [at, c] of stops) f.addColorStop(at, c);
  return f;
};
const down = (g: G, y0: number, y1: number, stops: readonly [number, string][]): CanvasGradient => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [at, c] of stops) f.addColorStop(at, c);
  return f;
};

/** A rope of gold from (x, y) to (x, y2). */
function rope(g: G, x: number, y: number, y2: number, r: number): void {
  g.fillStyle = across(g, x - r, x + r, [[0, C.goldDeep], [0.35, C.goldLit], [0.6, C.gold], [1, C.goldDeep]]);
  g.fillRect(x - r, y, r * 2, y2 - y);
  g.strokeStyle = C.goldDeep;
  g.globalAlpha = 0.55;
  g.lineWidth = Math.max(1, r * 0.3);
  g.beginPath();
  for (let at = y; at < y2; at += r * 1.7) {
    g.moveTo(x - r, at + r);
    g.lineTo(x + r, at);
  }
  g.stroke();
  g.globalAlpha = 1;
}

/** The left half, its gold edge on the right; the other half is this one turned about. */
export function paintHalf(w: number, h: number): HTMLCanvasElement {
  return sheet(w, h, (g) => {
    const fold = w / FOLDS;
    for (let i = 0; i < FOLDS; i++) {
      const x = i * fold;
      g.fillStyle = across(g, x, x + fold, [[0, C.deep], [0.22, C.velvet], [0.46, C.lit], [0.62, C.velvet], [1, C.deep]]);
      // Each fold's foot swings a little, so the hem is a wave and not a ruler.
      g.beginPath();
      g.moveTo(x - 0.5, 0);
      g.lineTo(x + fold + 0.5, 0);
      g.lineTo(x + fold + 0.5, h);
      g.lineTo(x - 0.5, h);
      g.fill();
    }
    g.fillStyle = down(g, 0, h, [[0, '#1F2138AA'], [0.22, '#1F213800'], [0.75, '#1F213800'], [1, '#1F213866']]);
    g.fillRect(0, 0, w, h);
    const r = Math.max(5, w * 0.022);
    // The fringe along the floor.
    const hem = Math.max(16, h * 0.028);
    g.fillStyle = down(g, h - hem, h, [[0, C.goldLit], [0.3, C.gold], [1, C.goldDeep]]);
    g.fillRect(0, h - hem, w, hem);
    g.strokeStyle = C.goldDeep;
    g.lineWidth = 1.5;
    g.beginPath();
    for (let x = 3; x < w; x += 6) {
      g.moveTo(x, h - hem * 0.66);
      g.lineTo(x, h);
    }
    g.stroke();
    rope(g, w - r, 0, h, r);
  });
}

/** The pelmet across the whole width: swags of the same velvet edged in gold. */
export function paintPelmet(w: number, h: number): HTMLCanvasElement {
  return sheet(w, h, (g) => {
    const n = Math.max(3, Math.round(w / 170));
    const s = w / n;
    const line = Math.max(5, h * 0.07);
    for (let i = 0; i < n; i++) {
      const x = i * s;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h * 0.42);
      g.quadraticCurveTo(x + s / 2, h * 1.42, x + s, h * 0.42);
      g.lineTo(x + s, 0);
      g.closePath();
      g.fillStyle = down(g, 0, h, [[0, C.deep], [0.5, C.velvet], [0.82, C.lit], [1, C.velvet]]);
      g.fill();
      // The cloth hangs in curves from its two corners.
      g.strokeStyle = C.deep;
      g.globalAlpha = 0.35;
      g.lineWidth = Math.max(2, h * 0.03);
      for (const k of [0.3, 0.62]) {
        g.beginPath();
        g.moveTo(x, h * 0.42 * k);
        g.quadraticCurveTo(x + s / 2, h * 1.42 * k, x + s, h * 0.42 * k);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.beginPath();
      g.moveTo(x, h * 0.42);
      g.quadraticCurveTo(x + s / 2, h * 1.42, x + s, h * 0.42);
      g.strokeStyle = C.goldDeep;
      g.lineWidth = line;
      g.stroke();
      g.strokeStyle = C.gold;
      g.lineWidth = line * 0.62;
      g.stroke();
    }
    for (let i = 0; i <= n; i++) {
      g.beginPath();
      g.arc(i * s, h * 0.42, line * 1.15, 0, Math.PI * 2);
      g.fillStyle = C.gold;
      g.fill();
      g.strokeStyle = C.goldDeep;
      g.lineWidth = 2;
      g.stroke();
    }
  });
}

function rounded(g: G, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** The plaque with the place's name, on one line: `w` wide at most, hung on two cords `cord` long. */
export function paintPlaque(name: string, w: number, cord: number): { canvas: HTMLCanvasElement; w: number; h: number } {
  const probe = document.createElement('canvas').getContext('2d');
  let px = Math.min(54, w * 0.13);
  const font = (): string => `700 ${px}px Fredoka, sans-serif`;
  let wide = name.length * px * 0.6;
  if (probe) {
    const most = w - px * 1.8;
    probe.font = font();
    wide = probe.measureText(name).width;
    if (wide > most) {
      px *= most / wide;
      wide = most;
    }
  }
  const bw = wide + px * 1.8;
  const bh = px * 1.9;
  const h = bh + cord + 8;
  const canvas = sheet(bw + 8, h, (g) => {
    g.strokeStyle = C.goldDeep;
    g.lineWidth = Math.max(3, px * 0.09);
    for (const x of [bw * 0.22, bw * 0.78]) {
      g.beginPath();
      g.moveTo(x + 4, 0);
      g.lineTo(x + 4, cord + 6);
      g.stroke();
    }
    rounded(g, 4, cord + 4, bw, bh, bh * 0.32);
    g.fillStyle = down(g, cord, cord + bh, [[0, C.goldLit], [0.35, C.gold], [1, C.goldDeep]]);
    g.fill();
    const e = Math.max(4, px * 0.13);
    rounded(g, 4 + e, cord + 4 + e, bw - 2 * e, bh - 2 * e, bh * 0.25);
    g.fillStyle = C.ink;
    g.fill();
    g.font = font();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = C.cloud;
    g.fillText(name, 4 + bw / 2, cord + 4 + bh * 0.53);
  });
  return { canvas, w: bw + 8, h };
}
