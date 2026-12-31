/** What moves on the water round the Speedboat, put down farthest first: the sun and its path, the bridge and the town, a yacht, the waves that come at her, posts going by, foam lines, the white water along her sides, spray. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { bowPuff, plumeAt, postZ, streakZ, washZ, waveRow, waveShow } from './boatRules';
import { hullAt, pick, reach, tallAt, xAt } from './boatKit';
import { shapeOf, type Cards, type P3 } from './Cards';
import { AHEAD, BOAT, FOAM, POSTS, WAVES, YACHT } from './speedboat.data';

const SIDES = [-1, 1] as const;

function ahead(c: Cards, s: Stage, t: number): void {
  const z = AHEAD.z;
  const y = s.floorY + tallAt(s, AHEAD.rock.up * Math.sin(t * AHEAD.rock.hz * Math.PI * 2), z);
  const sun = pick(s, AHEAD.sun);
  const sx = xAt(s, sun.x, z);
  const sh = tallAt(s, sun.h, z);
  c.stand('sun', sx, y - sh * 0.3, z * s.d, sh);
  for (const p of pick(s, AHEAD.town)) c.stand('town', xAt(s, p.x, z), y - 3, z * s.d, tallAt(s, p.h, z), { flip: p.x < 0 });
  const br = pick(s, AHEAD.bridge);
  const bh = tallAt(s, br.h, z);
  const bw = bh * shapeOf('bridge');
  const bx = xAt(s, br.x, z);
  c.stand('bridge', bx, y - 3, z * s.d, bh);
  // Its lamps have just come on; they shimmer, and the two on the towers blink.
  const lh = tallAt(s, pick(s, AHEAD.lampH), z);
  AHEAD.lamps.forEach(([u, v], i) => {
    const a = i < 2 ? (Math.sin(t * 3.2 + i * Math.PI) > 0 ? 1 : 0.15) : 0.7 + 0.25 * Math.sin(t * 2 + i * 1.7);
    c.stand('light', bx + (u - 0.5) * bw, y + v * bh - lh / 2, z * s.d, lh, { a, rgb: i < 2 ? [1, 0.36, 0.32] : [1, 0.86, 0.5] });
  });
  // The sun's path down the water.
  const [near, w] = [-2.45, sh * 0.8];
  const wide = (w * seenAt(z)) / seenAt(near);
  const px = xAt(s, sun.x, near);
  c.put('path', [[sx - w / 2, y, z * s.d], [sx + w / 2, y, z * s.d], [px + wide / 2, s.floorY, near * s.d], [px - wide / 2, s.floorY, near * s.d]], { a: 0.75 + 0.15 * Math.sin(t * 1.7), foot: 0.1 });
  const nx = ((((YACHT.at + YACHT.speed * t + 1.3) % 2.6) + 2.6) % 2.6) - 1.3;
  c.stand('sail', xAt(s, nx, YACHT.z), y - 4, YACHT.z * s.d, tallAt(s, pick(s, YACHT.h), YACHT.z), {}, Math.sin(t * 0.9) * 0.05);
}

/** One wave coming at her: whole past her bow, parted by her sides nearer than that. */
function row(c: Cards, s: Stage, z: number, i: number, t: number): void {
  const a = waveShow(z);
  if (a < 0.02) return;
  const n = WAVES.segments;
  const k01 = (z - WAVES.start) / (WAVES.end - WAVES.start);
  const h = pick(s, WAVES.h) * (WAVES.grow[0] + (WAVES.grow[1] - WAVES.grow[0]) * k01);
  const y = s.floorY;
  for (const side of SIDES) {
    const at = (k: number): P3 => {
      const u = k / n;
      const zz = z - WAVES.bend * u * u;
      const from = hullAt(s, z);
      return [side * (from + (Math.max(from, reach(s, zz)) - from) * u), y, zz * s.d];
    };
    for (let k = 0; k < n; k++) {
      const p = at(k);
      const q = at(k + 1);
      const up = (j: number, zz: number): number => tallAt(s, h, zz / s.d) * (1 + WAVES.heave * Math.sin(j * 1.7 + i * 2.3 + side + t * 1.4));
      const j = (k + i + (side > 0 ? 2 : 0)) % 4;
      c.put('crest', [[p[0], y + up(k, p[2]), p[2]], [q[0], y + up(k + 1, q[2]), q[2]], [q[0], y, q[2]], [p[0], y, p[2]]], { cut: [j / 4, (j + 1) / 4], a });
    }
  }
}

/** A point on the water beside her, `u` 0 at her side and 1 at the edge of the view, on the side of `i`. */
function beside(s: Stage, i: number, u: number, z: number): number {
  const from = hullAt(s, z);
  return (i % 2 ? 1 : -1) * (from + (Math.max(from, reach(s, z) * 0.95) - from) * u);
}

