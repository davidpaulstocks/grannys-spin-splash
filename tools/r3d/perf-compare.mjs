/**
 * Prints arm on against arm off for every profile found in reports/ and exits 1 if a G0 line fails.
 *   node tools/r3d/perf-compare.mjs [--dir reports]
 * G0 lines: phone-mid median under 33 ms (on arm); on arm median no more than 15% over off arm (every profile);
 * overlay 15 draw calls and 10,000 triangles or fewer; overlay alone under 3 ms (measure it unthrottled: desk profile).
 * Overlay numbers are read from window.__r3dPerf; with no overlay data those lines are reported as "no data" and fail.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const i = process.argv.indexOf('--dir');
const dir = i > 0 ? resolve(process.argv[i + 1]) : join(root, 'reports');
const load = (p, a) => { const f = join(dir, `r3d-perf-${p}-${a}.json`); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };

const G0 = { medianMs: 33, maxOverPct: 15, drawCalls: 15, triangles: 10000, overlayMs: 3 };
const rows = [];
const checks = [];
for (const p of ['phone-low', 'phone-mid', 'desk']) {
  const off = load(p, 'off');
  const on = load(p, 'on');
  if (!off && !on) continue;
  const over = on && off && off.frameMs.median > 0 ? (100 * (on.frameMs.median - off.frameMs.median)) / off.frameMs.median : null;
  rows.push({ profile: p, 'off med': off?.frameMs.median ?? '-', 'on med': on?.frameMs.median ?? '-', 'on vs off %': over === null ? '-' : +over.toFixed(1), 'off p95': off?.frameMs.p95 ?? '-', 'on p95': on?.frameMs.p95 ?? '-', 'on >33ms %': on ? +(100 * on.shareOver33ms).toFixed(1) : '-', 'on heap MB': on?.jsHeapMB ?? '-' });
  if (p === 'phone-mid') checks.push({ line: `phone-mid on-arm median < ${G0.medianMs} ms`, seen: on?.frameMs.median, pass: !!on && on.frameMs.median < G0.medianMs });
  checks.push({ line: `${p} on-arm median within ${G0.maxOverPct}% of off`, seen: over === null ? 'no pair' : over.toFixed(1) + '%', pass: over !== null && over <= G0.maxOverPct });
  const ov = on?.overlay;
  checks.push({ line: `${p} overlay draw calls <= ${G0.drawCalls}`, seen: ov?.drawCalls ?? 'no data', pass: !!ov && ov.drawCalls !== null && ov.drawCalls <= G0.drawCalls });
  checks.push({ line: `${p} overlay triangles <= ${G0.triangles}`, seen: ov?.triangles ?? 'no data', pass: !!ov && ov.triangles !== null && ov.triangles <= G0.triangles });
  if (p === 'desk') checks.push({ line: `desk (unthrottled) overlay ms < ${G0.overlayMs}`, seen: ov?.ms ?? 'no data', pass: !!ov && ov.ms !== null && ov.ms < G0.overlayMs });
}
console.table(rows);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.line}  (${c.seen})`);
console.log('Note: CPU throttling does not slow the GPU, so these are CPU and draw-call numbers; phone fill-rate needs real phones (G1).');
const failed = checks.some((c) => !c.pass) || rows.length === 0;
console.log(failed ? 'G0: FAIL' : 'G0: PASS');
process.exit(failed ? 1 : 0);
