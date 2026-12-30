/** The smaller things of the Kitchen's set (1 of 3): worktop things and the first hanging utensils. */

import { KC } from '../kitchen.data';
import { dot, ellipse, flat, gloss, line, poly, rrect, shadeSide, solid, type C } from './brush';

export function kettle(c: C, w: number, h: number): void {
  const body = ellipse(w * 0.46, h * 0.62, w * 0.36, h * 0.3);
  solid(c, body, [w * 0.1, h * 0.32, w * 0.72, h * 0.6], KC.copper, 3);
  gloss(c, body, w * 0.2, h * 0.4, w * 0.18, h * 0.5, 0.5);
  const spout = poly(
    [
      [w * 0.78, h * 0.5],
      [w * 0.97, h * 0.3],
      [w * 0.99, h * 0.38],
      [w * 0.8, h * 0.66],
    ],
    3,
  );
  solid(c, spout, [w * 0.78, h * 0.3, w * 0.2, h * 0.36], KC.copperDark, 2.5);
  c.beginPath();
  c.arc(w * 0.44, h * 0.36, w * 0.26, Math.PI * 1.05, Math.PI * 1.95);
  c.lineWidth = 8;
  c.strokeStyle = KC.ink;
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = KC.wood;
  c.stroke();
  dot(c, w * 0.46, h * 0.28, w * 0.06, KC.knob, 2.5);
}

export function jars(c: C, w: number, h: number): void {
  const cols = [KC.tomato, KC.butter, KC.leaf];
  for (let i = 0; i < 3; i++) {
    const jw = w * 0.3;
    const jh = h * (0.7 - i * 0.12);
    const x = 4 + i * (jw + 5);
    const p = rrect(x, h - jh - 4, jw, jh, 9);
    solid(c, p, [x, h - jh - 4, jw, jh], '#dfeff0', 3);
    const fill = rrect(x + 5, h - jh * 0.7 - 4, jw - 10, jh * 0.62, 6);
    c.fillStyle = cols[i] as string;
    c.fill(fill);
    gloss(c, p, x + 4, h - jh, jw * 0.3, jh, 0.6);
    const lid = rrect(x - 1, h - jh - 12, jw + 2, 12, 4);
    solid(c, lid, [x, h - jh - 12, jw, 12], KC.copper, 2.5);
  }
}

export function utensils(c: C, w: number, h: number): void {
  const crock = rrect(w * 0.14, h * 0.55, w * 0.72, h * 0.43, 10);
  for (const [x, a, col] of [
    [0.3, -0.25, KC.wood],
    [0.5, 0.05, KC.steel],
    [0.68, 0.3, KC.wood],
  ] as const) {
    c.save();
    c.translate(w * x, h * 0.6);
    c.rotate(a);
    const stick = rrect(-5, -h * 0.55, 10, h * 0.6, 4);
    solid(c, stick, [-5, -h * 0.55, 10, h * 0.6], col, 2.5);
    const spoon = ellipse(0, -h * 0.55, 15, 20);
    solid(
      c,
      spoon,
      [-15, -h * 0.55 - 20, 30, 40],
      col === KC.steel ? KC.steelDark : KC.woodDark,
      2.5,
    );
    c.restore();
  }
  solid(c, crock, [w * 0.14, h * 0.55, w * 0.72, h * 0.43], KC.tomato, 3);
  gloss(c, crock, w * 0.2, h * 0.56, w * 0.14, h * 0.4, 0.5);
}

export function fruit(c: C, w: number, h: number): void {
  const bowl = poly(
    [
      [2, h * 0.5],
      [w - 2, h * 0.5],
      [w * 0.82, h - 3],
      [w * 0.18, h - 3],
    ],
    10,
  );
  const piece = (x: number, y: number, r: number, col: string): void => {
    const p = ellipse(x, y, r, r * 0.95);
    solid(c, p, [x - r, y - r, r * 2, r * 2], col, 2.5);
    gloss(c, p, x - r * 0.6, y - r, r * 0.5, r * 1.6, 0.55);
  };
  piece(w * 0.3, h * 0.38, h * 0.26, KC.tomato);
  piece(w * 0.55, h * 0.34, h * 0.27, KC.butter);
  piece(w * 0.74, h * 0.42, h * 0.22, KC.leaf);
  solid(c, bowl, [2, h * 0.5, w - 4, h * 0.5], KC.cream, 3);
  line(
    c,
    [
      [w * 0.2, h * 0.68],
      [w * 0.8, h * 0.68],
    ],
    KC.tomato,
    4,
  );
}

