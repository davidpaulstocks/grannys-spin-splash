/** Landmark silhouettes, part one: the Garden to the Castle. Each draws on a 5:4 canvas, foot at the bottom. */

import { box, disc, dome, poly, windows, type Paint } from './landmarkPaint';

export type Draw = (p: Paint) => void;

export const KITS1: Readonly<Record<string, Draw>> = {
  /** The tower and hill; the sails are the turning part. */
  windmill: (p) => {
    poly(p, [[0, 1], [0.12, 0.84], [0.34, 0.76], [0.66, 0.76], [0.9, 0.84], [1, 1]], p.dark);
    poly(p, [[0.38, 0.8], [0.42, 0.4], [0.58, 0.4], [0.62, 0.8]], p.fill);
    poly(p, [[0.38, 0.4], [0.5, 0.26], [0.62, 0.4]], p.light);
    box(p, 0.47, 0.62, 0.06, 0.18, p.dark);
    windows(p, 0.485, 0.48, 1, 1, 0, 0, 0.035);
  },
  fridge: (p) => {
    box(p, 0.28, 0.06, 0.44, 0.94, p.fill);
    box(p, 0.28, 0.06, 0.44, 0.34, p.light);
    box(p, 0.3, 0.38, 0.4, 0.015, p.dark);
    box(p, 0.64, 0.14, 0.03, 0.18, p.dark);
    box(p, 0.64, 0.5, 0.03, 0.22, p.dark);
    disc(p, 0.38, 0.52, 0.025, p.dark);
    disc(p, 0.45, 0.6, 0.02, p.light);
    box(p, 0.15, 0.7, 0.13, 0.3, p.dark);
    box(p, 0.72, 0.82, 0.14, 0.18, p.dark);
  },
  /** A heap of workshop junk under the great cog (the cog turns). */
  gear: (p) => {
    poly(p, [[0, 1], [0.1, 0.8], [0.3, 0.72], [0.5, 0.78], [0.7, 0.7], [0.9, 0.82], [1, 1]], p.dark);
    box(p, 0.46, 0.45, 0.08, 0.4, p.fill);
    disc(p, 0.5, 0.45, 0.05, p.light);
    box(p, 0.08, 0.84, 0.24, 0.16, p.fill);
    box(p, 0.7, 0.8, 0.2, 0.2, p.fill);
  },
  blocks: (p) => {
    box(p, 0.12, 0.7, 0.28, 0.3, p.fill);
    box(p, 0.4, 0.7, 0.28, 0.3, p.light);
    box(p, 0.68, 0.7, 0.2, 0.3, p.dark);
    box(p, 0.24, 0.42, 0.28, 0.28, p.dark);
    box(p, 0.52, 0.42, 0.24, 0.28, p.fill);
    box(p, 0.38, 0.16, 0.26, 0.26, p.light);
    poly(p, [[0.36, 0.16], [0.51, 0.02], [0.66, 0.16]], p.dark);
    disc(p, 0.26, 0.85, 0.045, p.dark);
    disc(p, 0.51, 0.29, 0.04, p.fill);
  },
  /** The legs and hub of a big wheel; the rim and cars turn. */
  wheel: (p) => {
    poly(p, [[0.5, 0.46], [0.3, 1], [0.38, 1], [0.5, 0.62], [0.62, 1], [0.7, 1]], p.dark);
    box(p, 0.2, 0.96, 0.6, 0.04, p.fill);
    disc(p, 0.5, 0.46, 0.04, p.light);
  },
  /** A mirror ball hanging from a long cord over a stage. */
  discoball: (p) => {
    box(p, 0.49, 0, 0.02, 0.4, p.dark);
    disc(p, 0.5, 0.56, 0.26, p.fill);
    for (let i = -2; i <= 2; i++) {
      p.g.beginPath();
      p.g.moveTo((0.5 + i * 0.09) * p.w, 0.2 * p.h);
      p.g.quadraticCurveTo((0.5 + i * 0.16) * p.w, 0.56 * p.h, (0.5 + i * 0.09) * p.w, 0.92 * p.h);
      p.g.stroke();
    }
    disc(p, 0.43, 0.46, 0.05, p.light, false);
    box(p, 0.1, 0.96, 0.8, 0.04, p.dark);
  },
  /** A galleon's three masts, square sails and a crow's nest. */
  mast: (p) => {
    poly(p, [[0.05, 0.84], [0.95, 0.84], [0.82, 1], [0.18, 1]], p.dark);
    for (const [x, h] of [[0.28, 0.4], [0.5, 0.18], [0.72, 0.36]] as const) {
      box(p, x - 0.01, h, 0.02, 0.84 - h, p.dark);
      poly(p, [[x - 0.14, h + 0.06], [x + 0.14, h + 0.06], [x + 0.12, h + 0.3], [x - 0.12, h + 0.3]], p.light);
      poly(p, [[x - 0.12, h + 0.34], [x + 0.12, h + 0.34], [x + 0.14, h + 0.5], [x - 0.14, h + 0.5]], p.fill);
    }
    poly(p, [[0.5, 0.18], [0.64, 0.12], [0.5, 0.06]], p.dark);
  },
  /** A stepped temple with a palm either side. */
  temple: (p) => {
    for (let i = 0; i < 4; i++) box(p, 0.16 + i * 0.07, 1 - (i + 1) * 0.13, 0.68 - i * 0.14, 0.13, i % 2 ? p.light : p.fill);
    box(p, 0.38, 0.28, 0.24, 0.2, p.dark);
    box(p, 0.46, 0.34, 0.08, 0.14, p.light);
    for (const x of [0.08, 0.92]) {
      box(p, x - 0.01, 0.5, 0.02, 0.5, p.dark);
      for (const a of [-0.5, -0.1, 0.3]) poly(p, [[x, 0.5], [x + 0.1 + a * 0.2, 0.42 - a * 0.1], [x + 0.02, 0.56]], p.fill);
    }
  },
  castle: (p) => {
    box(p, 0.1, 0.5, 0.8, 0.5, p.fill);
    for (const x of [0.06, 0.4, 0.72]) {
      box(p, x, 0.22, 0.22, 0.78, p.fill);
      poly(p, [[x - 0.02, 0.24], [x + 0.11, 0.04], [x + 0.24, 0.24]], p.dark);
    }
    for (let i = 0; i < 6; i++) box(p, 0.1 + i * 0.14, 0.44, 0.07, 0.06, p.fill);
    box(p, 0.44, 0.7, 0.12, 0.3, p.dark);
    windows(p, 0.14, 0.36, 1, 1, 0, 0, 0.03);
    windows(p, 0.5, 0.34, 1, 1, 0, 0, 0.03);
    windows(p, 0.8, 0.36, 1, 1, 0, 0, 0.03);
  },
  lighthouse: (p) => {
    poly(p, [[0.36, 1], [0.42, 0.28], [0.58, 0.28], [0.64, 1]], p.light);
    poly(p, [[0.385, 0.72], [0.395, 0.58], [0.605, 0.58], [0.615, 0.72]], p.dark);
    poly(p, [[0.4, 0.44], [0.41, 0.34], [0.59, 0.34], [0.6, 0.44]], p.dark);
    box(p, 0.4, 0.14, 0.2, 0.14, p.dark);
    box(p, 0.43, 0.17, 0.14, 0.08, p.light);
    dome(p, 0.5, 0.14, 0.12, p.fill);
    box(p, 0.34, 0.27, 0.32, 0.03, p.dark);
  },
};
