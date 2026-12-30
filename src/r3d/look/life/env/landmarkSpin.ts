/** The turning part of a landmark (sails, rim, cog, mirror-ball glints): drawn once on its own square canvas and turned slowly about its hub. `x`, `y` is the hub on the landmark's canvas (shares), `size` the part's width as a share of the landmark's width, `rps` turns a second. */

import { disc, poly } from './landmarkPaint';
import type { Draw } from './landmarkKits1';

export interface SpinRow {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly rps: number;
  readonly draw: Draw;
}

/** Four straight arms, each a lattice sail. */
const sails: Draw = (p) => {
  for (let i = 0; i < 4; i++) {
    p.g.save();
    p.g.translate(p.w / 2, p.h / 2);
    p.g.rotate((i * Math.PI) / 2);
    p.g.translate(-p.w / 2, -p.h / 2);
    poly(p, [[0.5, 0.5], [0.54, 0.46], [0.54, 0.06], [0.74, 0.06], [0.74, 0.38], [0.54, 0.5]], p.light);
    poly(p, [[0.5, 0.5], [0.5, 0.04], [0.54, 0.04], [0.54, 0.5]], p.dark);
    p.g.restore();
  }
  disc(p, 0.5, 0.5, 0.05, p.dark);
};
/** A rim, spokes and gondolas. */
const rim: Draw = (p) => {
  p.g.lineWidth = p.w / 40;
  p.g.beginPath();
  p.g.ellipse(p.w / 2, p.h / 2, p.w * 0.46, p.w * 0.46, 0, 0, Math.PI * 2);
  p.g.stroke();
  p.g.strokeStyle = p.dark;
  p.g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const x = 0.5 + Math.cos(a) * 0.46 * (p.w / p.h);
    const y = 0.5 + Math.sin(a) * 0.46;
    p.g.beginPath();
    p.g.moveTo(p.w / 2, p.h / 2);
    p.g.lineTo(x * p.w, y * p.h);
    p.g.stroke();
    disc(p, x, y, 0.035, i % 2 ? p.light : p.fill);
  }
  disc(p, 0.5, 0.5, 0.05, p.light);
};

/** A great cog: teeth round a disc with a hole. */
const cog: Draw = (p) => {
  const n = 12;
  p.g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n;
    const r = i % 2 ? 0.36 : 0.47;
    const x = p.w / 2 + Math.cos(a) * r * p.w;
    const y = p.h / 2 + Math.sin(a) * r * p.h;
    if (!i) p.g.moveTo(x, y);
    else p.g.lineTo(x, y);
  }
  p.g.closePath();
  p.g.fillStyle = p.fill;
  p.g.fill();
  p.g.stroke();
  disc(p, 0.5, 0.5, 0.22, p.dark);
  disc(p, 0.5, 0.5, 0.08, p.light);
};

export const SPINS: Readonly<Record<string, SpinRow>> = {
  windmill: { x: 0.5, y: 0.42, size: 0.56, rps: 0.04, draw: sails },
  wheel: { x: 0.5, y: 0.46, size: 0.88, rps: 0.012, draw: rim },
  gear: { x: 0.5, y: 0.45, size: 0.84, rps: 0.01, draw: cog },
};
