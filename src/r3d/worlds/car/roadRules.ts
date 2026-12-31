/** Where the road in the windscreen lies (pure, unit-tested). The picture is a flat pane: `p` is how near a thing is, 0 at the skyline and 1 at the glass's foot (the reciprocal of its distance along the road). */

import { PASSING, ROAD } from './car.data';

const TAU = Math.PI * 2;

/** How hard the road bends now, -1 to 1: two slow waves. */
export function bendAt(t: number): number {
  const [a, b] = ROAD.waveS;
  return 0.68 * Math.sin((t * TAU) / a) + 0.32 * Math.sin((t * TAU) / b + 1.3);
}

/** The road's middle at nearness `p`, a share of the glass's half width. */
export const middleAt = (p: number, bend: number): number => bend * ROAD.bend * (1 - p) * (1 - p);

/** The nearness of ground row `i`: rows crowd toward the skyline, where a strip of glass covers more road. */
export const rowAt = (i: number): number => 0.012 + 0.988 * (i / ROAD.rows) ** 1.7;

/** Which part of the ground's picture shows at `x` (a share of the half width): 0.5 is the white line. */
export const acrossAt = (x: number, p: number, bend: number): number =>
  0.5 + ((x - middleAt(p, bend)) / (2 * ROAD.half * p)) * ROAD.share;

/** How far along the road is what shows at nearness `p`, once `gone` has been driven, in tiles of the picture. */
export const alongAt = (p: number, gone: number): number => (1 / p + gone) * ROAD.tile;

export interface Passing {
  readonly i: number;
  readonly p: number;
}

/** The things by the road once `gone` has been driven, the farthest first. */
export function passing(gone: number): Passing[] {
  const n = PASSING.length;
  const gap = ROAD.far / n;
  return PASSING.map((_, i) => {
    const d = ROAD.far - ((gone + i * gap) % ROAD.far) + 0.42;
    return { i, p: 1 / d };
  }).sort((a, b) => a.p - b.p);
}

/** A pendulum's next step: its angle and its speed. */
export function swing(angle: number, speed: number, pull: number, dt: number, spring: number, drag: number): readonly [number, number] {
  const h = Math.min(dt, 0.05);
  const v = speed + (-spring * angle - drag * speed + pull) * h;
  return [angle + v * h, v];
}
