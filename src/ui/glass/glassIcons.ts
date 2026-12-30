/** Thin line icons for the glass (no fills, one stroke weight, round ends): drawn about (0, 0) in a `size` box. */

import type { IconDrawer } from '../IconButton';

const WEIGHT = 0.11;

type G = Parameters<IconDrawer>[0];

/** A line through `pts` with round ends and corners. */
function line(
  g: G,
  size: number,
  colour: number,
  pts: readonly (readonly [number, number])[],
): void {
  const w = size * WEIGHT;
  g.lineStyle(w, colour, 1);
  g.fillStyle(colour, 1);
  pts.forEach(([x, y], i) => {
    const next = pts[i + 1];
    if (next) g.lineBetween(x * size, y * size, next[0] * size, next[1] * size);
    g.fillCircle(x * size, y * size, w / 2);
  });
}

/** Part of a circle, `a` to `b` radians, as a line. */
function arc(
  g: G,
  size: number,
  colour: number,
  x: number,
  y: number,
  r: number,
  a: number,
  b: number,
): void {
  const n = 14;
  line(
    g,
    size,
    colour,
    Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n;
      return [x + Math.cos(t) * r, y + Math.sin(t) * r] as const;
    }),
  );
}

/** The loudspeaker's box and cone. */
function speaker(g: G, size: number, colour: number): void {
  line(g, size, colour, [
    [-0.56, -0.16],
    [-0.34, -0.16],
    [-0.04, -0.42],
    [-0.04, 0.42],
    [-0.34, 0.16],
    [-0.56, 0.16],
    [-0.56, -0.16],
  ]);
}

export const soundIcon: IconDrawer = (g, size, colour) => {
  speaker(g, size, colour);
  arc(g, size, colour, 0.02, 0, 0.24, -0.9, 0.9);
  arc(g, size, colour, 0.02, 0, 0.48, -0.9, 0.9);
};

export const mutedIcon: IconDrawer = (g, size, colour) => {
  speaker(g, size, colour);
  line(g, size, colour, [
    [0.2, -0.17],
    [0.54, 0.17],
  ]);
  line(g, size, colour, [
    [0.54, -0.17],
    [0.2, 0.17],
  ]);
};

/** Two friends: heads and shoulders. */
export const friendsIcon: IconDrawer = (g, size, colour) => {
  arc(g, size, colour, -0.16, -0.24, 0.2, 0, Math.PI * 2);
  arc(g, size, colour, -0.16, 0.46, 0.38, Math.PI, Math.PI * 2);
  arc(g, size, colour, 0.28, -0.2, 0.17, -Math.PI * 0.75, Math.PI * 0.62);
  arc(g, size, colour, 0.22, 0.46, 0.34, -Math.PI * 0.32, 0);
};
