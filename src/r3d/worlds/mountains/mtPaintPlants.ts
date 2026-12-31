/** What grows and lies in the Mountains' meadow, painted in code: a pine, a boulder, two clumps of flowers. */

import { INK, oval, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];
const TAU = Math.PI * 2;

/** A tall pine near the eye: skirts of needles, a trunk, a dusting of snow on the lit side. */
export function pine(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  tiers: number,
): void {
  const r = seeded(seed);
  const [cx, foot] = [x + w / 2, y + h - 3];
  poly(
    c,
    [
      [cx - w * 0.07, foot - h * 0.2],
      [cx + w * 0.07, foot - h * 0.2],
      [cx + w * 0.09, foot],
      [cx - w * 0.09, foot],
    ],
    '#9a6a4c',
    3,
  );
  const low = foot - h * 0.09;
  const tall = h * 0.89;
  for (let i = tiers - 1; i >= 0; i--) {
    const [a, b] = [i / tiers, Math.min(1, (i + 1.35) / tiers)];
    const [top, bot] = [low - tall * (1 - a), low - tall * (1 - b)];
    const half = (w / 2 - 3) * (0.3 + 0.7 * ((i + 1) / tiers));
    const teeth = 5 + Math.floor(i / 2);
    const pts: Pt[] = [[cx, top]];
    pts.push([cx + half, bot - 2]);
    for (let k = 1; k < teeth * 2; k++)
      pts.push([
        cx + half - (half * 2 * k) / (teeth * 2),
        bot + (k % 2 ? -h * 0.028 : h * 0.012) + (r() - 0.5) * 3,
      ]);
    pts.push([cx - half, bot - 2]);
    poly(c, pts, i % 2 ? '#3f8a66' : '#4b9a6c', 3);
    // The lit side and the shade under the skirt above.
    c.fillStyle = 'rgba(208,240,150,0.26)';
    c.beginPath();
    c.moveTo(cx - 1, top + 5);
    c.lineTo(cx - half * 0.86, bot - 5);
    c.lineTo(cx - half * 0.36, bot - 7);
    c.closePath();
    c.fill();
    const s = half * 0.34;
    c.fillStyle = '#f6faff';
    c.beginPath();
    c.ellipse(cx - half * 0.6, bot - h * 0.03, s, h * 0.013, -0.5, 0, TAU);
    c.fill();
    if (i < 2) {
      c.beginPath();
      c.ellipse(cx + half * 0.44, bot - h * 0.036, s * 0.7, h * 0.011, 0.55, 0, TAU);
      c.fill();
    }
  }
}

/** A grey-violet boulder: three planes, a cap of snow or moss, a crack. */
export function boulder(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  snowy: boolean,
): void {
  const r = seeded(seed);
  const b = y + h - 2;
  const j = (k: number): number => (r() - 0.5) * k;
  const top: Pt[] = [
    [x + w * 0.04, b - h * 0.2],
    [x + w * 0.16 + j(8), b - h * 0.68],
    [x + w * 0.44 + j(14), y + 4],
    [x + w * 0.76 + j(10), b - h * 0.82],
    [x + w * 0.96, b - h * 0.24],
  ];
  poly(c, [...top, [x + w * 0.93, b], [x + w * 0.06, b]], '#a79cb4', 4);
  const [p0, p1, p2, p3, p4] = top as [Pt, Pt, Pt, Pt, Pt];
  const mid: Pt = [x + w * 0.5, b - h * 0.52];
  const flat = (pts: readonly Pt[], col: string): void => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  flat(
    [p1, p2, mid, [x + w * 0.34, b - h * 0.1], [p0[0] + 4, b - 4], [p0[0] + 3, p0[1]]],
    '#c8bccb',
  );
  flat([p3, p4, [x + w * 0.9, b - 4], [x + w * 0.62, b - 4], mid], '#7f7a9c');
  const cap = snowy ? '#fbfdff' : '#8cc06a';
  c.beginPath();
  c.moveTo(p1[0] + 1, p1[1] + 2);
  c.lineTo(p2[0], p2[1] + 2);
  c.lineTo(p3[0] - 1, p3[1] + 2);
  c.quadraticCurveTo(x + w * 0.7, b - h * 0.5, x + w * 0.62, b - h * 0.66);
  c.quadraticCurveTo(x + w * 0.52, b - h * 0.42, x + w * 0.42, b - h * 0.68);
  c.quadraticCurveTo(x + w * 0.3, b - h * 0.4, p1[0] + 1, p1[1] + 2);
  c.fillStyle = cap;
  c.fill();
  stroke(
    c,
    [
      [x + w * 0.56, b - h * 0.4],
      [x + w * 0.52, b - h * 0.24],
      [x + w * 0.58, b - h * 0.1],
    ],
    'rgba(47,35,66,0.5)',
    2.6,
    false,
  );
  stroke(c, [p0, p1, p2, p3, p4], INK, 4, false);
}

