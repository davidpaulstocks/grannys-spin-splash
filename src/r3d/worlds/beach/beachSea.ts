/** What moves on the Beach's water, put down farthest first: the lighthouse, sails, rolling waves with their foam, the pier the waves pass under, buoys, glitter. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { BUOYS, FAR, PIER, WAVES } from './beach.data';
import { pick, reach, tallAt, xAt } from './beachKit';
import type { Cards, P3 } from './Cards';
import { foamEdge, shoreZ, waveAt, waveZ, type Wave } from './shoreRules';

interface Item {
  readonly z: number;
  readonly draw: () => void;
}

/** One crest rolling in, in pieces that bend with the bay. */
function roller(c: Cards, s: Stage, w: Wave, i: number): void {
  const n = WAVES.segments;
  const h0 = pick(s, WAVES.h) * w.up;
  const at = (k: number): readonly [number, number] => {
    const u = (k / n) * 2 - 1;
    const z = waveZ(w.come, u);
    return [u * reach(s, z), z];
  };
  // It fades in at the horizon and lets go of its height at the shore.
  const a = Math.min(1, w.up * 3);
  for (let k = 0; k < n; k++) {
    const [x0, z0] = at(k);
    const [x1, z1] = at(k + 1);
    const [t0, t1] = [tallAt(s, h0, z0), tallAt(s, h0, z1)];
    const y = s.floorY;
    // The picture runs on from piece to piece and meets itself every fourth.
    const j = (k + i) % 4;
    c.put('crest', [[x0, y + t0, z0 * s.d], [x1, y + t1, z1 * s.d], [x1, y, z1 * s.d], [x0, y, z0 * s.d]], { cut: [j / 4, (j + 1) / 4], a });
  }
}

/** The foam and the film of water behind it, lying on the sand from the shore to `run`. */
function wash(c: Cards, s: Stage, run: number, foam: number, i: number): void {
  const n = WAVES.segments;
  const y = s.floorY + 1;
  const at = (k: number, by: number): P3 => {
    const u = (k / n) * 2 - 1;
    const wave = run > 0 ? 0.03 * run * Math.sin(u * 7 + i * 2) : 0;
    const z = shoreZ(u) + by + wave;
    return [u * reach(s, z), y, z * s.d];
  };
  const end = 0.05 + run * WAVES.run;
  for (let k = 0; k < n; k++) {
    if (run > 0.02) c.put('veil', [at(k, -0.06), at(k + 1, -0.06), at(k + 1, end - 0.02), at(k, end - 0.02)], { a: foam * 0.85, foot: foam * 0.6 });
    const j = (k + i) % 4;
    c.put('lace', [at(k, end - 0.17), at(k + 1, end - 0.17), at(k + 1, end), at(k, end)], { cut: [j / 4, (j + 1) / 4], a: foam });
  }
}

/** One length of the pier: its legs, its deck, its two rails. */
function pierPart(c: Cards, s: Stage, i: number): Item {
  const span = (PIER.to - PIER.from) / PIER.parts;
  const near = PIER.from + span * i;
  const far = near + span;
  const x = xAt(s, pick(s, PIER.x), PIER.from);
  const half = (pick(s, PIER.half) * s.width) / 2 / seenAt(PIER.from);
  const y = s.floorY + tallAt(s, pick(s, PIER.h), PIER.from);
  const up = (y - s.floorY) * PIER.rail;
  const [a, b] = [far * s.d, near * s.d];
  const pale = (z: number): number[] => [1, 1, 1].map((v) => v * (1 - 0.03 * (PIER.from - z)));
  return {
    z: near - 0.01,
    draw: (): void => {
      const rgb = pale(near);
      for (const d of [-1, 1]) {
        const w = half * 0.13;
        const lx = x + d * half * 0.86;
        c.put('leg', [[lx - w, y, b], [lx + w, y, b], [lx + w, s.floorY, b], [lx - w, s.floorY, b]], { rgb });
      }
      c.put('deck', [[x - half, y, a], [x - half, y, b], [x + half, y, b], [x + half, y, a]], { rgb });
      if (i === PIER.parts - 1) {
        const h = tallAt(s, pick(s, PIER.kiosk), PIER.to);
        c.stand('kiosk', x, y, a, h);
      }
      for (const d of [-1, 1]) c.put('rail', [[x + d * half, y + up, a], [x + d * half, y + up, b], [x + d * half, y, b], [x + d * half, y, a]], { rgb });
    },
  };
}

