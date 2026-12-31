/** The pictures of what lies and shines on the ice: cracks, the fishing hole, tracks, the wild penguins, glints, glows, smoke and splashes. Drawn in code at load. */

import { glow, oval, poly, seeded, type Ctx } from '../toyshop/toyDraw';

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;

/** A crack in the ice: a dark branching line with a white lip on its far side. */
export const crack: Draw = (c, x, y, w, h) => {
  const arms: readonly (readonly (readonly [number, number])[])[] = [
    [
      [0, 0.42],
      [0.16, 0.5],
      [0.3, 0.4],
      [0.46, 0.56],
      [0.62, 0.46],
      [0.8, 0.6],
      [1, 0.52],
    ],
    [
      [0.3, 0.4],
      [0.38, 0.22],
      [0.52, 0.12],
      [0.58, 0],
    ],
    [
      [0.46, 0.56],
      [0.42, 0.74],
      [0.5, 0.88],
      [0.46, 1],
    ],
    [
      [0.8, 0.6],
      [0.86, 0.8],
      [0.96, 0.9],
    ],
    [
      [0.16, 0.5],
      [0.12, 0.7],
      [0.02, 0.82],
    ],
  ];
  c.lineJoin = 'round';
  c.lineCap = 'round';
  for (const [col, wide, dy] of [
    ['rgba(255,255,255,0.8)', 9, -4],
    ['rgba(24,58,128,0.62)', 6, 0],
    ['rgba(112,220,246,0.55)', 2.4, 1],
  ] as const)
    for (const [i, a] of arms.entries()) {
      c.strokeStyle = col;
      c.lineWidth = wide * (i ? 0.62 : 1);
      c.beginPath();
      for (const [u, v] of a) c.lineTo(x + u * w, y + v * h + dy);
      c.stroke();
    }
};

/** A fishing hole: deep water in a ring of thrown-up snow. */
export const hole: Draw = (c, x, y, w, h) => {
  const [cx, cy] = [x + w / 2, y + h / 2];
  const r = seeded(6);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    oval(
      c,
      cx + Math.cos(a) * w * 0.4,
      cy + Math.sin(a) * h * 0.39,
      w * (0.06 + 0.03 * r()),
      h * (0.07 + 0.03 * r()),
      '#eef6ff',
      0,
    );
  }
  c.beginPath();
  c.ellipse(cx, cy, w * 0.36, h * 0.34, 0, 0, Math.PI * 2);
  const g = c.createLinearGradient(0, cy - h * 0.34, 0, cy + h * 0.34);
  g.addColorStop(0, '#0f2c66');
  g.addColorStop(1, '#2f7fc4');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = 'rgba(190,232,255,0.8)';
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(cx, cy + 5, w * 0.26, h * 0.22, 0, 0.3, 2.4);
  c.stroke();
};

/** Where bellies have slid: two shallow troughs with footprints beside them. */
export const track: Draw = (c, x, y, w, h) => {
  for (const [v, a] of [
    [0.3, 0.42],
    [0.66, 0.5],
  ] as const) {
    c.lineCap = 'round';
    for (const [dy, col, wide] of [
      [0, `rgba(86,132,206,${a})`, 11],
      [-5, 'rgba(255,255,255,0.7)', 3.4],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = wide;
      c.beginPath();
      for (let i = 0; i <= 12; i++)
        c.lineTo(x + 8 + ((w - 16) * i) / 12, y + h * v + dy + 3 * Math.sin(i * 0.9 + v * 9));
      c.stroke();
    }
  }
  c.fillStyle = 'rgba(86,132,206,0.5)';
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.ellipse(x + w * (0.56 + i * 0.05), y + h * (i % 2 ? 0.88 : 0.96), 6, 2.6, 0, 0, Math.PI * 2);
    c.fill();
  }
};

