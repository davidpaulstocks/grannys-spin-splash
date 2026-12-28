/** Splits the packed model into its named flats: a point's colour holds its atlas place (red, green) and which flat and side it is (blue; see tools/r3d/models/garden_stage.py). */

import type { BufferGeometry } from 'three';

import { PARTS, type PartName } from './diorama.data';

export interface Flat {
  /** x, y, z a point: its foot's middle at the origin, one unit high. */
  readonly at: readonly number[];
  readonly uv: readonly number[];
  readonly edge: readonly boolean[];
  readonly index: readonly number[];
}

const CODES = 255;

export function flatsOf(g: BufferGeometry): Map<PartName, Flat> {
  const pos = g.getAttribute('position');
  const col = g.getAttribute('color');
  const index = g.getIndex();
  if (!index) throw new Error('the stage has no faces');
  const code = (i: number): number => Math.round(col.getZ(i) * CODES);
  const faces = new Map<number, { front: number[]; side: number[] }>();
  for (let i = 0; i < index.count; i += 3) {
    const c = code(index.getX(i));
    let f = faces.get(c >> 1);
    if (!f) faces.set(c >> 1, (f = { front: [], side: [] }));
    (c & 1 ? f.side : f.front).push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  }
  const out = new Map<PartName, Flat>();
  for (const [n, { front, side }] of faces) {
    const name = PARTS[n];
    if (!name) throw new Error(`no flat ${n}`);
    const seen = new Map<number, number>();
    const at: number[] = [];
    const uv: number[] = [];
    const edge: boolean[] = [];
    // The edge first: the front is painted over it.
    const list = [...side, ...front].map((i) => {
      const had = seen.get(i);
      if (had !== undefined) return had;
      seen.set(i, seen.size);
      at.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      uv.push(col.getX(i), col.getY(i));
      edge.push((code(i) & 1) === 1);
      return seen.size - 1;
    });
    const top = at.reduce((m, v, i) => (i % 3 === 1 ? Math.max(m, v) : m), 0) || 1;
    out.set(name, { at: at.map((v) => v / top), uv, edge, index: list });
  }
  return out;
}
