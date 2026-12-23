/**
 * The eight silhouettes, drawn nose toward +x in body radii (1 is the body's radius). Each is a start
 * point and a run of cubic curves; most are the top half only, mirrored for the bottom. `shapePoints`
 * samples an outline so the tests can check it stays inside its picture.
 */

import type { ShapeId } from './look.types';

/** A cubic curve: two control points and where it ends. */
export type Curve = readonly [number, number, number, number, number, number];

export interface ShapeDef {
  readonly start: readonly [number, number];
  /** The whole outline, closed back to `start`. */
  readonly curves: readonly Curve[];
  /** The main bulb the gloss is laid on: its centre and radii. */
  readonly bulb: {
    readonly cx: number;
    readonly cy: number;
    readonly rx: number;
    readonly ry: number;
  };
  /** Where the knot is tied on the body's back and how big it is; null for a shape with none. */
  readonly knot: { readonly x: number; readonly size: number } | null;
  /** How far the picture reaches from the centre each way, in radii (knot, ring, drips and outline included). */
  readonly reach: number;
}

/** A closed outline from its top half (nose to tail, both on the axis): the bottom is the mirror, run backward. */
function mirrored(start: readonly [number, number], top: readonly Curve[]): Curve[] {
  const ends: (readonly [number, number])[] = [start, ...top.map((c) => [c[4], c[5]] as const)];
  const bottom: Curve[] = [];
  for (let i = top.length - 1; i >= 0; i--) {
    const c = top[i] as Curve;
    const to = ends[i] as readonly [number, number];
    bottom.push([c[2], -c[3], c[0], -c[1], to[0], -to[1]]);
  }
  return [...top, ...bottom];
}

/** The quarter-circle's control distance. */
const K = 0.5523;

export const SHAPES: Readonly<Record<ShapeId, ShapeDef>> = {
  // The classic water balloon: round at the nose, drawn in to a knot.
  balloon: {
    start: [1.06, 0],
    curves: mirrored(
      [1.06, 0],
      [
        [1.06, -0.6, 0.62, -1, 0.1, -1],
        [-0.42, -1, -0.78, -0.6, -0.97, -0.17],
        [-1, -0.1, -1.01, -0.05, -1.01, 0],
      ],
    ),
    bulb: { cx: 0.08, cy: 0, rx: 1, ry: 0.98 },
    knot: { x: -1, size: 0.36 },
    reach: 1.62,
  },
  // Fat and blunt: wider than it is long, with a big knot.
  heavy: {
    start: [0.98, 0],
    curves: mirrored(
      [0.98, 0],
      [
        [0.98, -0.72, 0.58, -1.14, -0.04, -1.14],
        [-0.52, -1.14, -0.78, -0.7, -0.88, -0.2],
        [-0.91, -0.1, -0.92, -0.05, -0.92, 0],
      ],
    ),
    bulb: { cx: 0, cy: 0, rx: 0.95, ry: 1.12 },
    knot: { x: -0.91, size: 0.46 },
    reach: 1.62,
  },
  // A slim teardrop.
  slim: {
    start: [1.22, 0],
    curves: mirrored(
      [1.22, 0],
      [
        [1.22, -0.44, 0.8, -0.74, 0.28, -0.74],
        [-0.3, -0.74, -0.86, -0.42, -1.14, -0.13],
        [-1.18, -0.08, -1.19, -0.04, -1.19, 0],
      ],
    ),
    bulb: { cx: 0.25, cy: 0, rx: 0.95, ry: 0.72 },
    knot: { x: -1.18, size: 0.3 },
    reach: 1.7,
  },
  // A round ball with a small valve.
  ball: {
    start: [1, 0],
    curves: mirrored(
      [1, 0],
      [
        [1, -K, K, -1, 0, -1],
        [-K, -1, -1, -K, -1, 0],
      ],
    ),
    bulb: { cx: 0, cy: 0, rx: 1, ry: 1 },
    knot: { x: -0.99, size: 0.22 },
    reach: 1.4,
  },
  // A slim spear of water: a point, a shoulder, a waist and two swept fins.
  dart: {
    start: [2.1, 0],
    curves: mirrored(
      [2.1, 0],
      [
        [1.5, -0.1, 1.1, -0.46, 0.5, -0.46],
        [-0.1, -0.46, -0.6, -0.3, -1, -0.22],
        [-1.3, -0.2, -1.6, -0.36, -1.92, -0.66],
        [-1.74, -0.36, -1.6, -0.14, -1.5, 0],
      ],
    ),
    bulb: { cx: 0.5, cy: 0, rx: 1.3, ry: 0.44 },
    knot: null,
    reach: 2.3,
  },
  // A gloopy glob: a round front and one thick tail curling off to the side, like poured syrup.
  sack: {
    start: [1.0, 0],
    curves: [
      [1.0, -0.6, 0.55, -1.0, 0, -0.98],
      [-0.5, -0.96, -0.95, -0.66, -1.2, -0.2],
      [-1.36, 0.1, -1.52, 0.5, -1.38, 0.88],
      [-1.26, 0.62, -1.02, 0.54, -0.74, 0.68],
      [-0.42, 0.84, 0, 1.0, 0.36, 0.9],
      [0.76, 0.8, 1.0, 0.44, 1.0, 0],
    ],
    bulb: { cx: 0.02, cy: 0, rx: 0.94, ry: 0.94 },
    knot: null,
    reach: 2.0,
  },
  // A bead with a pointed tail: the plainest drop of water.
  pearl: {
    start: [1.05, 0],
    curves: mirrored(
      [1.05, 0],
      [
        [1.05, -0.5, 0.65, -0.9, 0.15, -0.9],
        [-0.36, -0.9, -0.66, -0.6, -0.9, -0.32],
        [-1.06, -0.14, -1.24, -0.05, -1.5, 0],
      ],
    ),
    bulb: { cx: 0.15, cy: 0, rx: 0.9, ry: 0.9 },
    knot: null,
    reach: 1.75,
  },
  // A rounder balloon, a little smaller, to leave room for the ring it wears.
  ringed: {
    start: [0.94, 0],
    curves: mirrored(
      [0.94, 0],
      [
        [0.94, -0.54, 0.54, -0.9, 0.06, -0.9],
        [-0.42, -0.9, -0.72, -0.54, -0.88, -0.16],
        [-0.91, -0.09, -0.92, -0.04, -0.92, 0],
      ],
    ),
    bulb: { cx: 0.05, cy: 0, rx: 0.9, ry: 0.88 },
    knot: { x: -0.91, size: 0.34 },
    reach: 1.8,
  },
};

/** The ring the wide bomb wears: an ellipse about the body, tilted, as wide as its band. */
export const RING = { cx: 0.02, along: 0.4, across: 1.46, tilt: -0.3, band: 0.15 } as const;

/** Points along a shape's outline, `steps` to a curve, in body radii. */
export function shapePoints(def: ShapeDef, steps = 12): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  let [x0, y0] = def.start;
  for (const [ax, ay, bx, by, x1, y1] of def.curves) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      out.push({
        x: u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x1,
        y: u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y1,
      });
    }
    x0 = x1;
    y0 = y1;
  }
  return out;
}
