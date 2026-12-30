/** Paints the Stadium's things on the sheet, each into its box: the crowd's strips, the tier's band, boards, net, lamps, screen and what lies about the pitch. No words anywhere. */

import {
  ball,
  box,
  glow,
  INK,
  oval,
  poly,
  rrPath,
  seeded,
  shade,
  stroke,
  type Ctx,
} from '../toyshop/toyDraw';

const CLOTH = ['#f26b9e', '#4d99db', '#fac247', '#f5edd9', '#f28547', '#6bbd99'] as const;
const FLESH = ['#facca8', '#9e6647', '#db9e70', '#6b4533', '#f2bd94'] as const;
const HAIRS = ['#3d2929', '#8c522e', '#e6b861', '#292433'] as const;
const of = <T>(list: readonly T[], r: number): T =>
  list[Math.floor(r * list.length) % list.length] as T;

/** One strip of standing fans, shoulder to shoulder, some with an arm or a scarf up; the top is open so the row behind shows through. */
export function crowd(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const r = seeded(seed);
  const n = 15;
  const step = w / n;
  const main = seed % CLOTH.length;
  for (let i = 0; i < n; i++) {
    const cx = x + step * (i + 0.5);
    const top = y + h * (0.3 + r() * 0.14);
    const cloth = r() < 0.55 ? (CLOTH[main] as string) : of(CLOTH, r());
    const skin = of(FLESH, r());
    const up = r();
    if (up < 0.24) {
      for (const s of up < 0.13 ? [-1, 1] : [r() < 0.5 ? -1 : 1])
        stroke(
          c,
          [
            [cx + s * step * 0.36, top + h * 0.3],
            [cx + s * step * 0.42, top - h * 0.12],
          ],
          skin,
          9,
          false,
        );
      if (up < 0.07)
        box(c, cx - step * 0.62, top - h * 0.26, step * 1.24, h * 0.12, 3, of(CLOTH, r()), 0);
    }
    rrPath(c, cx - step * 0.47, top + h * 0.28, step * 0.94, y + h - top, 10);
    c.fillStyle = cloth;
    c.fill();
    c.fillStyle = 'rgba(40,30,80,0.18)';
    c.fillRect(cx + step * 0.14, top + h * 0.26, step * 0.3, h);
    c.beginPath();
    c.arc(cx, top + h * 0.12, step * 0.33, 0, Math.PI * 2);
    c.fillStyle = skin;
    c.fill();
    c.beginPath();
    c.arc(cx, top + h * 0.08, step * 0.35, Math.PI, 0);
    c.fillStyle = r() < 0.35 ? cloth : of(HAIRS, r());
    c.fill();
    if (r() < 0.6) {
      c.fillStyle = 'rgba(90,30,40,0.75)';
      c.beginPath();
      c.arc(cx, top + h * 0.17, step * 0.11, 0, Math.PI);
      c.fill();
    }
  }
  const g = c.createLinearGradient(0, y + h * 0.55, 0, y + h);
  g.addColorStop(0, 'rgba(40,40,90,0)');
  g.addColorStop(1, 'rgba(40,40,90,0.42)');
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.globalCompositeOperation = 'source-over';
}

/** The front of the upper tier: a slate rail with bright panels. */
export function band(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#4a5478';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#7f8bb4';
  c.fillRect(x, y, w, h * 0.16);
  for (let i = 0; i < 10; i++) {
    rrPath(c, x + (i + 0.1) * (w / 10), y + h * 0.3, (w / 10) * 0.8, h * 0.5, 7);
    c.fillStyle = shade(CLOTH[(i * 2) % CLOTH.length] as string, 0.94);
    c.fill();
  }
  c.fillStyle = 'rgba(31,33,56,0.5)';
  c.fillRect(x, y + h * 0.88, w, h * 0.12);
}

/** The net: white cords in diamonds with nothing between. */
export function net(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.strokeStyle = 'rgba(255,255,255,0.85)';
  c.lineWidth = 2.6;
  for (let i = -h; i < w + h; i += 16) {
    c.beginPath();
    c.moveTo(x + i, y);
    c.lineTo(x + i + h, y + h);
    c.moveTo(x + i, y);
    c.lineTo(x + i - h, y + h);
    c.stroke();
  }
  c.restore();
}

/** The big screen: a dark frame with the last goal on it (a ball in a net under a star). */
export function screen(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const lx of [0.2, 0.74]) box(c, x + w * lx, y + h * 0.8, w * 0.06, h * 0.2, 2, '#4b5679');
  box(c, x, y, w, h * 0.86, 16, '#2b3154', 4);
  rrPath(c, x + 18, y + 18, w - 36, h * 0.86 - 36, 9);
  const g = c.createLinearGradient(0, y, 0, y + h * 0.8);
  g.addColorStop(0, '#6cc3ec');
  g.addColorStop(1, '#8fdcb0');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  net(c, x + 18, y + 18, w - 36, h * 0.5);
  ball(c, x + w * 0.5, y + h * 0.48, h * 0.17, '#fdfaf0', 3);
  poly(c, pent(x + w * 0.5, y + h * 0.48, h * 0.065), INK, 0);
  for (const [sx, sy, r] of [
    [0.24, 0.32, 15],
    [0.76, 0.32, 15],
    [0.5, 0.2, 13],
  ] as const)
    poly(c, star(x + w * sx, y + h * sy, r), '#ffc93c', 2);
  c.fillStyle = 'rgba(255,255,255,0.16)';
  poly(
    c,
    [
      [x + 18, y + 18],
      [x + w * 0.4, y + 18],
      [x + w * 0.2, y + h],
      [x + 18, y + h],
    ],
    '#ffffff',
    0,
  );
  c.restore();
}

