/** What stands about on the carriage floor, painted: the trunks, the mail, a milk churn, hat boxes, a guard's lantern, umbrellas, the carpet's medallion, a paper and dropped tickets. */

import { INK, LINE, ball, box, glow, letter, oval, paint, poly, rrPath, stroke, type Ctx } from '../toyshop/toyDraw';

const BRASS = '#f0bd4c';

function trunk(c: Ctx, x: number, y: number, w: number, h: number, col: string, strap: string): void {
  box(c, x, y, w, h, 12, col);
  box(c, x - 3, y + h * 0.3, w + 6, 10, 2, strap, LINE * 0.7);
  for (const u of [0.18, 0.76]) box(c, x + w * u, y - 2, w * 0.075, h + 4, 3, strap, LINE * 0.7);
  for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) ball(c, x + 9 + u * (w - 18), y + 9 + v * (h - 18), 8, BRASS, LINE * 0.6);
  box(c, x + w * 0.44, y + h * 0.22, w * 0.13, h * 0.24, 4, BRASS, LINE * 0.8);
}

export function trunks(c: Ctx, x: number, y: number, w: number, h: number): void {
  trunk(c, x + 4, y + h * 0.56, w - 8, h * 0.44, '#a8623a', '#6f3a24');
  trunk(c, x + w * 0.12, y + h * 0.24, w * 0.72, h * 0.33, '#4f9fd6', '#2f5f96');
  trunk(c, x + w * 0.24, y + h * 0.05, w * 0.46, h * 0.2, '#ef7fa6', '#b8436c');
  // Stickers from the places Granny has been.
  ball(c, x + w * 0.34, y + h * 0.88, 16, '#fff3dc', LINE * 0.6);
  poly(c, [[x + w * 0.34 - 9, y + h * 0.895], [x + w * 0.34, y + h * 0.855], [x + w * 0.34 + 9, y + h * 0.895]], '#54b98d', 1.4);
  box(c, x + w * 0.6, y + h * 0.8, 44, 26, 3, '#ffd84d', LINE * 0.6);
  ball(c, x + w * 0.6 + 22, y + h * 0.8 + 13, 8, '#e4506e', 1.6);
  box(c, x + w * 0.56, y + h * 0.42, 36, 24, 3, '#fffaf0', LINE * 0.6);
  // The label on its string.
  stroke(c, [[x + w * 0.72, y + h * 0.1], [x + w * 0.86, y + h * 0.19]], '#fffaf0', 3);
  poly(c, [[x + w * 0.82, y + h * 0.17], [x + w * 0.93, y + h * 0.17], [x + w * 0.95, y + h * 0.27], [x + w * 0.8, y + h * 0.27]], '#fff3dc', LINE * 0.8);
}

export function mailbag(c: Ctx, x: number, y: number, w: number, h: number): void {
  // The letters first: they stand out of its mouth.
  for (const [u, v, t, col] of [[0.28, 0.13, -0.3, '#fffaf0'], [0.46, 0.06, -0.06, '#ffe2ec'], [0.66, 0.11, 0.24, '#e4f2fb']] as const) {
    c.save();
    c.translate(x + w * u, y + h * v);
    c.rotate(t);
    box(c, -30, 0, 62, 70, 3, col, LINE * 0.8);
    box(c, 10, 8, 14, 17, 1, '#e4506e', LINE * 0.4);
    c.restore();
  }
  c.beginPath();
  c.moveTo(x + w * 0.16, y + h * 0.33);
  c.quadraticCurveTo(x - w * 0.02, y + h * 0.7, x + w * 0.08, y + h * 0.98);
  c.lineTo(x + w * 0.92, y + h * 0.98);
  c.quadraticCurveTo(x + w * 1.02, y + h * 0.7, x + w * 0.84, y + h * 0.33);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.42, x + w * 0.16, y + h * 0.33);
  c.closePath();
  paint(c, x, y + h * 0.3, w, h * 0.7, '#cfa77a');
  oval(c, x + w * 0.5, y + h * 0.335, w * 0.36, h * 0.055, '#b98a5c');
  stroke(c, [[x + w * 0.14, y + h * 0.43], [x + w * 0.5, y + h * 0.5], [x + w * 0.86, y + h * 0.43]], '#e4506e', 7);
  // A horn for the post.
  c.lineWidth = 9;
  c.strokeStyle = '#8a5636';
  c.beginPath();
  c.arc(x + w * 0.48, y + h * 0.73, 22, 0.5, Math.PI * 1.9);
  c.stroke();
  poly(c, [[x + w * 0.57, y + h * 0.66], [x + w * 0.74, y + h * 0.6], [x + w * 0.76, y + h * 0.76]], '#8a5636', 0);
}

