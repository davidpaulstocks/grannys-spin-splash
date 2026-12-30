/** Landmark silhouettes, part two: the Saloon to the Mountains. */

import { box, disc, poly, windows } from './landmarkPaint';
import type { Draw } from './landmarkKits1';

export const KITS2: Readonly<Record<string, Draw>> = {
  watertower: (p) => {
    for (const x of [0.32, 0.64]) poly(p, [[x, 1], [x + 0.03, 0.46], [x + 0.06, 0.46], [x + 0.06, 1]], p.dark);
    poly(p, [[0.3, 0.74], [0.7, 0.74], [0.66, 0.78], [0.34, 0.78]], p.dark);
    box(p, 0.26, 0.22, 0.48, 0.32, p.fill);
    poly(p, [[0.24, 0.22], [0.5, 0.04], [0.76, 0.22]], p.light);
    box(p, 0.26, 0.34, 0.48, 0.015, p.dark);
    box(p, 0.26, 0.44, 0.48, 0.015, p.dark);
  },
  mansion: (p) => {
    box(p, 0.14, 0.44, 0.72, 0.56, p.fill);
    box(p, 0.4, 0.24, 0.22, 0.2, p.fill);
    poly(p, [[0.36, 0.24], [0.51, 0.02], [0.66, 0.24]], p.dark);
    poly(p, [[0.1, 0.44], [0.3, 0.26], [0.5, 0.44]], p.dark);
    box(p, 0.7, 0.14, 0.08, 0.3, p.dark);
    windows(p, 0.2, 0.56, 4, 2, 0.15, 0.17, 0.05);
    box(p, 0.47, 0.82, 0.07, 0.18, p.dark);
    disc(p, 0.51, 0.34, 0.03, p.light);
  },
  coral: (p) => {
    for (const [x, h, w] of [[0.28, 0.5, 0.16], [0.5, 0.78, 0.2], [0.72, 0.58, 0.16]] as const) {
      box(p, x - 0.03, 1 - h, 0.06, h, p.dark);
      for (const s of [-1, 1]) {
        poly(p, [[x, 1 - h * 0.6], [x + s * w, 1 - h * 0.85], [x + s * w * 0.8, 1 - h * 0.95], [x, 1 - h * 0.74]], p.fill);
        disc(p, x + s * w * 0.9, 1 - h * 0.92, 0.035, p.light);
      }
      disc(p, x, 1 - h, 0.045, p.light);
    }
    poly(p, [[0, 1], [0.1, 0.9], [0.9, 0.9], [1, 1]], p.dark);
  },
  volcano: (p) => {
    poly(p, [[0, 1], [0.36, 0.3], [0.44, 0.24], [0.58, 0.24], [0.66, 0.3], [1, 1]], p.fill);
    poly(p, [[0.4, 0.3], [0.44, 0.24], [0.58, 0.24], [0.62, 0.3], [0.5, 0.34]], p.dark);
    poly(p, [[0.5, 0.34], [0.46, 0.6], [0.5, 1], [0.54, 0.6]], p.light);
    for (const [x, y, r] of [[0.5, 0.14, 0.06], [0.58, 0.04, 0.05], [0.44, 0.06, 0.04]] as const) disc(p, x, y, r, p.light, false);
  },
  rocket: (p) => {
    poly(p, [[0.5, 0.02], [0.62, 0.22], [0.62, 0.84], [0.38, 0.84], [0.38, 0.22]], p.light);
    poly(p, [[0.38, 0.62], [0.2, 0.9], [0.38, 0.84]], p.dark);
    poly(p, [[0.62, 0.62], [0.8, 0.9], [0.62, 0.84]], p.dark);
    disc(p, 0.5, 0.34, 0.06, p.dark);
    box(p, 0.38, 0.5, 0.24, 0.03, p.dark);
    poly(p, [[0.1, 1], [0.2, 0.92], [0.8, 0.92], [0.9, 1]], p.fill);
    box(p, 0.7, 0.58, 0.05, 0.4, p.dark);
  },
  pylon: (p) => {
    for (const x of [0.32, 0.68]) box(p, x - 0.015, 0.2, 0.03, 0.8, p.dark);
    box(p, 0.22, 0.04, 0.56, 0.2, p.fill);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) disc(p, 0.3 + i * 0.13, 0.09 + j * 0.09, 0.03, p.light);
    poly(p, [[0.32, 0.9], [0.68, 0.4], [0.68, 0.46], [0.32, 0.96]], p.dark);
  },
  iceberg: (p) => {
    poly(p, [[0, 1], [0.1, 0.6], [0.26, 0.5], [0.34, 0.2], [0.46, 0.4], [0.58, 0.08], [0.74, 0.44], [0.86, 0.38], [1, 1]], p.light);
    poly(p, [[0.46, 0.4], [0.58, 0.08], [0.62, 0.7], [0.5, 1]], p.fill);
    poly(p, [[0, 1], [0.1, 0.9], [0.9, 0.9], [1, 1]], p.dark);
  },
  pyramid: (p) => {
    poly(p, [[0.02, 1], [0.5, 0.06], [0.98, 1]], p.fill);
    poly(p, [[0.5, 0.06], [0.98, 1], [0.64, 1]], p.dark);
    poly(p, [[0.04, 1], [0.1, 0.84], [0.3, 0.84], [0.36, 1]], p.light);
    for (const [x, y] of [[0.5, 0.62], [0.42, 0.78], [0.58, 0.78]] as const) box(p, x - 0.07, y, 0.14, 0.015, p.dark);
  },
  bridge: (p) => {
    box(p, 0, 0.7, 1, 0.05, p.fill);
    for (const x of [0.22, 0.78]) box(p, x - 0.025, 0.1, 0.05, 0.9, p.dark);
    p.g.beginPath();
    p.g.moveTo(0, 0.7 * p.h);
    p.g.quadraticCurveTo(0.22 * p.w, 0.1 * p.h, 0.22 * p.w, 0.1 * p.h);
    p.g.quadraticCurveTo(0.5 * p.w, 0.6 * p.h, 0.78 * p.w, 0.1 * p.h);
    p.g.quadraticCurveTo(0.78 * p.w, 0.1 * p.h, p.w, 0.7 * p.h);
    p.g.stroke();
    for (let i = 1; i < 8; i++) box(p, 0.22 + i * 0.07, 0.4 + Math.abs(i - 4) * 0.05, 0.008, 0.3 - Math.abs(i - 4) * 0.05, p.dark);
  },
  skyline: (p) => {
    for (const [x, w, h] of [[0.04, 0.16, 0.5], [0.22, 0.2, 0.86], [0.44, 0.16, 0.62], [0.62, 0.18, 0.94], [0.82, 0.14, 0.44]] as const) {
      box(p, x, 1 - h, w, h, p.fill);
      windows(p, x + 0.025, 1 - h + 0.06, Math.floor(w / 0.05) - 1, Math.floor(h / 0.1) - 1, 0.045, 0.085, 0.022);
    }
    box(p, 0.7, 0.02, 0.01, 0.1, p.dark);
  },
  pavilion: (p) => {
    box(p, 0.08, 0.5, 0.84, 0.5, p.fill);
    poly(p, [[0.04, 0.5], [0.5, 0.26], [0.96, 0.5]], p.dark);
    box(p, 0.46, 0.08, 0.02, 0.2, p.dark);
    poly(p, [[0.48, 0.08], [0.62, 0.13], [0.48, 0.18]], p.light);
    box(p, 0.16, 0.6, 0.68, 0.24, p.light);
    for (let i = 0; i < 6; i++) box(p, 0.2 + i * 0.1, 0.6, 0.012, 0.24, p.dark);
  },
  pin: (p) => {
    p.g.beginPath();
    p.g.moveTo(0.5 * p.w, 0);
    p.g.bezierCurveTo(0.7 * p.w, 0, 0.66 * p.w, 0.3 * p.h, 0.58 * p.w, 0.42 * p.h);
    p.g.bezierCurveTo(0.9 * p.w, 0.62 * p.h, 0.86 * p.w, p.h, 0.5 * p.w, p.h);
    p.g.bezierCurveTo(0.14 * p.w, p.h, 0.1 * p.w, 0.62 * p.h, 0.42 * p.w, 0.42 * p.h);
    p.g.bezierCurveTo(0.34 * p.w, 0.3 * p.h, 0.3 * p.w, 0, 0.5 * p.w, 0);
    p.g.fillStyle = p.light;
    p.g.fill();
    p.g.stroke();
    box(p, 0.4, 0.22, 0.2, 0.03, p.dark);
    box(p, 0.4, 0.28, 0.2, 0.03, p.dark);
  },
  billboard: (p) => {
    for (const x of [0.3, 0.7]) box(p, x - 0.015, 0.5, 0.03, 0.5, p.dark);
    box(p, 0.08, 0.1, 0.84, 0.44, p.fill);
    box(p, 0.12, 0.15, 0.76, 0.34, p.light);
    poly(p, [[0.2, 0.44], [0.42, 0.22], [0.58, 0.38], [0.7, 0.28], [0.8, 0.44]], p.dark);
    disc(p, 0.72, 0.24, 0.04, p.fill);
  },
  viaduct: (p) => {
    box(p, 0, 0.3, 1, 0.1, p.fill);
    box(p, 0, 0.24, 1, 0.03, p.dark);
    for (let i = 0; i < 5; i++) {
      box(p, 0.01 + i * 0.235, 0.4, 0.06, 0.6, p.dark);
      if (i < 4) poly(p, [[0.07 + i * 0.235, 0.4], [0.24 + i * 0.235, 0.4], [0.2 + i * 0.235, 0.5], [0.155 + i * 0.235, 0.56], [0.11 + i * 0.235, 0.5]], p.fill);
    }
    box(p, 0.5, 0.18, 0.2, 0.08, p.dark);
  },
  peaks: (p) => {
    poly(p, [[0, 1], [0.2, 0.46], [0.3, 0.38], [0.44, 0.7], [0.58, 0.1], [0.74, 0.58], [0.84, 0.42], [1, 1]], p.fill);
    poly(p, [[0.58, 0.1], [0.74, 0.58], [0.66, 1], [0.5, 0.5]], p.dark);
    poly(p, [[0.5, 0.26], [0.58, 0.1], [0.64, 0.3], [0.58, 0.34]], p.light);
    poly(p, [[0.2, 0.46], [0.3, 0.38], [0.34, 0.52], [0.26, 0.5]], p.light);
  },
};
