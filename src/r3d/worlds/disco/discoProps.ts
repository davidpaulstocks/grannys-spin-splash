/** The Disco's set, painted on a canvas at load: speaker stacks, the DJ's booth, the light rig, a string of stars, a jukebox, a neon star, a bar table and what lies about. */

import { ball, box, glow, oval, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';
import { DC } from './disco.data';

const NEON = [DC.pink, DC.gold, DC.cyan, DC.mint, DC.violet] as const;
const neon = (i: number): string => NEON[((i % NEON.length) + NEON.length) % NEON.length] ?? DC.pink;

/** A star's points. */
function starPts(cx: number, cy: number, r: number, turn = -Math.PI / 2): [number, number][] {
  return [...Array(10).keys()].map((k) => {
    const q = k % 2 ? r * 0.46 : r;
    const a = turn + (k * Math.PI) / 5;
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  });
}

/** One speaker cone: a chrome ring, a rubber edge, the cone and its cap. */
function speaker(c: Ctx, cx: number, cy: number, r: number): void {
  ball(c, cx, cy, r, DC.chromeDark, 3);
  ball(c, cx, cy, r * 0.84, DC.coneDark, 2);
  ball(c, cx, cy, r * 0.68, DC.cone, 0);
  ball(c, cx, cy, r * 0.28, DC.cabinetDark, 2);
}

/** One section of the speaker wall. `look` 0: one big cone and two small; 1: two middling; 2: the level lights. */
export function stack(c: Ctx, x: number, y: number, w: number, h: number, look: 0 | 1 | 2): void {
  box(c, x, y, w, h, 10, DC.cabinet, 4);
  box(c, x + 10, y + 10, w - 20, h - 20, 8, DC.cabinetDark, 0);
  if (look === 0) {
    speaker(c, x + w * 0.5, y + h * 0.63, w * 0.33);
    speaker(c, x + w * 0.27, y + h * 0.18, w * 0.13);
    speaker(c, x + w * 0.73, y + h * 0.18, w * 0.13);
  } else if (look === 1) {
    speaker(c, x + w * 0.5, y + h * 0.28, w * 0.23);
    speaker(c, x + w * 0.5, y + h * 0.74, w * 0.23);
  } else {
    // Level lights: seven columns, each lit to its own height, green to pink.
    const n = 7;
    const r = seeded(21);
    for (let i = 0; i < n; i++) {
      const lit = 3 + Math.floor(r() * 6);
      for (let k = 0; k < 9; k++) {
        const on = k < lit;
        const col = k < 4 ? DC.mint : k < 7 ? DC.gold : DC.pink;
        const px = x + 26 + (i * (w - 52)) / n;
        const py = y + h - 40 - k * ((h - 60) / 9);
        c.fillStyle = on ? shade(col, 0.86) : DC.coneDark;
        rrPath(c, px, py, (w - 52) / n - 7, (h - 60) / 9 - 7, 4);
        c.fill();
      }
    }
  }
  // A strip of light along the top edge.
  c.fillStyle = shade(look === 1 ? DC.cyan : DC.pink, 0.9);
  rrPath(c, x + 14, y + 3, w - 28, 6, 3);
  c.fill();
}

/** The DJ's booth: a wide desk with a neon star, two decks and a mixer on top. */
export function booth(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = y + h * 0.36;
  for (const s of [0.24, 0.76]) {
    const cx = x + w * s;
    oval(c, cx, top - 12, w * 0.17, 22, DC.cabinetDark);
    oval(c, cx, top - 17, w * 0.14, 16, '#2a2450', 2);
    oval(c, cx, top - 18, w * 0.05, 6, DC.pink, 2);
    stroke(c, [[cx + w * 0.16, top - 34], [cx + w * 0.1, top - 22]], DC.chrome, 5);
  }
  box(c, x + w * 0.42, top - 34, w * 0.16, 30, 5, DC.cabinet);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = neon(i);
    c.fillRect(x + w * 0.44 + i * w * 0.032, top - 28, 6, 14);
  }
  // Headphones left on the desk.
  c.beginPath();
  c.arc(x + w * 0.5, top - 44, 24, Math.PI, 0);
  c.lineWidth = 7;
  c.strokeStyle = DC.chrome;
  c.stroke();
  box(c, x + w * 0.5 - 32, top - 50, 14, 24, 6, DC.pink);
  box(c, x + w * 0.5 + 18, top - 50, 14, 24, 6, DC.pink);
  poly(c, [[x + 6, top], [x + w - 6, top], [x + w - 26, y + h - 2], [x + 26, y + h - 2]], '#5b4aa6');
  box(c, x, top - 8, w, 18, 8, DC.chrome);
  glow(c, x + w / 2, top + h * 0.32, h * 0.42, '255,95,168', 0.55);
  poly(c, starPts(x + w / 2, top + h * 0.34, h * 0.24), DC.gold, 4);
  poly(c, starPts(x + w / 2, top + h * 0.34, h * 0.14), '#ffe9a6', 0);
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      c.fillStyle = shade(neon(i + (s > 0 ? 2 : 0)), 0.92);
      rrPath(c, x + w / 2 + s * (h * 0.34 + i * 34) - 8, top + 28, 16, h * 0.42, 8);
      c.fill();
    }
}