/** A tuft of blades, for a clump of flowers to stand in. */
function blades(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const r = seeded(seed);
  for (let i = 0; i < 26; i++) {
    const at = x + w * (0.08 + 0.84 * (i / 25));
    const lean = (at - (x + w / 2)) * 0.26 + (r() - 0.5) * 12;
    const up = h * (0.34 + r() * 0.3);
    poly(
      c,
      [
        [at - 5, y + h - 2],
        [at + lean, y + h - up],
        [at + 5, y + h - 2],
      ],
      r() < 0.5 ? '#6db556' : '#86c75e',
      2.2,
    );
  }
}

/** Edelweiss: woolly white stars with yellow buttons. */
export function edelweiss(c: Ctx, x: number, y: number, w: number, h: number): void {
  blades(c, x, y, w, h, 71);
  const star = (cx: number, cy: number, rad: number, turn: number): void => {
    stroke(
      c,
      [
        [cx, cy],
        [cx + (x + w / 2 - cx) * 0.12, y + h - 10],
      ],
      '#4f8f4a',
      4,
    );
    for (const [n, long, col] of [
      [8, 1, '#eef4f4'],
      [6, 0.68, '#ffffff'],
    ] as const)
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate(cx, cy);
        c.scale(1, 0.8);
        c.rotate(turn + (i * TAU) / n);
        c.beginPath();
        c.moveTo(0, -rad * 0.16);
        c.quadraticCurveTo(rad * 0.6 * long, -rad * 0.3, rad * long, 0);
        c.quadraticCurveTo(rad * 0.6 * long, rad * 0.3, 0, rad * 0.16);
        c.closePath();
        c.fillStyle = col;
        c.fill();
        c.lineWidth = 2.2;
        c.strokeStyle = '#6f7a98';
        c.stroke();
        c.restore();
      }
    for (const [dx, dy] of [
      [0, 0],
      [-0.17, 0.03],
      [0.17, 0.04],
      [0, 0.15],
      [0.02, -0.14],
    ] as const)
      oval(c, cx + dx * rad, cy + dy * rad, rad * 0.12, rad * 0.1, '#ffd34f', 1.6);
  };
  star(x + w * 0.24, y + h * 0.46, w * 0.15, 0.2);
  star(x + w * 0.76, y + h * 0.5, w * 0.14, 0.5);
  star(x + w * 0.5, y + h * 0.28, w * 0.17, 0);
}

/** Alpine flowers: pink bells, gentians, buttercups. */
export function flowers(c: Ctx, x: number, y: number, w: number, h: number): void {
  blades(c, x, y, w, h, 77);
  const head = (cx: number, cy: number, rad: number, col: string, eye: string): void => {
    stroke(
      c,
      [
        [cx, cy],
        [cx + (x + w / 2 - cx) * 0.15, y + h - 10],
      ],
      '#4f8f4a',
      4,
    );
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 - 0.3;
      oval(
        c,
        cx + Math.cos(a) * rad * 0.62,
        cy + Math.sin(a) * rad * 0.52,
        rad * 0.46,
        rad * 0.4,
        col,
        2.2,
      );
    }
    oval(c, cx, cy, rad * 0.32, rad * 0.28, eye, 2);
  };
  head(x + w * 0.16, y + h * 0.5, w * 0.085, '#5f86ee', '#ffffff');
  head(x + w * 0.86, y + h * 0.46, w * 0.09, '#ffd24a', '#ff9d3c');
  head(x + w * 0.34, y + h * 0.26, w * 0.105, '#f58ab2', '#ffe27a');
  head(x + w * 0.66, y + h * 0.24, w * 0.095, '#5f86ee', '#ffffff');
  head(x + w * 0.5, y + h * 0.54, w * 0.1, '#ffd24a', '#ff9d3c');
}
