/** Interleaved before/after load comparison. node tools/load/compare.mjs --reps 3 before=<dist> after=<dist> [--only 4g:on,slow4g:off]
 *  Serves each dist/ (gzip), runs loadtime.mjs for every network x path, builds taking turns so machine noise hits them alike,
 *  and prints the median (and range) of the loading screen's disappearance, plus requests and transferred MB. */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const reps = Number(flag('reps', 3));
const only = flag('only', '4g:on,4g:off,slow4g:on,slow4g:off').split(',');
const builds = argv.filter((a) => a.includes('=') && !a.startsWith('--')).map((a) => { const [label, dir] = a.split('='); return { label, dir: resolve(dir) }; });
const kids = [];
const run = (args) => new Promise((res) => { let out = ''; const c = spawn('node', args, { cwd: here }); kids.push(c); c.stdout.on('data', (d) => (out += d)); c.on('close', () => res(out)); });
process.on('exit', () => kids.forEach((k) => { try { k.kill(); } catch { /* gone */ } }));
builds.forEach((b, i) => { b.port = 5960 + i; kids.push(spawn('node', ['serve.mjs', b.dir, String(b.port)], { cwd: here, stdio: 'ignore' })); });
await new Promise((r) => setTimeout(r, 1000));
const results = {};
for (let r = 0; r < reps; r++) for (const cfg of only) for (const b of builds) {
  const [net, arm] = cfg.split(':');
  const out = await run(['loadtime.mjs', '--port', String(b.port), '--net', net, '--cpu', '4', '--arm', arm]);
  const line = out.split('\n').find((l) => l.startsWith('{'));
  if (!line) continue;
  const j = JSON.parse(line);
  (results[`${cfg}|${b.label}`] ??= []).push({ gone: j.marks.loadingScreenGone, run: j.marks.runStart, req: j.requests, mb: j.MB });
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log('config | build | loading screen gone median s (min-max) | scene built s | requests | MB');
for (const [key, rows] of Object.entries(results)) {
  const g = rows.map((x) => x.gone).filter(Boolean);
  console.log(key, '|', (med(g) / 1000).toFixed(1), `(${(Math.min(...g) / 1000).toFixed(1)}-${(Math.max(...g) / 1000).toFixed(1)})`, '|', (med(rows.map((x) => x.run)) / 1000).toFixed(1), '|', med(rows.map((x) => x.req)), '|', med(rows.map((x) => x.mb)));
}
process.exit(0);