export function churn(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  for (const k of [-1, 1]) stroke(c, [[m + k * w * 0.3, y + h * 0.26], [m + k * w * 0.46, y + h * 0.34], [m + k * w * 0.4, y + h * 0.5]], '#9aa7bb', 8);
  poly(c, [[m - w * 0.22, y + h * 0.14], [m + w * 0.22, y + h * 0.14], [m + w * 0.24, y + h * 0.26], [m + w * 0.42, y + h * 0.42], [m + w * 0.42, y + h * 0.97], [m - w * 0.42, y + h * 0.97], [m - w * 0.42, y + h * 0.42], [m - w * 0.24, y + h * 0.26]], '#cdd8e6');
  c.fillStyle = 'rgba(255,255,255,0.6)';
  c.fillRect(m - w * 0.3, y + h * 0.44, w * 0.08, h * 0.44);
  for (const v of [0.46, 0.84]) box(c, m - w * 0.44, y + h * v, w * 0.88, 10, 4, '#a5b3c8', LINE * 0.7);
  oval(c, m, y + h * 0.13, w * 0.29, h * 0.05, '#e3ebf5');
  box(c, m - w * 0.11, y + h * 0.03, w * 0.22, h * 0.08, 6, '#a5b3c8');
  oval(c, m + w * 0.04, y + h * 0.66, w * 0.2, h * 0.08, '#8fd0ee', LINE * 0.7);
}

function hatbox(c: Ctx, x: number, y: number, w: number, h: number, col: string, band: string): void {
  box(c, x, y + h * 0.3, w, h * 0.7, 12, col);
  c.save();
  rrPath(c, x, y + h * 0.3, w, h * 0.7, 12);
  c.clip();
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (let k = 0; k < 6; k++) c.fillRect(x + 8 + (k * w) / 6, y + h * 0.3, w / 14, h);
  c.restore();
  box(c, x - 5, y + h * 0.16, w + 10, h * 0.24, 10, band);
  for (const k of [-1, 1]) oval(c, x + w / 2 + k * 15, y + h * 0.1, 15, 9, band, LINE * 0.8);
  ball(c, x + w / 2, y + h * 0.12, 6, band, LINE * 0.7);
}

export function hatboxes(c: Ctx, x: number, y: number, w: number, h: number): void {
  hatbox(c, x + 6, y + h * 0.45, w - 12, h * 0.55, '#7fd0c0', '#e4506e');
  hatbox(c, x + w * 0.2, y + 4, w * 0.6, h * 0.46, '#f7a7be', '#8d7ad2');
}

export function lantern(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  c.lineWidth = 7;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(m, y + h * 0.24, w * 0.32, Math.PI, 0);
  c.stroke();
  glow(c, m, y + h * 0.6, w * 0.5, '255,214,110', 0.9);
  poly(c, [[m - w * 0.12, y + h * 0.14], [m + w * 0.12, y + h * 0.14], [m + w * 0.32, y + h * 0.32], [m - w * 0.32, y + h * 0.32]], '#e4506e');
  box(c, m - w * 0.28, y + h * 0.31, w * 0.56, h * 0.5, 8, '#fff0b0');
  ball(c, m, y + h * 0.56, w * 0.13, '#ffb03a', LINE * 0.6);
  for (const u of [-0.28, 0.21]) box(c, m + w * u, y + h * 0.31, w * 0.07, h * 0.5, 2, '#e4506e', LINE * 0.6);
  box(c, m - w * 0.38, y + h * 0.8, w * 0.76, h * 0.17, 8, '#e4506e');
}

