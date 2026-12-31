/** What lies beyond the Pirate Ship's rail, farthest first: an island, another sail, the swells, a leaping dolphin, evening glints. The whole of it leans and lifts with the roll. */

import { pastView, seenAt, type Stage } from '../../diorama/dioramaRules';
import type { Cards, P3 } from './Cards';
import { leapAt, swellAt, type Roll } from './rollRules';
import { FAR, SEA } from './ship.data';
import { pick, tallAt, xAt } from './shipKit';

const SEGMENTS = 6;

/** The sea's colour `k` of the way from the horizon to the ship. */
function colourAt(k: number): readonly number[] {
  const at = Math.max(0, Math.min(1, k)) * (SEA.colours.length - 1);
  const i = Math.min(SEA.colours.length - 2, Math.floor(at));
  const [a = [], b = []] = [SEA.colours[i], SEA.colours[i + 1]];
  return [0, 1, 2].map((c) => (a[c] ?? 0) + ((b[c] ?? 0) - (a[c] ?? 0)) * (at - i));
}

export function drawSea(c: Cards, s: Stage, t: number, roll: Roll, low: boolean): void {
  const under = pick(s, SEA.under) * s.height;
  const tan = Math.tan(roll.lean);
  // A lift that shows the same at every depth: the ship's nose goes up and down.
  const y = (x: number, z: number): number => s.floorY - under + x * tan + (roll.lift * s.height * Math.min(1, -z)) / seenAt(z);
  const half = (z: number): number => s.width / 2 / seenAt(z) + s.d * pastView(z, 0.2 - z * 0.12);
  // Rows close up toward the horizon, as the eye sees them.
  const depth = (k: number): number => 1 - 1 / (1 / (1 - SEA.far) + (1 / (1 - SEA.near) - 1 / (1 - SEA.far)) * k);
  const p = (u: number, z: number, up = 0): P3 => [u * half(z), y(u * half(z), z) + up, z * s.d];
  for (let r = 0; r < SEA.rows; r++) {
    const [k0, k1] = [r / SEA.rows, (r + 1) / SEA.rows];
    const [z0, z1] = [depth(k0), depth(k1)];
    c.put('flat', [p(-1, z0), p(1, z0), p(1, z1), p(-1, z1)], { rgb: colourAt(k0 * 3), low: colourAt(k1 * 3) });
  }

  const isle = FAR.island;
  const ix = xAt(s, pick(s, isle.x), isle.z);
  const ih = tallAt(s, pick(s, isle.h), isle.z);
  c.stand('island', ix, y(ix, isle.z) - ih * 0.05, isle.z * s.d, ih, { rgb: [0.98, 0.93, 0.92] }, roll.lean);

  const items: { readonly z: number; readonly draw: () => void }[] = [];
  const g = FAR.galleon;
  const nx = ((((g.at + g.speed * t + 1.5) % 3) + 3) % 3) - 1.5;
  items.push({
    z: g.z,
    draw: () => {
      const x = xAt(s, nx, g.z);
      const h = tallAt(s, pick(s, g.h), g.z);
      c.stand('galleon', x, y(x, g.z) - h * 0.06, g.z * s.d, h, { rgb: [0.98, 0.95, 0.95] }, roll.lean + Math.sin(t * 0.7) * 0.035);
    },
  });

  const n = low ? SEA.waves.low : SEA.waves.n;
  for (let i = 0; i < n; i++) {
    const k = swellAt(t, i, n, SEA.waves.periodS);
    // As far as the rail lets the eye see.
    const z = depth(0.02 + k * 0.6);
    const h = tallAt(s, pick(s, SEA.waves.h), z) * (0.4 + 0.6 * Math.sin(k * Math.PI)) * (1 + k);
    items.push({
      z,
      draw: () => {
        for (let j = 0; j < SEGMENTS; j++) {
          const [u0, u1] = [(j / SEGMENTS) * 2 - 1, ((j + 1) / SEGMENTS) * 2 - 1];
          const wave = (u: number): number => Math.sin(u * 5 + i * 2 + t * 0.8) * h * 0.3;
          const q = (j + i) % 2;
          c.put('crest', [p(u0, z, h + wave(u0)), p(u1, z, h + wave(u1)), p(u1, z, wave(u1)), p(u0, z, wave(u0))], { cut: [q / 2, (q + 1) / 2], a: Math.min(1, k * 5, (1 - k) * 6) * 0.85 });
        }
      },
    });
  }

  const d = FAR.dolphin;
  const turn = Math.floor(t / d.everyS);
  const k = (t - turn * d.everyS) / d.forS;
  if (k < 1.3)
    items.push({
      z: d.z,
      draw: () => {
        const way = turn % 2 ? -1 : 1;
        const from = ((turn * 0.618) % 1) * 1.1 - 0.75;
        const leap = leapAt(k);
        const h = tallAt(s, pick(s, d.h), d.z);
        const x = xAt(s, from + way * (leap.along - 0.5) * d.across, d.z);
        const up = tallAt(s, pick(s, d.up), d.z) * leap.up;
        if (k < 1) c.stand('dolphin', x, y(x, d.z) + up - h * 0.7, d.z * s.d, h, { flip: way < 0 }, leap.turn * way);
        // It goes in with a splash, and came out of one.
        for (const [end, since] of [[0, k], [1, k - 0.92]] as const) {
          if (since < 0 || since > 0.36) continue;
          const px = xAt(s, from + way * (end - 0.5) * d.across, d.z);
          c.stand('plash', px, y(px, d.z) - h * 0.15, d.z * s.d, h * (0.5 + since * 1.6), { a: 1 - since / 0.36 });
        }
      },
    });
  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.draw();

  const m = low ? SEA.sparkles.low : SEA.sparkles.full;
  for (let i = 0; i < m; i++) {
    const beat = t * 0.45 + i * 0.618;
    const on = Math.sin((beat % 1) * Math.PI) ** 5;
    if (on < 0.05) continue;
    const at = Math.floor(beat);
    // They gather under the sun, on the right.
    const u = 0.5 + (((i * 0.7548 + at * 0.327) % 1) * 2 - 1) * 0.7 * (0.3 + 0.7 * ((i * 0.37) % 1));
    const z = depth(0.06 + 0.5 * ((i * 0.5698 + at * 0.211) % 1));
    const h = tallAt(s, pick(s, SEA.sparkles.h), z) * (0.4 + 0.6 * on);
    const x = xAt(s, u, z);
    c.stand('sparkle', x, y(x, z) - h * 0.4, z * s.d, h, { a: on });
  }
}

/** The most cards the sea ever puts down. */
export const SEA_CARDS = SEA.rows + 2 + SEA.waves.n * SEGMENTS + 4 + SEA.sparkles.full;
