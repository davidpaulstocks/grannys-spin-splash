/** Leafy crowns and hedges built from clustered leaf cards: lit and warm on the sun side, cool in shade, ragged at the rim so the sky shows through. */

import type { Stage } from '../../diorama/dioramaRules';
import type { Builder } from '../../diorama/stageBuilder';
import { COUNT, PALETTE, WIND } from './ground.data';
import { card, type CardOpts } from './lookDraw';
import { crownLight } from './groundRules';

type Dice = () => number;

/** A clump's colour from how lit it is: shade is cool and dim, the sun side warm and bright (the light coming through the leaves). */
export function crownTint(lit: number, jitter: number): readonly number[] {
  const t = (lit + 1) / 2;
  const warm = Math.max(0, t - 0.55) / 0.45;
  const cool = Math.max(0, 0.5 - t) / 0.5;
  const base = 0.72 + 0.36 * t + jitter;
  return [0, 1, 2].map(
    (i) =>
      base * (1 + ((PALETTE.glow[i] ?? 1) - 1) * warm) * (1 + ((PALETTE.shade[i] ?? 1) - 1) * cool),
  );
}

/** A tree: a trunk with bark, three levels of limbs, then a crown of clumps from the middle out. `h` is its real height. */
export function tree(
  b: Builder,
  s: Stage,
  x: number,
  z: number,
  h: number,
  r: Dice,
  full: boolean,
): void {
  const y = s.floorY;
  card(b, s, 'trunk', x, y, z - 2, h * 0.56, {
    wide: 0.7,
    rgb: [1.02, 0.95, 0.9],
    root: 0.7,
    tip: 0.95,
    sway: 0.05,
    phase: r() * 6,
  });
  const cy = y + h * 0.66;
  const rx = h * 0.4;
  const ry = h * 0.3;
  for (const [k, side] of [
    [0.4, -1],
    [0.5, 1],
    [0.6, -1],
  ] as const)
    card(b, s, 'branch', x + side * h * 0.07, y + h * k, z - 1, h * 0.14, {
      ang: side * (0.5 + r() * 0.4),
      flip: side < 0,
      rgb: [0.95, 0.9, 0.85],
      sway: 0.1,
    });
  const n = full ? COUNT.clumpsPerCrown.full : COUNT.clumpsPerCrown.low;
  const clumps: { dx: number; dy: number; d: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + r() * 0.5;
    const d = Math.sqrt((i + 0.5) / n);
    clumps.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.85, d });
  }
  clumps.sort((p, q) => p.d - q.d);
  clumps.forEach((c, i) => {
    // The rim is ragged: some of the outer clumps are left out, so the sky shows through.
    if (c.d > 0.82 && r() < 0.22) return;
    const size = h * (0.3 - c.d * 0.07) * (0.85 + r() * 0.35);
    const lit = crownLight(c.dx, c.dy);
    const o: CardOpts = {
      rgb: crownTint(lit, (r() - 0.5) * 0.16),
      root: 0.92,
      tip: 1.04,
      sway: WIND.clump * (0.4 + c.d),
      phase: i * 0.7,
      flip: r() > 0.5,
      ang: (r() - 0.5) * 0.7,
    };
    card(
      b,
      s,
      `clump${i % 4}`,
      x + c.dx * rx,
      cy + c.dy * ry - size / 2 - size * 0.0,
      z + (c.d > 0.6 ? 1 : 0),
      size,
      o,
    );
  });
}

/** A ragged hedge: two rows of clumps along `halfLen` either side of `x`, the back row darker. */
export function hedge(
  b: Builder,
  s: Stage,
  x: number,
  z: number,
  halfLen: number,
  h: number,
  r: Dice,
  full: boolean,
): void {
  const n = full ? COUNT.hedgeClumps.full : COUNT.hedgeClumps.low;
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < n / 2; i++) {
      const t = (i + r() * 0.8) / (n / 2);
      const px = x + (t * 2 - 1) * halfLen;
      const size = h * (row ? 0.8 : 1) * (0.8 + r() * 0.5);
      const lit = row ? 0.3 : 0.7 + (r() - 0.5) * 0.5;
      card(
        b,
        s,
        `clump${(i + row) % 4}`,
        px,
        s.floorY + h * 0.05 + r() * h * 0.12 + row * h * 0.12,
        z + (row ? -1 : 1),
        size,
        {
          rgb: crownTint(lit, (r() - 0.5) * 0.14),
          root: 0.78,
          tip: 1.06,
          sway: WIND.clump * 1.4,
          phase: i,
          flip: r() > 0.5,
          ang: (r() - 0.5) * 0.5,
        },
      );
    }
}
