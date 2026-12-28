/** What a part's separate shells tell the packer. */

/** A shell whose middle measure is under this (own units) is a painted detail: no Ink line round it. */
const INK_FROM = 0.05;

/**
 * Sorts a part's faces by shell: which are big enough to be outlined, and how many closed shells look
 * inwards (a flipped shell shows as a hole in the game).
 */
export function readShells(pos, tris) {
  const ids = new Map();
  const weld = pos.map((p) => {
    const key = p.map((v) => Math.round(v * 1e5)).join();
    if (!ids.has(key)) ids.set(key, ids.size);
    return ids.get(key);
  });
  const parent = [...ids.values()];
  const root = (i) => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const edges = new Map();
  for (const t of tris) {
    const [a, b, c] = t.map((i) => weld[i]);
    parent[root(a)] = root(b);
    parent[root(b)] = root(c);
    for (const [u, v] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const key = u < v ? `${u},${v}` : `${v},${u}`;
      const e = edges.get(key) ?? { at: a, sum: 0, n: 0 };
      e.sum += u < v ? 1 : -1;
      e.n += 1;
      edges.set(key, e);
    }
  }
  const open = new Set();
  for (const e of edges.values()) if (e.sum !== 0) open.add(root(e.at));
  const volume = new Map();
  for (const t of tris) {
    const [a, b, c] = t.map((i) => pos[i]);
    const v =
      (a[0] * (b[1] * c[2] - b[2] * c[1]) +
        a[1] * (b[2] * c[0] - b[0] * c[2]) +
        a[2] * (b[0] * c[1] - b[1] * c[0])) /
      6;
    const r = root(weld[t[0]]);
    volume.set(r, (volume.get(r) ?? 0) + v);
  }
  const box = new Map();
  pos.forEach((p, i) => {
    const r = root(weld[i]);
    const b = box.get(r) ?? [[...p], [...p]];
    p.forEach((v, c) => {
      b[0][c] = Math.min(b[0][c], v);
      b[1][c] = Math.max(b[1][c], v);
    });
    box.set(r, b);
  });
  const inked = new Set();
  for (const [r, [lo, hi]] of box)
    if (hi.map((v, c) => v - lo[c]).sort((a, b) => a - b)[1] >= INK_FROM) inked.add(r);
  let bad = 0;
  for (const [r, v] of volume) if (!open.has(r) && v < 0) bad += 1;
  const isInked = (t) => inked.has(root(weld[t[0]]));
  return {
    bad,
    open: open.size,
    shells: volume.size,
    ink: tris.filter(isInked),
    plain: tris.filter((t) => !isInked(t)),
  };
}
