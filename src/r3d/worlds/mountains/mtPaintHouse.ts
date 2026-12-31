/** The timber houses of the Mountains, painted in code: the gable front, the long side, the shingled roof. */

import { box, INK, oval, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

/** Planks across a wall. */
function planks(c: Ctx, x: number, y: number, w: number, h: number, col: string, n: number): void {
  const r = seeded(Math.round(w + h));
  for (let i = 0; i < n; i++) {
    c.fillStyle = shade(col, 0.95 + r() * 0.14);
    c.fillRect(x, y + (h * i) / n, w, h / n + 1);
    c.fillStyle = 'rgba(70,34,40,0.4)';
    c.fillRect(x, y + (h * (i + 1)) / n - 2, w, 2);
  }
}

/** A window with a flower box and two shutters. */
function pane(c: Ctx, cx: number, cy: number, w: number, h: number): void {
  for (const d of [-1, 1])
    box(c, cx + d * w * 0.78 - w * 0.22, cy - h / 2, w * 0.44, h, 3, '#4f9f74', 2.6);
  box(c, cx - w / 2, cy - h / 2, w, h, 3, '#ffe7a0', 3);
  c.strokeStyle = '#fff6e0';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(cx, cy - h / 2 + 2);
  c.lineTo(cx, cy + h / 2 - 2);
  c.moveTo(cx - w / 2 + 2, cy);
  c.lineTo(cx + w / 2 - 2, cy);
  c.stroke();
  box(c, cx - w * 0.66, cy + h / 2, w * 1.32, h * 0.24, 3, '#a8643e', 2.6);
  for (let i = 0; i < 6; i++)
    oval(
      c,
      cx - w * 0.56 + (i * w * 1.12) / 5,
      cy + h / 2 - 1,
      w * 0.11,
      w * 0.1,
      i % 2 ? '#ff7f9c' : '#ff5f5f',
      1.8,
    );
}

/** The gable end: a pointed timber front on a stone foot, a door, windows, a balcony. The picture's top is the ridge. */
export function front(c: Ctx, x: number, y: number, w: number, h: number): void {
  const eave = y + h * 0.4;
  c.save();
  c.beginPath();
  c.moveTo(x, eave);
  c.lineTo(x + w / 2, y);
  c.lineTo(x + w, eave);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.closePath();
  c.clip();
  planks(c, x, y, w, h, '#d99a5f', 13);
  c.fillStyle = 'rgba(80,36,60,0.22)';
  c.beginPath();
  c.moveTo(x, eave);
  c.lineTo(x + w / 2, y);
  c.lineTo(x + w, eave);
  c.lineTo(x + w, eave + h * 0.1);
  c.lineTo(x + w / 2, y + h * 0.1);
  c.lineTo(x, eave + h * 0.1);
  c.closePath();
  c.fill();
  // The stone foot.
  c.fillStyle = '#c9bfc4';
  c.fillRect(x, y + h * 0.86, w, h * 0.14);
  const r = seeded(9);
  for (let i = 0; i < 9; i++)
    oval(
      c,
      x + (w * (i + 0.5)) / 9,
      y + h * (0.9 + (i % 2) * 0.05),
      w * 0.052,
      h * 0.028,
      r() < 0.5 ? '#b3a9b6' : '#ddd3d4',
      1.8,
    );
  c.restore();
  pane(c, x + w / 2, y + h * 0.33, w * 0.17, h * 0.13);
  // The balcony across the front.
  box(c, x + w * 0.08, y + h * 0.5, w * 0.84, h * 0.028, 2, '#8a4f36', 2.4);
  for (let i = 0; i < 11; i++)
    box(c, x + w * (0.1 + i * 0.077), y + h * 0.52, w * 0.026, h * 0.075, 1, '#a8643e', 1.8);
  box(c, x + w * 0.08, y + h * 0.59, w * 0.84, h * 0.03, 2, '#8a4f36', 2.4);
  pane(c, x + w * 0.24, y + h * 0.73, w * 0.14, h * 0.12);
  // The door.
  box(c, x + w * 0.53, y + h * 0.655, w * 0.24, h * 0.33, 6, '#8a4f36', 3.4);
  box(c, x + w * 0.565, y + h * 0.69, w * 0.17, h * 0.12, 4, '#b8744a', 2.2);
  oval(c, x + w * 0.735, y + h * 0.84, w * 0.014, w * 0.014, '#ffd24a', 1.6);
  stroke(
    c,
    [
      [x + 2, y + h],
      [x + 2, eave],
      [x + w / 2, y + 2],
      [x + w - 2, eave],
      [x + w - 2, y + h],
    ],
    INK,
    4,
    false,
  );
}

/** The long side of a house. */
export function side(c: Ctx, x: number, y: number, w: number, h: number): void {
  planks(c, x, y, w, h * 0.8, '#d0905a', 8);
  c.fillStyle = '#c9bfc4';
  c.fillRect(x, y + h * 0.8, w, h * 0.2);
  for (let i = 0; i < 8; i++)
    oval(
      c,
      x + (w * (i + 0.5)) / 8,
      y + h * 0.9,
      w * 0.055,
      h * 0.07,
      i % 2 ? '#b3a9b6' : '#ddd3d4',
      1.8,
    );
  pane(c, x + w * 0.28, y + h * 0.4, w * 0.15, h * 0.3);
  pane(c, x + w * 0.74, y + h * 0.4, w * 0.15, h * 0.3);
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.strokeRect(x + 2, y + 2, w - 4, h - 4);
}

/** Wooden shingles, rows of rounded ends; the picture's top is the ridge. */
export function roof(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = INK;
  c.fillRect(x, y, w, h);
  const r = seeded(33);
  const rows = 6;
  for (let j = rows - 1; j >= 0; j--)
    for (let i = -1; i < 10; i++) {
      const [sw, sh] = [w / 9, h / rows];
      const px = x + (i + (j % 2 ? 0.5 : 0)) * sw;
      box(
        c,
        px + 1,
        y + j * sh - 4,
        sw - 2,
        sh + 5,
        6,
        ['#d9714f', '#c9603f', '#e58a5c'][Math.floor(r() * 3)] ?? '#d9714f',
        2.2,
      );
    }
}
