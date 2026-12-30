/** What the Office's room is made of, painted: the city window, the cubicle screens, the clock, the whiteboard and the mat. */

import { INK, LINE, ball, box, glow, oval, poly, rrPath, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

const FRAME = '#3a4468';
const NOTES = ['#ffd84d', '#ff9dbf', '#8fd8f0', '#a5e6b4'] as const;

/** A row of towers with lit windows, `foot` its base, up to `tall` px. */
function towers(c: Ctx, x: number, w: number, foot: number, tall: number, col: string, lamp: string | null, seed: number): void {
  const r = seeded(seed);
  let at = x;
  while (at < x + w) {
    const bw = 26 + r() * 30;
    const bh = tall * (0.45 + r() * 0.55);
    c.fillStyle = col;
    c.fillRect(at, foot - bh, bw + 1, bh);
    if (r() > 0.6) c.fillRect(at + bw * 0.42, foot - bh - 16, 5, 16);
    if (lamp) {
      c.fillStyle = lamp;
      for (let yy = foot - bh + 9; yy < foot - 8; yy += 14)
        for (let xx = at + 6; xx < at + bw - 7; xx += 11) if (r() > 0.45) c.fillRect(xx, yy, 5, 7);
    }
    at += bw + 3;
  }
}

/** A tall office window: a pale gold morning over the city, blinds half drawn, a sill with a cactus. */
export function cityWindow(c: Ctx, x: number, y: number, w: number, h: number): void {
  const sill = 20;
  const gh = h - sill;
  box(c, x + 6, y, w - 12, gh, 8, FRAME);
  c.save();
  rrPath(c, x + 18, y + 12, w - 36, gh - 24, 3);
  c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + gh);
  sky.addColorStop(0, '#58bdf0');
  sky.addColorStop(0.55, '#bfe9f6');
  sky.addColorStop(1, '#ffd478');
  c.fillStyle = sky;
  c.fillRect(x, y, w, gh);
  glow(c, x + w * 0.3, y + gh * 0.4, w * 0.36, '255,250,214', 0.95);
  c.fillStyle = 'rgba(255,255,255,0.8)';
  for (const [u, v, s] of [[0.66, 0.36, 1], [0.8, 0.46, 0.7], [0.14, 0.5, 0.7]] as const)
    for (const [dx, dy, k] of [[-22, 3, 13], [0, 0, 18], [22, 4, 12]] as const) {
      c.beginPath();
      c.arc(x + w * u + dx * s, y + gh * v + dy * s, k * s, 0, Math.PI * 2);
      c.fill();
    }
  towers(c, x, w, y + gh, gh * 0.55, '#8fb0d6', null, 4);
  towers(c, x - 12, w + 20, y + gh, gh * 0.4, '#4d6fa8', '#ffe07a', 11);
  // The blinds, drawn a third of the way.
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? '#fff3dc' : '#f7e4c4';
    c.fillRect(x, y + 12 + i * 11, w, 9);
    c.fillStyle = 'rgba(70,60,100,0.35)';
    c.fillRect(x, y + 21 + i * 11, w, 2);
  }
  c.fillStyle = 'rgba(255,255,255,0.24)';
  c.beginPath();
  c.moveTo(x + w * 0.56, y);
  c.lineTo(x + w * 0.72, y);
  c.lineTo(x + w * 0.5, y + gh);
  c.lineTo(x + w * 0.34, y + gh);
  c.fill();
  c.restore();
  for (const u of [0.335, 0.665]) box(c, x + w * u - 5, y + 8, 10, gh - 16, 2, FRAME, LINE * 0.6);
  stroke(c, [[x + w * 0.9, y + 88], [x + w * 0.9, y + 132]], '#f5f2e8', 3);
  box(c, x, y + gh - 4, w, sill, 5, '#fff3dc');
  // A cactus on the sill.
  poly(c, [[x + w * 0.5 - 15, y + gh - 24], [x + w * 0.5 + 15, y + gh - 24], [x + w * 0.5 + 11, y + gh - 2], [x + w * 0.5 - 11, y + gh - 2]], '#f08a4b');
  oval(c, x + w * 0.5, y + gh - 44, 12, 21, '#5fb878');
  ball(c, x + w * 0.5 + 4, y + gh - 65, 5, '#ff6ba8', LINE * 0.7);
}

function pinned(c: Ctx, x: number, y: number, s: number, col: string, turn: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  box(c, -s / 2, -s / 2, s, s, 2, col, LINE * 0.7);
  c.fillStyle = 'rgba(47,35,66,0.5)';
  for (let i = 0; i < 3; i++) c.fillRect(-s * 0.32, -s * 0.16 + i * s * 0.2, s * (0.62 - i * 0.12), 2.6);
  ball(c, 0, -s * 0.42, 4, '#e84b4b', LINE * 0.5);
  c.restore();
}

