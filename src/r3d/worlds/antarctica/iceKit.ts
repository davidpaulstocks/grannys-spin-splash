/** Small sums the ice's set and its moving things share, and the floor that gives back what stands on it. */

import { pastView, seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';
import { MIRROR, type IceProp } from './antarctica.data';
import { shapeOf, type CardLook, type Cards, type Four, type P3 } from './Cards';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B =>
  s.tall ? v.tall : v.wide;

/** How far across the floor runs at depth `z`, so that no end of it shows as the eye slides. */
export const reach = (s: Stage, z: number): number =>
  s.width / 2 / seenAt(z) + s.d * pastView(z, Math.max(0.16, slideReach() * 1.25, -z * 0.14));

/** A point that shows at `nx` half-widths across, at depth `z`: its real x. */
export const xAt = (s: Stage, nx: number, z: number): number => (nx * s.width) / 2 / seenAt(z);

/** A seen height (a share of the view's) at depth `z` as a real one. */
export const tallAt = (s: Stage, h: number, z: number): number => (h * s.height) / seenAt(z);

type Rgb = readonly [number, number, number];
/** What the cold air does to a colour at depth `z`: it goes blue and pale lilac. */
export function far(z: number, lit = 1): Rgb {
  const k = Math.max(0, Math.min(1, -z / 3)) * 0.26;
  return [(1 - 0.5 * k) * lit, (1 - 0.24 * k) * lit, (1 + 0.1 * k) * lit];
}

/** What takes cards: the stage itself, or its reflection. */
export interface Sink {
  put(id: IceProp, q: Four, look?: CardLook): void;
}

/** The same cards upside down in the ice, fainter with height: laid before what stands. */
export class Mirror implements Sink {
  private _y = 0;
  private _gone = 1;
  constructor(private readonly _to: Cards) {}

  begin(s: Stage): this {
    this._y = s.floorY;
    this._gone = s.height * MIRROR.gone;
    return this;
  }

  put(id: IceProp, q: Four, look: CardLook = {}): void {
    const y = this._y;
    // A thing behind the play plane is seen smaller, so its picture in the ice goes with its real height, by depth.
    const share = (a: P3, b: P3): number =>
      MIRROR.a * Math.max(0, 1 - Math.max(0, (a[1] + b[1]) / 2 - y) / (this._gone * 2.2));
    const f = (p: P3): P3 => [p[0], 2 * y - p[1], p[2]];
    const a = look.a ?? 1;
    const top = share(q[0], q[1]) * a;
    const foot = share(q[2], q[3]) * (look.foot ?? a);
    if (top + foot < 0.02) return;
    this._to.put(id, [f(q[0]), f(q[1]), f(q[2]), f(q[3])], { ...look, a: top, foot });
  }
}

/** A card standing at (`x`, `y`), its foot's middle, turned `turn` about it. */
export function stand(
  c: Sink,
  id: IceProp,
  x: number,
  y: number,
  z: number,
  h: number,
  look: CardLook = {},
  turn = 0,
): void {
  const w = (h * shapeOf(id)) / 2;
  const [k, n] = [Math.cos(turn), Math.sin(turn)];
  const p = (i: number, j: number): P3 => [x + i * k - j * n, y + i * n + j * k, z];
  c.put(id, [p(-w, h), p(w, h), p(w, 0), p(-w, 0)], look);
}

/** One picture lying flat on the ice round (`x`, `z` in px), `w` half its width, `deep` half its depth. */
export function lying(
  c: Sink,
  s: Stage,
  id: IceProp,
  x: number,
  z: number,
  w: number,
  deep: number,
  look: CardLook = {},
  up = 1.5,
): void {
  const p = (i: number, j: number): P3 => [x + i * w, s.floorY + up, z + j * deep];
  c.put(id, [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], look);
}

/** Where the light comes from: the last of the sun, up on the left, a little toward the eye. */
const LIGHT = [-0.5, 0.62, 0.6] as const;
/** The light on a face whose corners are `a`, `b`, `d` (going round), and whether it is turned to the `eye`. */
export function lightOn(
  a: P3,
  b: P3,
  d: P3,
  eye: P3,
): { readonly lit: number; readonly up: number; readonly seen: boolean } {
  const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const [vx, vy, vz] = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  const m = [uz * vy - uy * vz, ux * vz - uz * vx, uy * vx - ux * vy];
  const l = Math.hypot(m[0] ?? 0, m[1] ?? 0, m[2] ?? 0) || 1;
  const [nx, ny, nz] = m.map((v) => v / l) as [number, number, number];
  return {
    lit: Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]),
    up: ny,
    seen: nx * (eye[0] - a[0]) + ny * (eye[1] - a[1]) + nz * (eye[2] - a[2]) > 0,
  };
}
