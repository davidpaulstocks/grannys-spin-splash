// Outline + distance map -> puffed relief: front (rounded bevel), flat Ink back, rim. Coordinates: picture width = 1, y up.
import { delaunay } from './delaunay.mjs';

export const SHAPE = { puff: 0.08, bevel: 0.12, thick: 0.025 }; // fractions of the picture's width

/** @param loops simplified loops (px)  @param spacing interior grid step (px) */
export function buildMesh({ w, h, mask, dist, loops, spacing, anchor }) {
  const at = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); return ix >= 0 && iy >= 0 && ix < w && iy < h && mask[iy * w + ix] === 1; };
  const bpts = loops.flat(), nb = bpts.length;
  const jit = (i) => { const t = Math.sin(i * 12.9898) * 43758.5453; return (t - Math.floor(t) - 0.5) * 0.02; };
  const pts = bpts.map((p) => [p[0], p[1]]);
  for (let y = spacing / 2; y < h; y += spacing) for (let x = spacing / 2; x < w; x += spacing) {
    const ix = Math.floor(x), iy = Math.floor(y);
    if (at(x, y) && dist[iy * w + ix] >= spacing * 0.6) pts.push([x + jit(pts.length), y + jit(pts.length + 7)]);
  }
  const inMask = (t, P) => { const cx = (P[t[0]][0] + P[t[1]][0] + P[t[2]][0]) / 3, cy = (P[t[0]][1] + P[t[1]][1] + P[t[2]][1]) / 3; return at(cx, cy); };
  const front = delaunay(pts).filter((t) => inMask(t, pts));
  const back = delaunay(bpts).filter((t) => inMask(t, bpts));
  const Hmax = SHAPE.puff * w, R = SHAPE.bevel * w, T = SHAPE.thick * w;
  const X = (p) => (p[0] - anchor[0]) / w, Y = (p) => -(p[1] - anchor[1]) / w;
  const zOf = (p, i) => {
    if (i < nb) return 0;
    const t = Math.min(dist[Math.min(h - 1, Math.floor(p[1])) * w + Math.min(w - 1, Math.floor(p[0]))] / R, 1);
    return (Hmax * Math.sqrt(1 - (1 - t) ** 2)) / w;
  };
  // front primitive
  const fpos = pts.map((p, i) => [X(p), Y(p), zOf(p, i)]);
  const fidx = [];
  for (const t of front) {
    const [a, b, c] = t.map((i) => fpos[i]);
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(cr) < 1e-9) continue;
    fidx.push(...(cr > 0 ? t : [t[0], t[2], t[1]]));
  }
  const fnor = fpos.map(() => [0, 0, 0]);
  for (let i = 0; i < fidx.length; i += 3) {
    const [a, b, c] = [fidx[i], fidx[i + 1], fidx[i + 2]].map((k) => fpos[k]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) fnor[fidx[i + k]][j] += n[j];
  }
  const norm = (n) => { const l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
  const frontPrim = { pos: fpos, nor: fnor.map(norm), uv: pts.map((p) => [p[0] / w, p[1] / h]), idx: fidx };
  // ink primitive: back at -T, then rim quads with flat outward normals
  const ipos = [], inor = [], iuv = [], iidx = [];
  const base = bpts.map((p) => [X(p), Y(p), -T / w]);
  base.forEach((p, i) => { ipos.push(p); inor.push([0, 0, -1]); iuv.push([bpts[i][0] / w, bpts[i][1] / h]); });
  for (const t of back) {
    const [a, b, c] = t.map((i) => base[i]);
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(cr) < 1e-9) continue;
    iidx.push(...(cr < 0 ? t : [t[0], t[2], t[1]])); // faces -z
  }
  let o = 0;
  for (const loop of loops) {
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      let nx = dy / l, ny = -dx / l; // candidate outward normal in px space
      if (at(mx + nx * 0.7, my + ny * 0.7)) { nx = -nx; ny = -ny; }
      const nrm = [nx, -ny, 0]; // y flipped to y-up
      const s = ipos.length;
      for (const [pp, z] of [[p, 0], [q, 0], [q, -T / w], [p, -T / w]]) { ipos.push([X(pp), Y(pp), z]); inor.push(nrm); iuv.push([pp[0] / w, pp[1] / h]); }
      const A = ipos[s], B = ipos[s + 1], C = ipos[s + 2];
      const n = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2])];
      const ok = n[0] * nrm[0] + n[1] * nrm[1] > 0;
      iidx.push(...(ok ? [s, s + 1, s + 2, s, s + 2, s + 3] : [s, s + 2, s + 1, s, s + 3, s + 2]));
      o++;
    }
  }
  return { front: frontPrim, ink: { pos: ipos, nor: inor, uv: iuv, idx: iidx }, boundaryCount: nb, rimQuads: o, frontTris: fidx.length / 3, frontRaw: { pts, fidx } };
}
