/** One round shape swept along a bent line, its thickness changing on the way and both ends rounded off. Its rings share their points, so its light and its outline run smooth all over. */

import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three';

import { LOOKS, type Look } from '../paint/paint.data';

export const v = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z);

/** A place on the line and how thick the shape is there. */
export type Knot = readonly [x: number, y: number, z: number, r: number];

export interface SweepLook {
  readonly colour: number;
  /** What it is made of, for the paint. */
  readonly look?: Look;
  /** Points round, and rings along. */
  readonly sides?: number;
  readonly rings?: number;
  /** Rings that round off each end: 2 where an end shows large. */
  readonly round?: 1 | 2;
  /** Thickness across `flatAlong`, as a share of the whole (1 is round). */
  readonly flat?: number;
  readonly flatAlong?: Vector3;
}

/** The extra rings that round an end off (one or two of them): how thick, and how far out, as shares of the end's thickness. */
const CAPS = {
  1: [[0.74, 0.62]],
  2: [
    [0.88, 0.45],
    [0.52, 0.84],
  ],
} as const;

/** `g` all in one colour and one look, with only what a merged shape needs. `round` is each point's way round (cosine, sine) and place along (0 to 1). */
export function painted(
  g: BufferGeometry,
  colour: number,
  o: { look?: Look | undefined; m?: Matrix4; round?: readonly number[] } = {},
): BufferGeometry {
  const { m, round } = o;
  if (m) g.applyMatrix4(m);
  g.deleteAttribute('uv');
  const c = new Color(colour);
  const n = g.getAttribute('position').count;
  const px = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) px.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new Float32BufferAttribute(px, 3));
  const look = LOOKS[o.look ?? 'plain'];
  const stroke = new Float32Array(n * 4);
  for (let i = 0; i < n; i++)
    stroke.set(
      [round?.[i * 3] ?? 1, round?.[i * 3 + 1] ?? 0, round?.[i * 3 + 2] ?? 0, look],
      i * 4,
    );
  g.setAttribute('aStroke', new Float32BufferAttribute(stroke, 4));
  return g;
}

export function sweep(knots: readonly Knot[], o: SweepLook): BufferGeometry {
  const sides = o.sides ?? 8;
  const rings = o.rings ?? 5;
  const line = new CatmullRomCurve3(knots.map(([x, y, z]) => v(x, y, z)));
  const thick = new CatmullRomCurve3(knots.map(([, , , r]) => v(r, 0, 0)));
  const pos: number[] = [];
  const round: number[] = [];
  const side = o.flatAlong?.clone() ?? v(0.3, 0.2, 1);
  const across = v(0, 0, 0);
  const lay = (at: Vector3, dir: Vector3, r: number, t: number): void => {
    // The ring's own axes, carried along so the shape never twists.
    side.addScaledVector(dir, -side.dot(dir)).normalize();
    across.crossVectors(dir, side);
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const p = at.clone().addScaledVector(side, Math.cos(a) * r * (o.flat ?? 1));
      p.addScaledVector(across, Math.sin(a) * r);
      pos.push(p.x, p.y, p.z);
      round.push(Math.cos(a), Math.sin(a), t);
    }
  };
  const end = (t: number): { at: Vector3; dir: Vector3; r: number } => ({
    at: line.getPoint(t),
    dir: line.getTangent(t),
    r: thick.getPoint(t).x,
  });
  const a = end(0);
  const b = end(1);
  const caps = CAPS[o.round ?? 1];
  for (const [r, out] of [...caps].reverse())
    lay(a.at.clone().addScaledVector(a.dir, -out * a.r), a.dir, a.r * r, 0);
  for (let i = 0; i <= rings; i++) {
    const { at, dir, r } = end(i / rings);
    lay(at, dir, r, i / rings);
  }
  for (const [r, out] of caps)
    lay(b.at.clone().addScaledVector(b.dir, out * b.r), b.dir, b.r * r, 1);
  const loops = rings + 1 + caps.length * 2;
  const first = pos.length / 3;
  const tail = a.at.addScaledVector(a.dir, -a.r);
  const nose = b.at.addScaledVector(b.dir, b.r);
  pos.push(tail.x, tail.y, tail.z, nose.x, nose.y, nose.z);
  round.push(1, 0, 0, 1, 0, 1);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(tubeIndex(sides, loops, first));
  g.computeVertexNormals();
  return painted(g, o.colour, { look: o.look, round });
}

/** The faces of `loops` rings of `sides` points; with `poles`, that point and the next close the two ends. */
export function tubeIndex(sides: number, loops: number, poles?: number, from = 0): number[] {
  const out: number[] = [];
  for (let k = 0; k < loops - 1; k++)
    for (let i = 0; i < sides; i++) {
      const p = from + k * sides + i;
      const q = from + k * sides + ((i + 1) % sides);
      out.push(p, q, p + sides, q, q + sides, p + sides);
    }
  if (poles === undefined) return out;
  const last = from + (loops - 1) * sides;
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    out.push(poles, from + j, from + i, poles + 1, last + i, last + j);
  }
  return out;
}

/** A squashed ball at `at`, `r` across each way, turned about z by `rz`. */
export function ball(at: Vector3, r: Vector3, colour: number, rz = 0): BufferGeometry {
  const m = new Matrix4().compose(at, new Quaternion().setFromAxisAngle(v(0, 0, 1), rz), r);
  return painted(new SphereGeometry(1, 8, 4), colour, { m });
}

/** A ring round `at` whose hole looks along `dir`; `tufts` lumps make it fur. */
export function ring(
  at: Vector3,
  dir: Vector3,
  o: {
    r: number;
    thick: number;
    colour: number;
    look?: Look;
    tufts?: number;
    around?: number;
    sides?: number;
  },
): BufferGeometry {
  const around = o.around ?? 12;
  const sides = o.sides ?? 4;
  const q = new Quaternion().setFromUnitVectors(v(0, 1, 0), dir.clone().normalize());
  const pos: number[] = [];
  const round: number[] = [];
  for (let k = 0; k < around; k++) {
    const a = (k / around) * Math.PI * 2;
    const lump = o.tufts ? 0.62 + 0.62 * Math.abs(Math.cos((a * o.tufts) / 2)) : 1;
    for (let i = 0; i < sides; i++) {
      const b = (i / sides) * Math.PI * 2;
      const out = o.r + Math.cos(b) * o.thick * lump;
      const p = v(Math.cos(a) * out, Math.sin(b) * o.thick * (0.6 + 0.4 * lump), Math.sin(a) * out);
      p.applyQuaternion(q).add(at);
      pos.push(p.x, p.y, p.z);
      round.push(Math.cos(a), Math.sin(a), i / sides);
    }
  }
  const index: number[] = [];
  for (let k = 0; k < around; k++)
    for (let i = 0; i < sides; i++) {
      const k2 = ((k + 1) % around) * sides;
      const j = (i + 1) % sides;
      const p = k * sides;
      index.push(p + i, p + j, k2 + i, p + j, k2 + j, k2 + i);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return painted(g, o.colour, { look: o.look, round });
}