export function toaster(c: C, w: number, h: number): void {
  const body = rrect(4, h * 0.2, w - 8, h * 0.76, 14);
  solid(c, body, [4, h * 0.2, w - 8, h * 0.76], KC.steel, 3);
  gloss(c, body, 12, h * 0.25, w * 0.2, h * 0.6, 0.6);
  for (const x of [0.28, 0.58]) {
    const slot = rrect(w * x, h * 0.14, w * 0.24, 10, 5);
    flat(c, slot, KC.steelDark, 3);
  }
  const bread = rrect(w * 0.3, 0, w * 0.2, h * 0.3, 7);
  solid(c, bread, [w * 0.3, 0, w * 0.2, h * 0.3], '#e7c68f', 2.5);
  dot(c, w * 0.86, h * 0.5, 7, KC.tomato, 2.5);
}

export function breadbin(c: C, w: number, h: number): void {
  const body = rrect(4, h * 0.3, w - 8, h * 0.68, 12);
  solid(c, body, [4, h * 0.3, w - 8, h * 0.68], KC.cream, 3);
  shadeSide(c, body, [4, h * 0.3, w - 8, h * 0.68], 'right', 0.18);
  const lid = rrect(0, h * 0.1, w, h * 0.26, 12);
  solid(c, lid, [0, h * 0.1, w, h * 0.26], KC.tomato, 3);
  gloss(c, lid, 14, h * 0.12, w * 0.3, h * 0.24, 0.5);
  dot(c, w / 2, h * 0.23, 7, KC.knob, 2.5);
}

export function pot(c: C, w: number, h: number): void {
  const body = rrect(w * 0.1, h * 0.32, w * 0.8, h * 0.66, 14);
  solid(c, body, [w * 0.1, h * 0.32, w * 0.8, h * 0.66], KC.steel, 3);
  gloss(c, body, w * 0.18, h * 0.36, w * 0.18, h * 0.58, 0.55);
  const lid = ellipse(w / 2, h * 0.3, w * 0.46, h * 0.12);
  solid(c, lid, [w * 0.04, h * 0.18, w * 0.92, h * 0.24], KC.steelDark, 3);
  dot(c, w / 2, h * 0.16, 8, KC.tomato, 2.5);
  for (const x of [0.02, 0.98]) dot(c, w * x, h * 0.45, 6, KC.ink, 1.5);
}

export function hPan(c: C, w: number, h: number): void {
  line(
    c,
    [
      [w / 2, 8],
      [w / 2, h * 0.5],
    ],
    KC.ink,
    14,
  );
  line(
    c,
    [
      [w / 2, 8],
      [w / 2, h * 0.5],
    ],
    KC.woodDark,
    9,
  );
  const pan = ellipse(w / 2, h * 0.76, w * 0.46, h * 0.2);
  solid(c, pan, [2, h * 0.56, w - 4, h * 0.4], '#59606f', 3);
  gloss(c, pan, w * 0.2, h * 0.6, w * 0.18, h * 0.3, 0.4);
  dot(c, w / 2, 14, 6, KC.knob, 2);
}

export function hLadle(c: C, w: number, h: number): void {
  line(
    c,
    [
      [w / 2, 6],
      [w / 2, h * 0.72],
    ],
    KC.ink,
    11,
  );
  line(
    c,
    [
      [w / 2, 6],
      [w / 2, h * 0.72],
    ],
    KC.steel,
    6,
  );
  const bowl = ellipse(w / 2, h * 0.84, w * 0.46, h * 0.14);
  solid(c, bowl, [2, h * 0.7, w - 4, h * 0.28], KC.steelDark, 3);
}