function streaks(c: Cards, s: Stage, t: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const z = streakZ(t, (i * 0.618) % 1);
    const x = beside(s, i, 0.1 + 0.85 * ((i * 0.7548) % 1), z);
    const w = ((FOAM.streaks.w * s.width) / 2) * (0.6 + 0.6 * ((i * 0.37) % 1));
    const deep = FOAM.streaks.deep * s.d;
    const y = s.floorY + 1;
    c.put('streak', [[x - w / 2, y, z * s.d - deep], [x + w / 2, y, z * s.d - deep], [x + w / 2, y, z * s.d + deep], [x - w / 2, y, z * s.d + deep]], { a: waveShow(z), flip: i % 3 === 0 });
  }
}

/** The white water that runs aft along both her sides. */
function wash(c: Cards, s: Stage, t: number): void {
  const w = (FOAM.wash.w * s.width) / 2;
  const y = s.floorY + 1.4;
  for (const side of SIDES)
    for (let i = 0; i <= FOAM.wash.parts; i++) {
      const { far, near } = washZ(t, i);
      if (near < BOAT.bow + 0.1) continue;
      // Cut in two so that it follows the turn of her bow.
      const at = (z: number, out: number): P3 => {
        const zz = Math.max(z, BOAT.bow + 0.02);
        const wide = w * (0.45 + 0.55 * Math.min(1, (zz - BOAT.bow) / 1.4));
        return [side * (hullAt(s, zz) - w * 0.06 + out * wide), y, zz * s.d];
      };
      const a = FOAM.wash.a * Math.min(1, Math.max(0, (near - BOAT.bow) * 3));
      const q = side < 0 ? [at(far, 1), at(far, 0), at(near, 0), at(near, 1)] : [at(far, 0), at(far, 1), at(near, 1), at(near, 0)];
      c.put('wash', q as unknown as Parameters<Cards['put']>[1], { a, flip: side < 0 });
    }
}

/** What her bow throws to both sides. */
function bow(c: Cards, s: Stage, t: number, n: number): void {
  const z = FOAM.bow.z;
  const h = tallAt(s, pick(s, FOAM.bow.h), z);
  for (const side of SIDES)
    for (let i = 0; i < n; i++) {
      const k = (t / FOAM.bow.lifeS + i / n + (side > 0 ? 0.07 : 0)) % 1;
      const p = bowPuff(k);
      const zz = z + 0.55 * k;
      c.stand('puff', side * (hullAt(s, z) + h * (0.2 + 2.1 * p.out)), s.floorY + h * p.up * 1.5 - h * 0.25, zz * s.d, h * p.size, { a: p.a, flip: i % 2 === 0 });
    }
}

function plume(c: Cards, s: Stage, t: number): void {
  const p = plumeAt(t);
  if (!p) return;
  const z = FOAM.plume.z;
  const h = tallAt(s, pick(s, FOAM.plume.h), z) * p.up;
  c.stand('plume', p.side * (hullAt(s, z) + h * 0.3), s.floorY - h * 0.08, z * s.d, h, { a: p.a * 0.92, flip: p.side < 0 });
}

/** Glints that come and go over the water, each at its own spot and beat. */
function glints(c: Cards, s: Stage, t: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const beat = t * 0.7 + i * 0.618;
    const on = Math.sin((beat % 1) * Math.PI) ** 6;
    if (on < 0.04) continue;
    const turn = Math.floor(beat);
    const z = -4 + 3.7 * ((i * 0.5698 + turn * 0.211) % 1) ** 0.6;
    const h = tallAt(s, pick(s, FOAM.glints.h), z) * (0.4 + 0.6 * on);
    c.stand('sparkle', beside(s, i, (i * 0.7548 + turn * 0.327) % 1, z), s.floorY - h * 0.2, z * s.d, h, { a: on, rgb: [1, 0.95, 0.8] });
  }
}

/** The whole sea at time `t`. */
export function drawSea(c: Cards, s: Stage, t: number, low: boolean): void {
  ahead(c, s, t);
  const n = low ? WAVES.low : WAVES.n;
  const items: { z: number; draw: () => void }[] = [];
  for (let i = 0; i < n; i++) {
    const z = waveRow(t, i, n);
    items.push({ z, draw: () => row(c, s, z, i, t) });
  }
  for (let i = 0; i < POSTS.n; i++) {
    const z = postZ(t, i);
    const x = ((pick(s, POSTS.x)[i] ?? 2) * s.width) / 2;
    items.push({ z, draw: () => c.stand('marker', x, s.floorY - 4, z * s.d, tallAt(s, pick(s, POSTS.h), 0), { a: Math.min(1, (z + 4) * 2) }) });
  }
  items.sort((a, b) => a.z - b.z);
  streaks(c, s, t, low ? FOAM.streaks.low : FOAM.streaks.full);
  for (const it of items) it.draw();
  wash(c, s, t);
  bow(c, s, t, low ? FOAM.bow.low : FOAM.bow.n);
  glints(c, s, t, low ? FOAM.glints.low : FOAM.glints.full);
  plume(c, s, t);
}

/** The most cards the sea ever puts down. */
export const SEA_CARDS = 20 + WAVES.n * WAVES.segments * 2 + POSTS.n + FOAM.streaks.full + (FOAM.wash.parts + 1) * 2 + FOAM.bow.n * 2 + FOAM.glints.full + 1;
