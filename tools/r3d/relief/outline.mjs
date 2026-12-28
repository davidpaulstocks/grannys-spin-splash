// Alpha mask -> closed outline loops (holes kept), Douglas-Peucker simplified, plus an exact distance-to-edge map.
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // clockwise on screen (y down)

/** Boundary loops of pixels with alpha >= threshold, as arrays of [x, y] pixel corners. */
export function traceLoops(mask, w, h, minArea) {
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;
  const edges = new Map(); // start vertex key -> edges {x0,y0,x1,y1,d,used}
  const add = (x0, y0, x1, y1, d) => { const k = y0 * (w + 1) + x0; (edges.get(k) ?? edges.set(k, []).get(k)).push({ x1, y1, d, used: false }); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inside(x, y)) continue;
    if (!inside(x, y - 1)) add(x, y, x + 1, y, 0);
    if (!inside(x + 1, y)) add(x + 1, y, x + 1, y + 1, 1);
    if (!inside(x, y + 1)) add(x + 1, y + 1, x, y + 1, 2);
    if (!inside(x - 1, y)) add(x, y + 1, x, y, 3);
  }
  const loops = [];
  for (const [k0, list] of [...edges.entries()].sort((a, b) => a[0] - b[0])) {
    for (const e0 of list) {
      if (e0.used) continue;
      const loop = []; let x = k0 % (w + 1), y = Math.floor(k0 / (w + 1)), e = e0;
      for (;;) {
        e.used = true; loop.push([x, y]);
        const d = e.d; x = e.x1; y = e.y1;
        const next = edges.get(y * (w + 1) + x) ?? [];
        // prefer turning right, then straight, then left (keeps diagonal pixels apart)
        e = [1, 0, 3].map((t) => next.find((c) => !c.used && c.d === (d + t) % 4)).find(Boolean);
        if (!e) break;
      }
      if (Math.abs(area(loop)) >= minArea) loops.push(loop);
    }
  }
  return loops;
}

export function area(l) { let s = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }

function dpOpen(p, i, j, tol, keep) {
  let best = -1, bi = -1;
  const [ax, ay] = p[i], [bx, by] = p[j], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
  for (let k = i + 1; k < j; k++) { const d = Math.abs((p[k][0] - ax) * dy - (p[k][1] - ay) * dx) / L; if (d > best) { best = d; bi = k; } }
  if (best > tol) { keep[bi] = 1; dpOpen(p, i, bi, tol, keep); dpOpen(p, bi, j, tol, keep); }
}

/** Closed Douglas-Peucker; then splits long edges to at most maxLen so the mesh stays dense along the rim. */
export function simplify(loop, tol, maxLen) {
  let far = 0, fd = -1;
  for (let i = 1; i < loop.length; i++) { const d = Math.hypot(loop[i][0] - loop[0][0], loop[i][1] - loop[0][1]); if (d > fd) { fd = d; far = i; } }
  const keep = new Uint8Array(loop.length); keep[0] = 1; keep[far] = 1;
  dpOpen(loop, 0, far, tol, keep);
  dpOpen([...loop, loop[0]], far, loop.length, tol, keep);
  const pts = loop.filter((_, i) => keep[i]);
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxLen));
    for (let s = 0; s < n; s++) out.push([a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n]);
  }
  return out;
}

/** Distance (px) from each inside pixel centre to the nearest outside pixel (Felzenszwalb squared EDT). */
export function edt(mask, w, h) {
  const INF = 1e9, BIG = 1e18, f = new Float64Array(Math.max(w, h)), d = new Float64Array(Math.max(w, h)), v = new Int32Array(Math.max(w, h)), z = new Float64Array(Math.max(w, h) + 1);
  const g = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = mask[i] ? INF : 0;
  const pass = (n, get, set) => {
    for (let i = 0; i < n; i++) f[i] = get(i);
    let k = 0; v[0] = 0; z[0] = -BIG; z[1] = BIG;
    const inter = (q, p) => (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p);
    for (let q = 1; q < n; q++) {
      let s = inter(q, v[k]);
      while (s <= z[k]) { k--; s = inter(q, v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = BIG;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
    for (let i = 0; i < n; i++) set(i, d[i]);
  };
  for (let x = 0; x < w; x++) pass(h, (y) => g[y * w + x], (y, val) => { g[y * w + x] = val; });
  for (let y = 0; y < h; y++) pass(w, (x) => g[y * w + x], (x, val) => { g[y * w + x] = val; });
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = mask[i] ? Math.sqrt(Math.min(g[i], 1e8)) : 0;
  return out;
}
