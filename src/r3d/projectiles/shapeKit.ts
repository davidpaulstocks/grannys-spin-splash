/**
 * Small closed shapes put together into one vertex-coloured geometry. Every shape shares its vertices
 * all the way round, so its normals are smooth and the swollen outline never splits. Nose toward +y,
 * radius 1. `aTint` is 1 where a caller's tint colours the shape and 0 on its trims.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';

type V3 = readonly [number, number, number];
type Paint = number | ((row: number, turn: number) => number);

export class ShapeKit {
  private readonly _at: number[] = [];
  private readonly _colour: number[] = [];
  private readonly _tint: number[] = [];
  private readonly _index: number[] = [];
  private readonly _c = new Color();

  private _vertex(p: V3, colour: number, tint: number): number {
    this._at.push(...p);
    this._c.set(colour);
    this._colour.push(this._c.r, this._c.g, this._c.b);
    this._tint.push(tint);
    return this._tint.length - 1;
  }

  /** Rings of points from the nose down, closed at both ends; `rows` are (centre, radius) and `place` turns a ring's angle into a point. */
  private _skin(
    rows: number,
    segs: number,
    place: (row: number, a: number) => V3,
    end: (row: number) => V3,
    paint: Paint,
    tint: number,
  ): void {
    const hue = (i: number, j: number): number =>
      typeof paint === 'number' ? paint : paint(i, j / segs);
    const top = this._vertex(end(0), hue(0, 0), tint);
    const rings = Array.from({ length: rows }, (_, i) =>
      Array.from({ length: segs }, (_unused, j) =>
        this._vertex(place(i, (j / segs) * Math.PI * 2), hue(i + 1, j), tint),
      ),
    );
    const bottom = this._vertex(end(1), hue(rows + 1, 0), tint);
    const at = (i: number, j: number): number => rings[i]?.[j % segs] as number;
    for (let j = 0; j < segs; j++) {
      this._index.push(top, at(0, j), at(0, j + 1), bottom, at(rows - 1, j + 1), at(rows - 1, j));
      for (let i = 0; i < rows - 1; i++)
        this._index.push(
          at(i, j),
          at(i + 1, j),
          at(i + 1, j + 1),
          at(i, j),
          at(i + 1, j + 1),
          at(i, j + 1),
        );
    }
  }

  /** A turned shape about the flight line: `nose` and `tail` on the axis, (y, r) rings between. */
  turned(
    nose: number,
    rings: readonly (readonly [number, number])[],
    tail: number,
    paint: Paint,
    tint = 1,
    segs = 18,
  ): this {
    this._skin(
      rings.length,
      segs,
      (i, a) => {
        const [y, r] = rings[i] as readonly [number, number];
        return [Math.sin(a) * r, y, Math.cos(a) * r];
      },
      (i) => [0, i === 0 ? nose : tail, 0],
      paint,
      tint,
    );
    return this;
  }

  /** A soft tail from one point to another, thinning, with a drop at its end. */
  tail(from: V3, to: V3, r0: number, r1: number, paint: Paint, tint = 1): this {
    const mix = (t: number): V3 =>
      [0, 1, 2].map(
        (c) => (from[c] as number) + ((to[c] as number) - (from[c] as number)) * t,
      ) as unknown as V3;
    const rows = [
      [0.1, r0],
      [0.45, r0 * 0.62],
      [0.72, r1 * 0.75],
      [0.9, r1],
      [0.98, r1 * 0.6],
    ] as const;
    this._skin(
      rows.length,
      7,
      (i, a) => {
        const [t, r] = rows[i] as readonly [number, number];
        const [x, y, z] = mix(t);
        return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
      },
      (i) => mix(i === 0 ? 0 : 1.03),
      paint,
      tint,
    );
    return this;
  }

  /** A thin fin or fold: an outline of (out, y) points in the plane that stands at `angle` round the flight line, thickest in the middle. */
  blade(
    outline: readonly (readonly [number, number])[],
    angle: number,
    thick: number,
    paint: number,
    lift = 0,
  ): this {
    const s = Math.sin(angle);
    const c = Math.cos(angle);
    const put = (out: number, y: number, side: number): V3 => [
      s * out + c * side,
      y,
      c * out - s * side + lift,
    ];
    const n = outline.length;
    const mid = outline.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n] as const, [
      0, 0,
    ] as const);
    const rim = outline.map(([o, y]) => this._vertex(put(o, y, 0), paint, 0));
    const a = this._vertex(put(mid[0], mid[1], thick), paint, 0);
    const b = this._vertex(put(mid[0], mid[1], -thick), paint, 0);
    // Which way round the outline runs decides which side each half faces.
    const area = outline.reduce((sum, p, i) => {
      const q = outline[(i + 1) % n] as readonly [number, number];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0);
    for (let i = 0; i < n; i++) {
      const p = rim[i] as number;
      const q = rim[(i + 1) % n] as number;
      if (area < 0) this._index.push(a, p, q, b, q, p);
      else this._index.push(a, q, p, b, p, q);
    }
    return this;
  }

  /** A wavy ring round the shot, tipped by `tilt`. */
  hoop(radius: number, tube: number, tilt: number, paint: Paint, wave = 0): this {
    const segs = 22;
    const sides = 5;
    const first = this._tint.length;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r = tube * (1 + wave * Math.sin(a * 5));
      for (let j = 0; j < sides; j++) {
        const b = (j / sides) * Math.PI * 2;
        const out = radius + Math.cos(b) * r * 1.7;
        const y = Math.sin(b) * r * 0.7 + Math.sin(a * 3) * wave * 0.12;
        const x = Math.sin(a) * out;
        const z = Math.cos(a) * out;
        const hue = typeof paint === 'number' ? paint : paint(j, i / segs);
        this._vertex(
          [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), z],
          hue,
          0,
        );
      }
    }
    const at = (i: number, j: number): number => first + (i % segs) * sides + (j % sides);
    for (let i = 0; i < segs; i++)
      for (let j = 0; j < sides; j++)
        this._index.push(
          at(i, j),
          at(i + 1, j),
          at(i + 1, j + 1),
          at(i, j),
          at(i + 1, j + 1),
          at(i, j + 1),
        );
    return this;
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this._at), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(this._colour), 3));
    g.setAttribute('aTint', new BufferAttribute(new Float32Array(this._tint), 1));
    g.setIndex(this._index);
    g.computeVertexNormals();
    return g;
  }
}