/** Glints that come and go over the water, each at its own spot and beat. */
function glitter(c: Cards, s: Stage, t: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const beat = t * 0.42 + i * 0.618;
    const on = Math.sin((beat % 1) * Math.PI) ** 6;
    if (on < 0.04) continue;
    const turn = Math.floor(beat);
    const u = (((i * 0.7548 + turn * 0.327) % 1) * 2 - 1) * 0.95;
    const k = (i * 0.5698 + turn * 0.211) % 1;
    const z = WAVES.start + (shoreZ(u) - 0.1 - WAVES.start) * k ** 0.6;
    const h = tallAt(s, pick(s, WAVES.sparkles.h), z) * (0.4 + 0.6 * on);
    c.stand('sparkle', u * reach(s, z), s.floorY - h * 0.2, z * s.d, h, { a: on });
  }
}

/** The whole sea at time `t`. */
export function drawSea(c: Cards, s: Stage, t: number, low: boolean): void {
  const n = low ? WAVES.low : WAVES.n;
  const waves = [...Array(n).keys()].map((i) => waveAt(t, i, n));
  const y = s.floorY;
  const items: Item[] = [];
  const add = (z: number, draw: () => void): void => void items.push({ z, draw });
  const lh = pick(s, FAR.lighthouse);
  add(lh.z, () => c.stand('lighthouse', xAt(s, lh.x, lh.z), y, lh.z * s.d, tallAt(s, lh.h, lh.z), { rgb: [0.97, 0.99, 1] }));
  for (const b of FAR.boats) {
    const nx = (((b.at + b.speed * t + 1.4) % 2.8) + 2.8) % 2.8 - 1.4;
    add(b.z, () => c.stand('boat', xAt(s, nx, b.z), y - 6, b.z * s.d, tallAt(s, pick(s, b.h), b.z), { flip: b.speed < 0 }, Math.sin(t * 0.8 + b.at * 9) * 0.05));
  }
  waves.forEach((w, i) => add(waveZ(w.come, -0.4), () => w.up > 0.02 && w.come < 1 && roller(c, s, w, i)));
  BUOYS.forEach((b, i) =>
    add(b.z, () => {
      const h = tallAt(s, pick(s, b.h), b.z);
      c.stand('buoy', xAt(s, pick(s, b.x), b.z), y + Math.sin(t * 1.2 + i * 2) * h * 0.16 - h * 0.1, b.z * s.d, h, {}, Math.sin(t + i) * 0.22);
    }),
  );
  for (let i = 0; i < PIER.parts; i++) items.push(pierPart(c, s, i));
  items.sort((a, b) => a.z - b.z);
  // The foam lies on the sand, nearer than the sea and under the pier's first legs.
  waves.forEach((w, i) => w.run > 0 && wash(c, s, w.run, w.foam, i));
  // A thin edge of foam is always there.
  wash(c, s, 0, 0.75 + 0.2 * Math.sin(t * 0.9), 1);
  for (const it of items) it.draw();
  glitter(c, s, t, low ? WAVES.sparkles.low : WAVES.sparkles.full);
}

/** How deep the foam lies now at `u`, for the birds that keep off it. */
export const foamZ = (t: number, u: number, low: boolean): number =>
  shoreZ(u) + 0.05 + foamEdge(t, low ? WAVES.low : WAVES.n) * WAVES.run;

/** The most cards the sea ever puts down. */
export const SEA_CARDS = WAVES.n * WAVES.segments * 3 + WAVES.segments * 2 + PIER.parts * 6 + WAVES.sparkles.full + 12;