const pent = (cx: number, cy: number, r: number): [number, number][] =>
  [0, 1, 2, 3, 4].map((i) => [
    cx + Math.sin((i * Math.PI * 2) / 5) * r,
    cy - Math.cos((i * Math.PI * 2) / 5) * r,
  ]);
export const star = (cx: number, cy: number, r: number): [number, number][] =>
  [...Array(10).keys()].map((i) => {
    const q = i % 2 ? r * 0.45 : r;
    return [cx + Math.sin((i * Math.PI) / 5) * q, cy - Math.cos((i * Math.PI) / 5) * q];
  });

/** A lamp tower: a slate lattice mast and a tilted head of nine lit lamps. */
export function pylon(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const head = h * 0.27;
  for (const s of [-1, 1])
    stroke(
      c,
      [
        [cx + s * 13, y + head],
        [cx + s * 24, y + h],
      ],
      '#6d7ba3',
      6,
    );
  for (let i = 0; i < 7; i++) {
    const a = y + head + ((h - head) * i) / 7;
    const b = y + head + ((h - head) * (i + 1)) / 7;
    const k = i % 2 ? 1 : -1;
    stroke(
      c,
      [
        [cx + k * (13 + i * 1.5), a],
        [cx - k * (14.5 + i * 1.5), b],
      ],
      '#8b98be',
      3.4,
      false,
    );
  }
  box(c, x + 5, y + 5, w - 10, head, 12, '#55618a');
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < 4; k++) {
      const lx = x + w * (0.17 + k * 0.22);
      const ly = y + 5 + head * (0.2 + r * 0.3);
      ball(c, lx, ly, 13, '#fff6d6', 2.4);
      glow(c, lx, ly, 26, '255,244,200', 0.55);
    }
}

/** A string of pennants. */
export function bunting(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (t: number): [number, number] => [x + w * t, y + 8 + Math.sin(Math.PI * t) * h * 0.34];
  stroke(
    c,
    [...Array(17).keys()].map((i) => at(i / 16)),
    '#f5f2e8',
    3,
  );
  for (let i = 0; i < 9; i++) {
    const [px, py] = at((i + 0.5) / 9);
    poly(
      c,
      [
        [px - 14, py],
        [px + 14, py],
        [px, py + 42],
      ],
      CLOTH[i % CLOTH.length] as string,
      2.6,
    );
  }
}

type Icon = 'ball' | 'star' | 'note' | 'drop' | 'boot';
const AD: Readonly<Record<Icon, readonly [string, string]>> = {
  ball: ['#f26b9e', '#fdfaf0'],
  star: ['#4db3e5', '#ffc93c'],
  note: ['#ffc93c', '#3a2f63'],
  drop: ['#ff8a3d', '#bfe9ff'],
  boot: ['#7fd9a8', '#f5f2e8'],
};
/** A board by the pitch: one bright colour, the same small sign three times. */
export function board(c: Ctx, x: number, y: number, w: number, h: number, icon: Icon): void {
  const [back, front] = AD[icon];
  box(c, x, y, w, h, 8, back, 4);
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.fillRect(x + 6, y + 6, w - 12, 8);
  for (const t of [0.2, 0.5, 0.8]) {
    const cx = x + w * t;
    const cy = y + h * 0.54;
    if (icon === 'ball') {
      ball(c, cx, cy, 20, front, 3);
      poly(c, pent(cx, cy, 9), INK, 0);
    } else if (icon === 'star') poly(c, star(cx, cy, 23), front, 3);
    else if (icon === 'note') {
      stroke(
        c,
        [
          [cx + 7, cy + 12],
          [cx + 7, cy - 18],
          [cx + 18, cy - 12],
        ],
        front,
        5,
        false,
      );
      oval(c, cx, cy + 13, 10, 7, front, 0);
    } else if (icon === 'drop') {
      c.beginPath();
      c.moveTo(cx, cy - 24);
      c.bezierCurveTo(cx + 22, cy + 4, cx + 14, cy + 20, cx, cy + 20);
      c.bezierCurveTo(cx - 14, cy + 20, cx - 22, cy + 4, cx, cy - 24);
      c.fillStyle = front;
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
    } else {
      poly(
        c,
        [
          [cx - 18, cy - 18],
          [cx - 2, cy - 18],
          [cx + 1, cy - 4],
          [cx + 22, cy + 4],
          [cx + 22, cy + 13],
          [cx - 18, cy + 13],
        ],
        front,
        3,
      );
      for (const d of [-12, 2, 16]) box(c, cx + d - 3, cy + 13, 6, 7, 1, INK, 0);
    }
  }
}