/** A star of bulbs on a stand. */
export function neonStar(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + w * 0.5;
  box(c, cx - 7, cy + w * 0.2, 14, h - w * 0.72, 4, DC.chromeDark);
  box(c, cx - w * 0.24, y + h - 16, w * 0.48, 14, 7, DC.cabinetDark);
  glow(c, cx, cy, w * 0.5, '255,120,190', 0.5);
  poly(c, starPts(cx, cy, w * 0.47), DC.pink, 5);
  poly(c, starPts(cx, cy, w * 0.34), '#4a2a78', 3);
  for (const [px, py] of starPts(cx, cy, w * 0.405)) {
    ball(c, px, py, 7, '#ffe08a', 1.5);
  }
}

/** The light rig: a chrome lattice across the room, its lamps pointing down in four colours. */
export function truss(c: Ctx, x: number, y: number, w: number, h: number): void {
  const deep = h * 0.42;
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = x + (i * w) / n;
    stroke(c, [[a, y + deep - 5], [a + w / n / 2, y + 5], [a + w / n, y + deep - 5]], DC.chromeDark, 4);
  }
  stroke(c, [[x + 6, y + 6], [x + w - 6, y + 6]], DC.chrome, 7);
  stroke(c, [[x + 6, y + deep - 5], [x + w - 6, y + deep - 5]], DC.chrome, 7);
  [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92].forEach((u, i) => {
    const cx = x + u * w;
    const lean = (0.5 - u) * 26;
    poly(c, [[cx - 13, y + deep - 4], [cx + 13, y + deep - 4], [cx + 21 + lean, y + h - 14], [cx - 21 + lean, y + h - 14]], DC.cabinetDark);
    oval(c, cx + lean, y + h - 13, 21, 8, neon(i), 3);
    oval(c, cx + lean, y + h - 13, 11, 4, '#fff6dc', 0);
  });
}

/** A string of paper stars and moons, hung in a sag. */
export function starString(c: Ctx, x: number, y: number, w: number, h: number): void {
  const sag = (u: number): number => y + 8 + Math.sin(u * Math.PI) * h * 0.34;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) pts.push([x + (i / 24) * w, sag(i / 24)]);
  stroke(c, pts, DC.chrome, 3);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    poly(c, starPts(x + u * w, sag(u) + 34, 25, -Math.PI / 2 + (i % 2 ? 0.2 : -0.2)), shade(neon(i), 0.92), 3);
  }
}

/** A jukebox: an arch of coloured light over a grille. */
export function jukebox(c: Ctx, x: number, y: number, w: number, h: number): void {
  const arch = (inset: number, col: string, line: number): void => {
    const r = w / 2 - inset;
    c.beginPath();
    c.moveTo(x + inset, y + h - 16);
    c.lineTo(x + inset, y + w / 2);
    c.arc(x + w / 2, y + w / 2, r, Math.PI, 0);
    c.lineTo(x + w - inset, y + h - 16);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    if (line) {
      c.lineWidth = line;
      c.strokeStyle = DC.ink;
      c.stroke();
    }
  };
  arch(2, '#8a4a86', 4);
  arch(14, DC.gold, 2);
  arch(26, DC.pink, 2);
  arch(38, DC.cyan, 2);
  arch(50, '#f3ecff', 3);
  for (let i = 0; i < 3; i++) {
    oval(c, x + w * 0.5, y + w * 0.34 + i * 17, 46 - i * 2, 8, i % 2 ? DC.violet : '#322a60', 2);
  }
  box(c, x + 34, y + h * 0.5, w - 68, 26, 6, DC.chrome);
  for (let i = 0; i < 6; i++) ball(c, x + 50 + (i * (w - 100)) / 5, y + h * 0.5 + 13, 7, neon(i), 2);
  box(c, x + 34, y + h * 0.61, w - 68, h * 0.29, 8, '#5b2f68');
  for (let i = 0; i < 5; i++) stroke(c, [[x + 52 + (i * (w - 104)) / 4, y + h * 0.64], [x + 52 + (i * (w - 104)) / 4, y + h * 0.87]], DC.gold, 5, false);
  box(c, x + 4, y + h - 20, w - 8, 18, 8, DC.cabinetDark);
}