export function umbrellas(c: Ctx, x: number, y: number, w: number, h: number): void {
  const rows = [[0.34, '#4f9fd6', -0.1], [0.62, '#ffc93c', 0.12], [0.48, '#ef7fa6', 0]] as const;
  for (const [u, col, lean] of rows) {
    const top = [x + w * (u + lean), y + h * 0.18] as const;
    stroke(c, [[x + w * u, y + h * 0.7], top], '#8a5636', 7);
    c.lineWidth = 7;
    c.strokeStyle = '#8a5636';
    c.beginPath();
    c.arc(top[0] + 10, top[1], 10, Math.PI, 0);
    c.stroke();
    poly(c, [[top[0], top[1] + h * 0.1], [x + w * u + 17, y + h * 0.66], [x + w * u - 17, y + h * 0.66]], col, LINE * 0.8);
  }
  poly(c, [[x + w * 0.14, y + h * 0.52], [x + w * 0.86, y + h * 0.52], [x + w * 0.78, y + h * 0.98], [x + w * 0.22, y + h * 0.98]], '#54b98d');
  for (const v of [0.54, 0.86]) box(c, x + w * 0.13, y + h * v, w * 0.74, 10, 4, BRASS, LINE * 0.7);
}

/** The medallion in the middle of the carpet: a train's wheel in cream and orange. */
export function medallion(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [mx, my, rx, ry] = [x + w / 2, y + h / 2, w / 2 - 4, h / 2 - 4];
  const ring = (k: number, col: string, line = LINE * 0.6): void => oval(c, mx, my, rx * k, ry * k, col, line);
  ring(1, '#5c53ab');
  ring(0.93, '#f7dfae');
  ring(0.82, '#e9764a');
  ring(0.72, '#f7dfae');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    stroke(c, [[mx + Math.cos(a) * rx * 0.22, my + Math.sin(a) * ry * 0.22], [mx + Math.cos(a) * rx * 0.68, my + Math.sin(a) * ry * 0.68]], i % 2 ? '#5c53ab' : '#ef7fa6', 13, false);
    ball(c, mx + Math.cos(a) * rx * 0.875, my + Math.sin(a) * ry * 0.875, 7, '#fff3dc', 1.4);
  }
  ring(0.27, '#5c53ab');
  ring(0.17, '#ffc93c');
}

export function newspaper(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.translate(x + w / 2, y + h / 2);
  c.rotate(-0.12);
  poly(c, [[-w * 0.44, -h * 0.32], [0, -h * 0.4], [w * 0.44, -h * 0.3], [w * 0.42, h * 0.36], [0, h * 0.3], [-w * 0.42, h * 0.38]], '#fbf5e4');
  c.strokeStyle = 'rgba(60,44,70,0.5)';
  c.lineWidth = 2;
  c.strokeRect(-w * 0.36, -h * 0.18, w * 0.16, h * 0.28);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = 'rgba(60,44,70,0.42)';
    c.fillRect(-w * 0.16, -h * 0.18 + i * 12, w * 0.12, 4);
    c.fillRect(w * 0.06, -h * 0.06 + i * 11, w * 0.3, 4);
  }
  c.fillStyle = 'rgba(60,44,70,0.7)';
  c.fillRect(w * 0.06, -h * 0.22, w * 0.3, 10);
}


/** Three tickets, one of them clipped with a star. */
export function tickets(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [u, v, t, col] of [[0.3, 0.66, 0.4, '#8fd0ee'], [0.68, 0.62, -0.5, '#ffb3ca'], [0.48, 0.34, 0.08, '#ffd84d']] as const) {
    c.save();
    c.translate(x + w * u, y + h * v);
    c.rotate(t);
    box(c, -42, -22, 84, 44, 6, col, LINE * 0.8);
    c.setLineDash([4, 5]);
    c.strokeStyle = 'rgba(47,35,66,0.6)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(20, -20);
    c.lineTo(20, 20);
    c.stroke();
    c.setLineDash([]);
    letter(c, '★', -12, 1, 26, '#fffaf0');
    c.restore();
  }
}
