#!/usr/bin/env node
// Route R: a painted WebP with alpha -> a puffed relief GLB (geometry only; the game reuses the painting as the texture).
// Usage: node tools/r3d/relief-build.mjs   (builds the pilot batch to public/r3d/relief and rewrites docs/R3D_ASSET_LOG.md)
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { readAlpha } from './relief/decode.mjs';
import { edt, simplify, traceLoops } from './relief/outline.mjs';
import { buildMesh } from './relief/mesh.mjs';
import { writeGlb } from './relief/glb.mjs';
import { LAUNCHER_FORKS } from './relief/forks.mjs';

export const VERSION = 'relief-build v1';
const TARGET_TRIS = 800, MIN_TRIS = 600, MAX_TRIS = 1500;
const L = 'public/sprites/rig/launchers/', V = 'public/sprites/visitors/';
export const JOBS = [
  { id: 'shark_soaker', src: L + 'shark_soaker.webp', kind: 'launcher', note: 'sling archetype' },
  { id: 'squirter', src: L + 'squirter.webp', kind: 'launcher', note: 'wrist archetype' },
  { id: 'slime_slinger', src: L + 'slime_slinger.webp', kind: 'launcher', note: 'spring archetype' },
  { id: 'crow_bar_idle', src: V + 'crow_bar_idle.webp', kind: 'villain', note: "Garden villain Baron Crow-Bar" },
  { id: 'dust_bunny', src: V + 'dust_bunny.webp', kind: 'creature', note: 'Garden creature' },
  { id: 'plug_imp', src: V + 'plug_imp.webp', kind: 'creature', note: 'Garden creature' },
  { id: 'mime_pigeon', src: V + 'mime_pigeon.webp', kind: 'creature', note: 'Garden creature' },
  { id: 'mop', src: V + 'mop.webp', kind: 'creature', note: 'Garden creature' },
];

function attempt(img, spacing, loopsRaw) {
  const { w, h, mask, dist } = img, maxd = Math.max(w, h);
  const loops = loopsRaw.map((l) => simplify(l, maxd * 0.005, spacing * 1.2));
  const anchor = img.anchor;
  const m = buildMesh({ w, h, mask, dist, loops, spacing, anchor });
  return { m, tris: m.frontTris + m.ink.idx.length / 3 };
}

/** Share of mask pixels no front triangle covers (holes), and of covered pixels that are outside the mask. */
function coverage(img, m) {
  const { w, h, mask } = img, cov = new Uint8Array(w * h), { pts, fidx } = m.frontRaw;
  for (let i = 0; i < fidx.length; i += 3) {
    const [a, b, c] = [pts[fidx[i]], pts[fidx[i + 1]], pts[fidx[i + 2]]];
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const u = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / d, v = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / d;
      if (u >= -0.01 && v >= -0.01 && u + v <= 1.01) cov[y * w + x] = 1;
    }
  }
  let inMask = 0, miss = 0, out = 0, covered = 0;
  for (let i = 0; i < w * h; i++) { if (mask[i]) { inMask++; if (!cov[i]) miss++; } if (cov[i]) { covered++; if (!mask[i]) out++; } }
  return { missing: miss / inMask, outside: out / Math.max(1, covered) };
}

export async function buildOne(job) {
  const { w, h, alpha } = readAlpha(job.src);
  const mask = new Uint8Array(w * h);
  let minX = w, maxY = 0, maxX = 0;
  for (let i = 0; i < w * h; i++) if (alpha[i] >= 128) { mask[i] = 1; const x = i % w, y = (i / w) | 0; minX = Math.min(minX, x); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  const dist = edt(mask, w, h);
  const fk = LAUNCHER_FORKS[job.id];
  const anchor = fk ? [((fk[0] + fk[2]) / 2) * w, ((fk[1] + fk[3]) / 2) * h] : [(minX + maxX + 1) / 2, maxY + 1];
  const img = { w, h, mask, dist, anchor };
  const raw = traceLoops(mask, w, h, w * h * 0.0004);
  let best = null;
  for (let spacing = Math.max(w, h) / 6; spacing > 2; spacing *= 0.93) {
    const r = attempt(img, spacing, raw);
    if (!best || Math.abs(r.tris - TARGET_TRIS) < Math.abs(best.tris - TARGET_TRIS)) best = { ...r, spacing };
    if (r.tris > TARGET_TRIS * 1.25) break;
  }
  const { m } = best;
  const cov = coverage(img, m);
  const glb = await writeGlb(
    [{ prim: m.front, mat: 0 }, { prim: m.ink, mat: 1 }],
    [{ name: 'painting', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 }, alphaMode: 'MASK', alphaCutoff: 0.5, doubleSided: false },
     { name: 'ink', pbrMetallicRoughness: { baseColorFactor: [0.0137, 0.0160, 0.0242, 1], metallicFactor: 0, roughnessFactor: 1 } }],
    { source: job.src, widthPx: w, heightPx: h, originPx: anchor.map((v) => Math.round(v * 10) / 10), unit: 'picture widths', uv: 'glTF (v down), set texture.flipY=false', script: VERSION });
  mkdirSync('public/r3d/relief', { recursive: true });
  const out = `public/r3d/relief/${job.id}.glb`;
  writeFileSync(out, glb);
  return { ...job, out, bytes: statSync(out).size, tris: best.tris, front: m.frontTris, spacing: Math.round(best.spacing * 10) / 10, ...cov, w, h };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = Date.now(), rows = [];
  for (const j of JOBS) { const r = await buildOne(j); rows.push(r); console.log(`${r.id}: ${r.bytes} B, ${r.tris} tris (front ${r.front}), spacing ${r.spacing}, missing ${(r.missing * 100).toFixed(2)}%, outside ${(r.outside * 100).toFixed(2)}%`); }
  const lines = ['# R3D asset log', '', 'Route R (relief): tool is our script `tools/r3d/relief-build.mjs`; source is the owner\'s painting. No AI service, no network. Geometry only: the game reuses the painting as the texture.', '',
    '| asset | kind | source file | script version | triangles | bytes |', '|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.id} | ${r.kind} | \`${r.src}\` | ${VERSION} | ${r.tris} | ${r.bytes} |`), ''];
  writeFileSync('docs/R3D_ASSET_LOG.md', lines.join('\n'));
  console.log(`total ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