/** A tower of three speakers with a lamp on top. */
export function tower(c: Ctx, x: number, y: number, w: number, h: number): void {
  const each = (h - 44) / 3;
  ball(c, x + w / 2, y + 26, 22, DC.cyan);
  glow(c, x + w / 2, y + 26, 44, '120,225,255', 0.5);
  for (let i = 0; i < 3; i++) {
    const inset = (2 - i) * 9;
    const top = y + 42 + i * each;
    box(c, x + inset, top, w - inset * 2, each - 3, 10, i % 2 ? '#5a4aa0' : DC.cabinet, 4);
    speaker(c, x + w / 2, top + each / 2 - 1, each * 0.4);
    for (const s of [-1, 1]) ball(c, x + w / 2 + s * (w / 2 - inset - 16), top + 16, 5, DC.gold, 2);
  }
}

/** A tall bar table with two fizzy drinks. */
export function table(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = y + h * 0.42;
  box(c, x + w / 2 - 7, top, 14, h - h * 0.42 - 12, 4, DC.chromeDark);
  oval(c, x + w / 2, y + h - 10, w * 0.3, 9, DC.cabinetDark);
  oval(c, x + w / 2, top, w * 0.48, 15, '#6b56b8');
  for (const [u, col] of [[0.3, DC.pink], [0.66, DC.mint]] as const) {
    const gx = x + w * u;
    poly(c, [[gx - 19, top - 62], [gx + 19, top - 62], [gx + 12, top - 4], [gx - 12, top - 4]], col);
    stroke(c, [[gx + 3, top - 40], [gx + 17, top - 86]], '#fff6e0', 4);
    ball(c, gx - 15, top - 62, 9, DC.gold, 2);
  }
}

/** A record lying on the floor (seen from above). */
export function record(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ball(c, cx, cy, w / 2 - 3, '#2a2350', 4);
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(160,140,230,0.5)';
  for (const r of [0.44, 0.38, 0.32, 0.26]) {
    c.beginPath();
    c.arc(cx, cy, w * r, 0, Math.PI * 2);
    c.stroke();
  }
  ball(c, cx, cy, w * 0.17, DC.gold, 3);
  ball(c, cx, cy, w * 0.03, DC.ink, 0);
}

/** A soft pool of light on the floor. */
export function pool(c: Ctx, x: number, y: number, w: number, h: number): void {
  glow(c, x + w / 2, y + h / 2, w / 2, '255,190,235', 0.34);
}

/** A crate of records. */
export function crate(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 7; i++) {
    const px = x + 14 + (i * (w - 76)) / 6;
    box(c, px, y + 8 + (i % 3) * 7, 54, h * 0.6, 3, neon(i + 1), 3);
  }
  box(c, x + 2, y + h * 0.4, w - 4, h * 0.58, 8, '#6d5080');
  box(c, x + w * 0.36, y + h * 0.52, w * 0.28, 18, 9, DC.ink, 0);
}

/** A stage amplifier. */
export function amp(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 12, DC.cabinet, 4);
  box(c, x + 12, y + 34, w - 24, h - 46, 8, DC.coneDark, 2);
  speaker(c, x + w * 0.31, y + h * 0.6, h * 0.29);
  speaker(c, x + w * 0.69, y + h * 0.6, h * 0.29);
  for (let i = 0; i < 6; i++) ball(c, x + 24 + (i * (w - 48)) / 5, y + 18, 7, i === 5 ? DC.pink : DC.chrome, 2);
}