/** One cubicle screen: a cloth panel in a pale frame, with notes or a chart pinned to it. */
export function cubicle(c: Ctx, x: number, y: number, w: number, h: number, look: 'notes' | 'chart'): void {
  const cloth = look === 'notes' ? '#5f86b8' : '#e08a6a';
  for (const u of [0.02, 0.92]) box(c, x + w * u, y + 14, w * 0.06, h - 16, 3, '#c9cfda');
  box(c, x + 6, y + 12, w - 12, h - 34, 9, '#f1ead9');
  box(c, x + 18, y + 25, w - 36, h - 60, 4, cloth, LINE * 0.8);
  // The weave.
  c.fillStyle = 'rgba(255,255,255,0.1)';
  for (let k = 0; k < h - 66; k += 7) c.fillRect(x + 20, y + 28 + k, w - 40, 2);
  if (look === 'notes') {
    for (const [i, [u, v, s, t]] of ([[0.16, 0.36, 46, -0.1], [0.34, 0.5, 42, 0.08], [0.55, 0.36, 48, 0.05], [0.84, 0.44, 46, -0.07]] as const).entries())
      pinned(c, x + w * u, y + h * v, s, NOTES[i % NOTES.length] ?? NOTES[0], t);
    // A rota with one day ringed.
    box(c, x + w * 0.63, y + h * 0.3, 40, 62, 2, '#fffaf0', LINE * 0.7);
    c.fillStyle = 'rgba(47,35,66,0.35)';
    for (let i = 0; i < 12; i++) c.fillRect(x + w * 0.63 + 5 + (i % 3) * 11, y + h * 0.3 + 14 + Math.floor(i / 3) * 11, 7, 6);
    c.strokeStyle = '#d9363e';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x + w * 0.63 + 20, y + h * 0.3 + 28, 9, 0, Math.PI * 2);
    c.stroke();
  } else {
    box(c, x + w * 0.12, y + h * 0.22, w * 0.42, h * 0.44, 3, '#fffaf0', LINE * 0.8);
    for (const [i, k] of [0.7, 0.55, 0.62, 0.34, 0.2].entries()) {
      const bh = h * 0.34 * k;
      c.fillStyle = ['#7fd9a8', '#4db3e5', '#ffc93c', '#ff8a3d', '#d9363e'][i] ?? '#4db3e5';
      c.fillRect(x + w * 0.155 + i * w * 0.07, y + h * 0.62 - bh, w * 0.05, bh);
    }
    stroke(c, [[x + w * 0.16, y + h * 0.28], [x + w * 0.32, y + h * 0.36], [x + w * 0.4, y + h * 0.33], [x + w * 0.5, y + h * 0.52]], '#d9363e', 3.4, false);
    pinned(c, x + w * 0.66, y + h * 0.38, 46, NOTES[0], 0.09);
    pinned(c, x + w * 0.84, y + h * 0.5, 44, NOTES[2], -0.08);
  }
  // The shelf along its foot.
  box(c, x + 6, y + h - 34, w - 12, 12, 4, '#fff8e8', LINE * 0.8);
}

/** The clock everyone watches: five to five. */
export function wallClock(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ball(c, cx, cy, w * 0.48, FRAME);
  c.beginPath();
  c.arc(cx, cy, w * 0.38, 0, Math.PI * 2);
  c.fillStyle = '#fffaf0';
  c.fill();
  c.fillStyle = INK;
  for (let i = 0; i < 12; i++) {
    c.save();
    c.translate(cx, cy);
    c.rotate((i * Math.PI) / 6);
    c.fillRect(-2, -w * 0.35, 4, i % 3 ? 7 : 12);
    c.restore();
  }
  const hand = (a: number, l: number, t: number): void => stroke(c, [[cx, cy], [cx + Math.sin(a) * l, cy - Math.cos(a) * l]], INK, t, false);
  hand((4.92 / 12) * Math.PI * 2, w * 0.2, 6);
  hand((55 / 60) * Math.PI * 2, w * 0.3, 4.4);
  ball(c, cx, cy, 5, '#d9363e', LINE * 0.6);
}

/** The whiteboard: the plan, which is to shred the music. */
export function whiteboard(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h - 10, 6, '#c9cfda');
  box(c, x + 8, y + 8, w - 16, h - 27, 3, '#ffffff', LINE * 0.7);
  c.lineCap = 'round';
  const note = (nx: number, ny: number): void => {
    c.fillStyle = '#3a4468';
    c.beginPath();
    c.ellipse(nx, ny, 7, 5, -0.3, 0, Math.PI * 2);
    c.fill();
    stroke(c, [[nx + 6, ny], [nx + 6, ny - 24], [nx + 15, ny - 19]], '#3a4468', 3, false);
  };
  note(x + 34, y + 62);
  note(x + 58, y + 72);
  stroke(c, [[x + 82, y + 58], [x + 108, y + 58]], '#4db3e5', 4, false);
  stroke(c, [[x + 100, y + 50], [x + 109, y + 58], [x + 100, y + 66]], '#4db3e5', 4, false);
  for (let i = 0; i < 6; i++) stroke(c, [[x + 124 + i * 8, y + 44], [x + 122 + i * 9, y + 78 + (i % 2) * 8]], '#d9363e', 3, false);
  stroke(c, [[x + 24, y + 28], [x + w * 0.6, y + 28]], '#7fd9a8', 4, false);
  box(c, x + w * 0.3, y + h - 20, w * 0.4, 8, 3, '#f1ead9', LINE * 0.7);
}

/** A striped runner lying on the carpet, with a music stave woven through it. */
export function mat(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + 10, y + 6, w - 20, h - 12, 22, '#33507a');
  rrPath(c, x + 24, y + 19, w - 48, h - 38, 14);
  c.fillStyle = '#4a76a8';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = '#ffd98a';
  c.stroke();
  for (let i = 0; i < 5; i++) stroke(c, [[x + 50, y + h * 0.3 + i * h * 0.1], [x + w - 50, y + h * 0.3 + i * h * 0.1]], 'rgba(255,246,222,0.75)', 3.4, false);
  for (const [u, v] of [[0.24, 0.6], [0.42, 0.4], [0.6, 0.5], [0.78, 0.3]] as const) {
    oval(c, x + w * u, y + h * v, 17, 12, '#ffd98a', LINE * 0.7);
    stroke(c, [[x + w * u + 15, y + h * v], [x + w * u + 15, y + h * v - 50]], '#ffd98a', 5, false);
  }
}