/** A far-off penguin on its belly, going left. */
export const slider: Draw = (c, x, y, w, h) => {
  oval(c, x + w * 0.54, y + h * 0.52, w * 0.42, h * 0.36, '#2b3358', 2);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(x + w * 0.5, y + h * 0.7, w * 0.33, h * 0.2, 0, 0, Math.PI * 2);
  c.fill();
  oval(c, x + w * 0.2, y + h * 0.36, w * 0.15, h * 0.26, '#2b3358', 2);
  poly(
    c,
    [
      [x + w * 0.08, y + h * 0.3],
      [x, y + h * 0.42],
      [x + w * 0.1, y + h * 0.48],
    ],
    '#ffa033',
    0,
  );
  poly(
    c,
    [
      [x + w * 0.5, y + h * 0.42],
      [x + w * 0.82, y + h * 0.02],
      [x + w * 0.7, y + h * 0.5],
    ],
    '#39426c',
    0,
  );
};

/** A far-off penguin on its feet. */
export const stander: Draw = (c, x, y, w, h) => {
  oval(c, x + w * 0.5, y + h * 0.56, w * 0.36, h * 0.38, '#2b3358', 2);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(x + w * 0.42, y + h * 0.62, w * 0.23, h * 0.28, 0, 0, Math.PI * 2);
  c.fill();
  oval(c, x + w * 0.46, y + h * 0.2, w * 0.24, h * 0.17, '#2b3358', 2);
  poly(
    c,
    [
      [x + w * 0.26, y + h * 0.17],
      [x + w * 0.06, y + h * 0.22],
      [x + w * 0.28, y + h * 0.26],
    ],
    '#ffa033',
    0,
  );
  oval(c, x + w * 0.36, y + h * 0.95, w * 0.14, h * 0.04, '#ffa033', 0);
  oval(c, x + w * 0.62, y + h * 0.95, w * 0.14, h * 0.04, '#ffa033', 0);
};

/** A four-pointed glint. */
export const spark: Draw = (c, x, y, w, h) => {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w / 2];
  glow(c, cx, cy, r * 0.7, '200,240,255', 0.7);
  c.fillStyle = '#ffffff';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const [a, k] = [(i * Math.PI) / 4, i % 2 ? 0.1 : i % 4 ? 0.72 : 1];
    c.lineTo(cx + Math.sin(a) * r * k, cy + Math.cos(a) * r * k);
  }
  c.fill();
};

/** A lamp's glow, warm. */
export const lampGlow: Draw = (c, x, y, w, h) => {
  glow(c, x + w / 2, y + h / 2, w / 2, '255,196,104', 0.75);
  glow(c, x + w / 2, y + h / 2, w / 4, '255,240,196', 0.7);
};

/** Smoke, or breath. */
export const puff: Draw = (c, x, y, w, h) => {
  glow(c, x + w * 0.4, y + h * 0.55, w * 0.38, '244,248,255', 0.8);
  glow(c, x + w * 0.62, y + h * 0.42, w * 0.32, '255,255,255', 0.75);
};

/** Warm light lying on the ice. */
export const pool: Draw = (c, x, y, w, h) => {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.scale(1, h / w);
  glow(c, 0, 0, w / 2, '255,190,108', 0.8);
  c.restore();
};

/** What a penguin leaves where it went in. */
export const splash: Draw = (c, x, y, w, h) => {
  const r = seeded(12);
  c.fillStyle = 'rgba(244,252,255,0.95)';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI * (0.12 + 0.76 * r());
    const k = 0.4 + r() * 0.55;
    c.beginPath();
    c.ellipse(
      x + w / 2 + Math.cos(a) * w * 0.45 * k,
      y + h + Math.sin(a) * h * k,
      7 + r() * 8,
      10 + r() * 10,
      a + 1.57,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
};

/** A soft streak of light across the ice, white. */
export const shine: Draw = (c, x, y, w, h) => {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.scale(1, h / w);
  glow(c, 0, 0, w / 2, '255,255,255', 0.8);
  c.restore();
};
