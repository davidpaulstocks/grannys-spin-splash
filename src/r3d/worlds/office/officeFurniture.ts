/** The Office's furniture, painted: the desk with its screen and lamp, the filing cabinet, the water cooler, the plant, the coat stand, the bin, the loose papers and the archive boxes. */

import { INK, LINE, ball, box, glow, oval, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

const WOOD = '#d9a063';
const WOOD_DK = '#b67d45';
const PAPER = '#fffaf0';

/** A sheet of paper with a few lines on it, turned. */
function sheet(c: Ctx, x: number, y: number, w: number, h: number, turn: number, col = PAPER): void {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  box(c, -w / 2, -h / 2, w, h, 2, col, LINE * 0.7);
  c.fillStyle = 'rgba(86,110,160,0.5)';
  for (let i = 0; i < 4; i++) c.fillRect(-w * 0.34, -h * 0.28 + i * h * 0.18, w * (i === 3 ? 0.4 : 0.68), 2.6);
  c.restore();
}

/** A desk seen from the front: a screen with a falling line on it, a lamp, a mug, a tower of post. */
export function desk(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = y + h * 0.56;
  for (const u of [0.05, 0.89]) box(c, x + w * u, top + 14, w * 0.06, h * 0.42, 3, WOOD_DK);
  box(c, x + w * 0.12, top + 16, w * 0.44, h * 0.22, 3, '#c98f55');
  // The pedestal with three drawers.
  box(c, x + w * 0.58, top + 12, w * 0.32, h * 0.4, 4, WOOD);
  for (let i = 0; i < 3; i++) {
    box(c, x + w * 0.6, top + 20 + i * h * 0.12, w * 0.28, h * 0.105, 3, '#e6b67c', LINE * 0.8);
    box(c, x + w * 0.7, top + 27 + i * h * 0.12, w * 0.08, 7, 3, '#f5f2e8', LINE * 0.6);
  }
  box(c, x + 2, top, w - 4, 20, 6, '#ecbf85');
  // The screen.
  box(c, x + w * 0.4, top - 26, w * 0.05, 24, 2, '#8a93aa');
  box(c, x + w * 0.33, top - 8, w * 0.19, 9, 4, '#aeb6c8');
  box(c, x + w * 0.24, y + h * 0.1, w * 0.38, h * 0.39, 8, '#3a4468');
  box(c, x + w * 0.262, y + h * 0.135, w * 0.336, h * 0.315, 4, '#bfeef0', LINE * 0.6);
  glow(c, x + w * 0.43, y + h * 0.29, w * 0.14, '255,255,255', 0.6);
  stroke(c, [[x + w * 0.285, y + h * 0.2], [x + w * 0.36, y + h * 0.27], [x + w * 0.42, y + h * 0.23], [x + w * 0.57, y + h * 0.4]], '#d9363e', 5, false);
  // The lamp, leaning over.
  oval(c, x + w * 0.13, top - 3, w * 0.07, 8, '#f08a4b');
  stroke(c, [[x + w * 0.13, top - 8], [x + w * 0.07, y + h * 0.3], [x + w * 0.16, y + h * 0.13]], '#8a93aa', 6);
  glow(c, x + w * 0.2, y + h * 0.3, w * 0.1, '255,236,160', 0.75);
  poly(c, [[x + w * 0.13, y + h * 0.1], [x + w * 0.19, y + h * 0.07], [x + w * 0.25, y + h * 0.22], [x + w * 0.12, y + h * 0.27]], '#f08a4b');
  // A mug and the post.
  box(c, x + w * 0.65, top - 34, 30, 34, 5, '#ff6ba8');
  c.strokeStyle = INK;
  c.lineWidth = LINE;
  c.beginPath();
  c.arc(x + w * 0.65 + 33, top - 18, 9, -1.4, 1.4);
  c.stroke();
  for (let i = 0; i < 6; i++) box(c, x + w * 0.79 + (i % 2) * 5, top - 11 - i * 10, w * 0.16, 11, 2, i % 3 ? PAPER : '#ffe2a0', LINE * 0.7);
}

/** A steel filing cabinet of four drawers, one not quite shut, files and a trophy on top. */
export function cabinet(c: Ctx, x: number, y: number, w: number, h: number): void {
  const t = y + h * 0.17;
  box(c, x + 6, t, w - 12, y + h - t - 3, 6, '#8fa3bf');
  for (let i = 0; i < 4; i++) {
    const open = i === 1 ? 7 : 0;
    const dy = t + 10 + i * h * 0.198;
    if (open) for (let k = 0; k < 4; k++) box(c, x + 28 + k * 30, dy - 10, 28, 16, 2, ['#ffd36a', '#ff9dbf', '#7fd9a8', '#fffaf0'][k] ?? PAPER, LINE * 0.7);
    box(c, x + 16 - open, dy + open, w - 32 + open * 2, h * 0.18, 4, open ? '#b9c8dc' : '#a8b9d2');
    box(c, x + w * 0.36, dy + h * 0.035 + open, w * 0.28, 17, 2, PAPER, LINE * 0.7);
    box(c, x + w * 0.38, dy + h * 0.11 + open, w * 0.24, 9, 4, '#5f6f8f', LINE * 0.7);
  }
  for (const [i, col] of ['#e08a6a', '#5f86b8', '#ffd36a'].entries()) box(c, x + 20 + i * 24, y + h * 0.02 + (i % 2) * 6, 23, h * 0.15 - (i % 2) * 6, 3, col);
  sheet(c, x + w * 0.74, y + h * 0.1, 40, 46, 0.08);
}

/** The water cooler: a blue bottle on a white stand, a stack of cups, a drip tray. */
export function cooler(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, x + 20, y + h * 0.37, w - 40, h * 0.62, 8, '#f3f0ea');
  box(c, x + 30, y + h * 0.44, w - 60, h * 0.17, 5, '#8a93aa', LINE * 0.8);
  box(c, cx - 26, y + h * 0.46, 14, 18, 3, '#4db3e5', LINE * 0.7);
  box(c, cx + 12, y + h * 0.46, 14, 18, 3, '#e84b4b', LINE * 0.7);
  box(c, x + 26, y + h * 0.6, w - 52, 10, 3, '#c9cfda', LINE * 0.8);
  box(c, x + 36, y + h * 0.68, w - 72, h * 0.24, 4, '#e2ddd2', LINE * 0.7);
  box(c, cx - 22, y + h * 0.3, 44, h * 0.09, 4, '#3f8fc4');
  box(c, x + 24, y + 6, w - 48, h * 0.28, 20, '#6cc6ef');
  c.fillStyle = 'rgba(255,255,255,0.5)';
  c.fillRect(x + 34, y + 24, 9, h * 0.17);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [dx, dy, r] of [[4, 0.22, 6], [18, 0.14, 4], [-6, 0.1, 5]] as const) {
    c.beginPath();
    c.arc(cx + dx, y + h * dy, r, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = 'rgba(30,90,140,0.4)';
  for (const k of [0.1, 0.2]) c.fillRect(x + 26, y + h * k + 10, w - 52, 3);
  box(c, x + w - 24, y + h * 0.4, 20, h * 0.16, 3, PAPER, LINE * 0.8);
}

/** A big-leaved plant in a mint pot. */
export function plant(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const pot = y + h * 0.7;
  const leaf = (a: number, l: number, fat: number, col: string): void => {
    c.save();
    c.translate(cx, pot);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(fat, -l * 0.35, fat * 0.9, -l * 0.8, 0, -l);
    c.bezierCurveTo(-fat * 0.9, -l * 0.8, -fat, -l * 0.35, 0, 0);
    c.fillStyle = col;
    c.fill();
    c.lineWidth = LINE;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    c.moveTo(0, -8);
    c.lineTo(0, -l * 0.84);
    c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.stroke();
    c.restore();
  };
  for (const [a, l, f, col] of [
    [-1.05, 0.44, 19, '#3f8f5f'], [1.05, 0.44, 19, '#3f8f5f'], [-0.62, 0.6, 23, '#4fa86c'], [0.66, 0.58, 23, '#4fa86c'],
    [-0.25, 0.67, 22, '#62bd7c'], [0.27, 0.68, 22, '#62bd7c'], [0, 0.52, 21, '#7fd08f'],
  ] as const) leaf(a, h * l, f, col);
  poly(c, [[cx - w * 0.3, pot], [cx + w * 0.3, pot], [cx + w * 0.22, y + h - 4], [cx - w * 0.22, y + h - 4]], '#7fd9c0');
  box(c, cx - w * 0.34, pot - 8, w * 0.68, 19, 6, '#a4ecd8');
}

/** The coat stand: a blue coat, a pink scarf, a hat, an umbrella in the foot. */
export function coatStand(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const f = y + h - 6;
  for (const d of [-0.34, 0.34]) stroke(c, [[cx, f - 40], [cx + w * d, f]], WOOD_DK, 9);
  stroke(c, [[cx, y + 16], [cx, f - 2]], WOOD, 11);
  for (const d of [-1, 1]) stroke(c, [[cx, y + 58], [cx + d * w * 0.26, y + 48], [cx + d * w * 0.32, y + 32]], WOOD, 7);
  poly(c, [[cx - w * 0.3, y + 44], [cx - w * 0.06, y + 58], [cx - w * 0.02, y + h * 0.62], [cx - w * 0.44, y + h * 0.62], [cx - w * 0.42, y + 82]], '#4d76c4');
  stroke(c, [[cx - w * 0.2, y + 70], [cx - w * 0.22, y + h * 0.6]], 'rgba(30,34,80,0.6)', 3, false);
  for (const k of [0.32, 0.42, 0.52]) ball(c, cx - w * 0.14, y + h * k, 4.4, '#ffd36a', LINE * 0.6);
  stroke(c, [[cx + w * 0.3, y + 42], [cx + w * 0.24, y + h * 0.3], [cx + w * 0.3, y + h * 0.48]], '#ff7fb0', 17);
  stroke(c, [[cx + w * 0.34, y + 44], [cx + w * 0.38, y + h * 0.28], [cx + w * 0.36, y + h * 0.4]], '#ff9cc4', 14);
  oval(c, cx, y + 24, w * 0.27, 9, '#8d5a3a');
  box(c, cx - w * 0.15, y + 2, w * 0.3, 23, 9, '#a56d47');
  stroke(c, [[cx + w * 0.2, f - 10], [cx + w * 0.3, y + h * 0.62]], '#ffc93c', 11);
}

/** A mesh bin overflowing with balled-up paper. */
export function wasteBin(c: Ctx, x: number, y: number, w: number, h: number): void {
  const crumple = (bx: number, by: number, r: number, seed: number): void => {
    const k = seeded(seed);
    const pts: [number, number][] = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const rr = r * (0.8 + k() * 0.34);
      pts.push([bx + Math.cos(a) * rr, by + Math.sin(a) * rr]);
    }
    poly(c, pts, PAPER, LINE * 0.9);
    stroke(c, [[bx - r * 0.5, by - r * 0.1], [bx, by + r * 0.25], [bx + r * 0.45, by - r * 0.3]], 'rgba(80,80,120,0.45)', 2.2, false);
  };
  const cx = x + w * 0.44;
  crumple(cx - 24, y + h * 0.26, 19, 3);
  crumple(cx + 22, y + h * 0.24, 20, 5);
  crumple(cx, y + h * 0.13, 19, 8);
  poly(c, [[cx - w * 0.36, y + h * 0.34], [cx + w * 0.36, y + h * 0.34], [cx + w * 0.27, y + h - 5], [cx - w * 0.27, y + h - 5]], '#6d7a9a');
  c.strokeStyle = 'rgba(30,34,66,0.5)';
  c.lineWidth = 2;
  for (let i = -4; i <= 4; i++) {
    c.beginPath();
    c.moveTo(cx + i * w * 0.08, y + h * 0.36);
    c.lineTo(cx + i * w * 0.06, y + h - 8);
    c.stroke();
  }
  box(c, cx - w * 0.38, y + h * 0.3, w * 0.76, 11, 5, '#aeb9d0');
  crumple(x + w * 0.86, y + h - 20, 17, 13);
}

