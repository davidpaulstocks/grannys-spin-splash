/**
 * Rounds a coarse shape off (pure, unit-tested): every edge whose two ends lean apart gets a point in its
 * middle, pushed out onto the curve its ends' normals describe, so a six-sided ring shows as a round one.
 * Flat faces stay as they are, and faces that only share a place (a hard corner) are pushed together, so
 * nothing opens. It costs no download, only triangles: for devices that draw sharp.
 */

import { BufferAttribute, BufferGeometry } from 'three';

import { ROUND } from './paint.data';

type V3 = readonly [number, number, number];

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** How far the middle of `a` to `b` stands off the straight line, by the ends' normals (Phong's rule). */
export function bulge(a: V3, b: V3, na: V3, nb: V3): V3 {
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const da = dot(na, [m[0] - a[0], m[1] - a[1], m[2] - a[2]]);
  const db = dot(nb, [m[0] - b[0], m[1] - b[1], m[2] - b[2]]);
  const k = -ROUND.push / 2;
  return [
    k * (da * na[0] + db * nb[0]),
    k * (da * na[1] + db * nb[1]),
    k * (da * na[2] + db * nb[2]),
  ];
}

/** `lists`: triangle lists over the same points (the shape, and the part of it that is inked). They come back split alike, over the one longer set of points put into `g`. */
export function rounder(g: BufferGeometry, lists: readonly ArrayLike<number>[]): number[][] {
  const pos = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  const at = (i: number): V3 => [pos.getX(i), pos.getY(i), pos.getZ(i)];
  const facing = (i: number): V3 => {
    const n: V3 = [nor.getX(i), nor.getY(i), nor.getZ(i)];
    const l = Math.hypot(...n) || 1;
    return [n[0] / l, n[1] / l, n[2] / l];
  };
  // Points in the same place count as one when it comes to where an edge bends.
  const places = new Map<string, number>();
  const place = Array.from({ length: pos.count }, (_, i) => {
    const key = at(i)
      .map((v) => Math.round(v * 5000))
      .join();
    const old = places.get(key) ?? places.size;
    places.set(key, old);
    return old;
  });
  const FAR = pos.count;
  const seam = (a: number, b: number): number => {
    const [p, q] = [place[a] as number, place[b] as number];
    return Math.min(p, q) * FAR + Math.max(p, q);
  };
  const bends = new Map<number, V3>();
  const edges = (list: ArrayLike<number>, each: (a: number, b: number) => void): void => {
    for (let i = 0; i < list.length; i += 3)
      for (let e = 0; e < 3; e++) each(list[i + e] as number, list[i + ((e + 1) % 3)] as number);
  };
  const widest = (a: number, b: number): void => {
    const out = bulge(at(a), at(b), facing(a), facing(b));
    const key = seam(a, b);
    const old = bends.get(key);
    if (Math.hypot(...out) > (old ? Math.hypot(...old) : ROUND.least)) bends.set(key, out);
  };
  lists.forEach((l) => edges(l, widest));

  // Every attribute's middle values; the position gets its push, the normal its length back.
  const mids = new Map<number, number>();
  const pairs: [number, number, V3][] = [];
  const middle = (a: number, b: number): number | null => {
    const push = bends.get(seam(a, b));
    if (!push) return null;
    const key = Math.min(a, b) * FAR + Math.max(a, b);
    const old = mids.get(key);
    if (old !== undefined) return old;
    pairs.push([a, b, push]);
    mids.set(key, FAR + pairs.length - 1);
    return FAR + pairs.length - 1;
  };
  const split = lists.map((list) => {
    const out: number[] = [];
    for (let i = 0; i < list.length; i += 3) {
      const [a, b, c] = [list[i] as number, list[i + 1] as number, list[i + 2] as number];
      const [ab, bc, ca] = [middle(a, b), middle(b, c), middle(c, a)];
      // Round the triangle's outline, middles included, then fan it from a middle so no sliver runs corner to corner.
      if (ab !== null && bc !== null && ca !== null)
        out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      else {
        const rim = [a, ab, b, bc, c, ca].filter((v): v is number => v !== null);
        const first = Math.max(
          0,
          rim.findIndex((v) => v >= FAR),
        );
        for (let k = 1; k < rim.length - 1; k++)
          out.push(
            rim[first] as number,
            rim[(first + k) % rim.length] as number,
            rim[(first + k + 1) % rim.length] as number,
          );
      }
    }
    return out;
  });
  for (const [name, attribute] of Object.entries(g.attributes)) {
    const n = attribute.itemSize;
    const all = new Float32Array((FAR + pairs.length) * n);
    for (let i = 0; i < FAR; i++)
      for (let c = 0; c < n; c++) all[i * n + c] = attribute.getComponent(i, c);
    pairs.forEach(([a, b, push], k) => {
      const to = (FAR + k) * n;
      for (let c = 0; c < n; c++)
        all[to + c] = ((all[a * n + c] as number) + (all[b * n + c] as number)) / 2;
      if (name === 'position') push.forEach((v, c) => ((all[to + c] as number) += v));
      if (name !== 'normal') return;
      const l = Math.hypot(...all.subarray(to, to + 3)) || 1;
      for (let c = 0; c < 3; c++) (all[to + c] as number) /= l;
    });
    g.setAttribute(name, new BufferAttribute(all, n));
  }
  return split;
}

const listOf = (g: BufferGeometry): ArrayLike<number> =>
  g.index?.array ?? Array.from({ length: g.getAttribute('position').count }, (_, i) => i);

export interface Rounded {
  readonly geometry: BufferGeometry;
  readonly ink: BufferGeometry;
}
const done = new WeakMap<BufferGeometry, Rounded>();

/** `geometry` rounded off, with its inked part (which must share its points); worked out once a shape, the originals untouched. */
export function rounded(geometry: BufferGeometry, ink: BufferGeometry = geometry): Rounded {
  const old = done.get(geometry);
  if (old) return old;
  const all = new BufferGeometry();
  for (const [name, a] of Object.entries(geometry.attributes)) all.setAttribute(name, a);
  const [body = [], line = []] = rounder(all, [listOf(geometry), listOf(ink)]);
  all.setIndex(body);
  const part = new BufferGeometry();
  for (const [name, a] of Object.entries(all.attributes)) part.setAttribute(name, a);
  part.setIndex(line);
  const out = { geometry: all, ink: ink === geometry ? all : part };
  done.set(geometry, out);
  return out;
}
