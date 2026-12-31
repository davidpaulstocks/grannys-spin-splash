/** What fills and swings over the Pirate Ship's deck: the big patched sail on its yard, the pennant over the crow's nest, the bunting, the lantern. */

import type { Stage } from '../../diorama/dioramaRules';
import { shapeOf, type Cards, type P3 } from './Cards';
import type { Roll } from './rollRules';
import { FLAGS, LANTERN, MASTS, NEST, SAIL } from './ship.data';
import { pick, tallAt, xAt } from './shipKit';

function sail(c: Cards, s: Stage, t: number, roll: Roll): void {
  const m = pick(s, MASTS).fore;
  const z = m.z * s.d + 4;
  const x = xAt(s, m.x, m.z);
  const h = tallAt(s, pick(s, SAIL.h), m.z);
  const w = (h * shapeOf('sail')) / 2;
  const foot = s.floorY + tallAt(s, pick(s, SAIL.foot), m.z);
  const lean = roll.swing * 0.16;
  // It hangs from the yard: the top stays, the foot swings and bellies.
  const breath = 0.6 + 0.4 * Math.sin(t * 0.8) + 0.12 * Math.sin(t * 2.3);
  const at = (i: number, j: number): P3 => {
    const u = (i / SAIL.cols) * 2 - 1;
    const v = j / SAIL.rows;
    const slack = Math.sin(v * Math.PI * 0.62);
    const wide = 0.95 + SAIL.belly * slack * breath * 0.5;
    const lift = (1 - u * u) * v * v * SAIL.belly * (0.5 + breath) * h * 0.5;
    const ripple = Math.sin(t * 2.2 + i * 1.1 + v * 2) * v * h * 0.012;
    return [x + u * w * wide + lean * v * h, foot + h * (1 - v) + lift + ripple + u * w * lean * 0.4, z];
  };
  const shade = (i: number, v: number): number[] => {
    const u = (i / SAIL.cols) * 2 - 1;
    // Lit from behind on the right, where the low sun comes through it.
    const k = 0.9 + 0.12 * u + 0.05 * Math.sin(i * 1.7 + t * 0.8) - 0.06 * v;
    return [Math.min(1.1, k + 0.05), k, k * 0.95];
  };
  for (let j = 0; j < SAIL.rows; j++)
    for (let i = 0; i < SAIL.cols; i++)
      c.put('sail', [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], {
        cut: [i / SAIL.cols, (i + 1) / SAIL.cols],
        down: [j / SAIL.rows, (j + 1) / SAIL.rows],
        rgb: shade(i + 0.5, j / SAIL.rows),
        low: shade(i + 0.5, (j + 1) / SAIL.rows),
      });
  const yh = h * 0.075;
  c.put('yard', [[x - w * 1.12, foot + h + yh, z], [x + w * 1.12, foot + h + yh, z], [x + w * 1.12, foot + h - yh * 0.4, z], [x - w * 1.12, foot + h - yh * 0.4, z]]);
}

/** The long pennant, in four lengths that ripple. */
function pennant(c: Cards, s: Stage, t: number): void {
  const m = pick(s, MASTS).nest;
  const h = tallAt(s, pick(s, NEST.pennant), m.z);
  const long = h * shapeOf('pennant');
  const x = xAt(s, m.x, m.z);
  const y = s.floorY + tallAt(s, m.h, m.z) * 0.97;
  const n = 5;
  const at = (i: number): number => Math.sin(t * 4.2 - i * 1.15) * h * 0.14 * (i / n);
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [x + (long * i) / n, x + (long * (i + 1)) / n];
    c.put('pennant', [[x0, y + at(i), m.z * s.d], [x1, y + at(i + 1), m.z * s.d], [x1, y - h + at(i + 1), m.z * s.d], [x0, y - h + at(i), m.z * s.d]], { cut: [i / n, (i + 1) / n] });
  }
}

function bunting(c: Cards, s: Stage, t: number, roll: Roll): void {
  for (const f of pick(s, FLAGS)) {
    const h = tallAt(s, pick(s, FLAGS.h), f.z);
    const n = FLAGS.parts;
    const [a, b] = [f.a, f.b].map(([nx, up]) => [xAt(s, nx, f.z), s.floorY + tallAt(s, up, f.z)] as const);
    if (!a || !b) continue;
    const sag = tallAt(s, f.sag, f.z);
    const at = (k: number): readonly [number, number] => {
      const hang = 4 * k * (1 - k);
      return [a[0] + (b[0] - a[0]) * k + hang * roll.swing * sag, a[1] + (b[1] - a[1]) * k - hang * sag * (1 + 0.08 * Math.sin(t * 1.4 + k * 3))];
    };
    for (let i = 0; i < n; i++) {
      const [p, q] = [at(i / n), at((i + 1) / n)];
      const blow = (k: number): number => h * (0.1 + 0.1 * Math.sin(t * 3 + k * 1.3)) + roll.swing * h * 0.8;
      c.put('flags', [[p[0], p[1], f.z * s.d], [q[0], q[1], f.z * s.d], [q[0] + blow(i + 1), q[1] - h, f.z * s.d], [p[0] + blow(i), p[1] - h, f.z * s.d]], { cut: [(i % 4) / 4, ((i % 4) + 1) / 4] });
    }
  }
}

function lantern(c: Cards, s: Stage, t: number, roll: Roll): void {
  const l = pick(s, LANTERN);
  const x = xAt(s, l.x, l.z);
  const top = s.floorY + tallAt(s, l.up, l.z);
  const rope = tallAt(s, l.rope, l.z);
  const h = tallAt(s, l.h, l.z);
  const z = l.z * s.d;
  const a = roll.swing * 1.5;
  const down = (r: number): readonly [number, number] => [x + Math.sin(a) * r, top - Math.cos(a) * r];
  const [ex, ey] = down(rope);
  const w = h * 0.03;
  c.put('rope', [[x - w, top, z], [x + w, top, z], [ex + w, ey, z], [ex - w, ey, z]], { cut: [0, 0.04] });
  const [fx, fy] = down(rope + h);
  const [gx, gy] = down(rope + h * 0.6);
  const glow = h * (1.9 + 0.12 * Math.sin(t * 7) + 0.08 * Math.sin(t * 11.3));
  c.stand('halo', gx, gy - glow / 2, z, glow, { a: 0.75 });
  c.stand('lantern', fx, fy, z, h, {}, a);
}

export function drawRig(c: Cards, s: Stage, t: number, roll: Roll): void {
  sail(c, s, t, roll);
  pennant(c, s, t);
  bunting(c, s, t, roll);
  lantern(c, s, t, roll);
}

/** The most cards the rig ever puts down. */
export const RIG_CARDS = SAIL.cols * SAIL.rows + 1 + 5 + FLAGS.parts * 2 + 3;