/** Loose sheets lying on the floor. */
export function loosePapers(c: Ctx, x: number, y: number, w: number, h: number): void {
  sheet(c, x + w * 0.24, y + h * 0.42, w * 0.28, h * 0.62, -0.4);
  sheet(c, x + w * 0.55, y + h * 0.6, w * 0.28, h * 0.6, 0.24, '#ffeeb8');
  sheet(c, x + w * 0.8, y + h * 0.36, w * 0.26, h * 0.56, 0.62);
}

/** Two archive boxes and a rolled plan. */
export function archiveBoxes(c: Ctx, x: number, y: number, w: number, h: number): void {
  const b = y + h - 4;
  const one = (bx: number, by: number, bw: number, bh: number, col: string): void => {
    box(c, bx, by, bw, bh, 4, col);
    box(c, bx - 5, by, bw + 10, bh * 0.26, 4, '#f1e2c4');
    box(c, bx + bw * 0.26, by + bh * 0.42, bw * 0.48, bh * 0.3, 2, PAPER, LINE * 0.7);
  };
  one(x + 12, b - h * 0.48, w * 0.82, h * 0.48, '#d9b27c');
  one(x + 34, b - h * 0.86, w * 0.62, h * 0.38, '#c99c66');
  stroke(c, [[x + w * 0.62, y + 14], [x + w * 0.86, b - h * 0.5]], '#8fd0f0', 13);
}
