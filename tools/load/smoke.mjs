/** Smoke test of a built dist/ (the Poki zip layout, no query string): a fresh save plays the Garden for a while with touch taps.
 *  node tools/load/smoke.mjs --dist dist [--secs 30] [--arm on|off] [--size 414x896] [--shots reports/wp4-smoke]
 *  Fails (exit 1) on any uncaught error, console error, failed request for a game file, or a run that never starts. */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep } from './cdp.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const DIST = resolve(flag('dist', 'dist')); const SECS = Number(flag('secs', 30)); const ARM = flag('arm', 'on'); const PORT = Number(flag('port', 5981));
const SHOTS = flag('shots', '');
const p = { ...PROFILES.phone }; if (flag('size', '')) { const [w, h] = flag('size', '').split('x').map(Number); p.w = w; p.h = h; }
const server = spawn('node', ['serve.mjs', DIST, String(PORT)], { cwd: here, stdio: 'ignore' });
process.on('exit', () => server.kill());
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let failed = [];
await withBrowser('smoke', PORT, async (b) => {
  const script = ARM === 'off' ? "try { Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 }); } catch (e) {}" : '';
  const pg = await openPage(b, p, `http://localhost:${PORT}/`, { script });
  const bad = [];
  b.on((d) => { if (d.method === 'Network.responseReceived' && d.params.response.status >= 400 && !/favicon|poki/.test(d.params.response.url)) bad.push(d.params.response.status + ' ' + d.params.response.url); });
  let started = null;
  for (let t = 0; t < 40000 && started === null; t += 250) { await sleep(250); const ev = (await pg.ev('window.__ev')) || []; if (ev.some((e) => e.a === 'carnival/run/start' || e.k === 'gameplayStart')) started = t; }
  let gone = false; for (let t = 0; t < 15000 && !gone; t += 250) { gone = await pg.ev("(() => { const e = document.getElementById('loading'); return !e || e.classList.contains('gone'); })()"); if (!gone) await sleep(250); }
  const t0 = Date.now(); let n = 0;
  const x0 = p.w * 0.2, x1 = p.w * 0.8, y0 = p.h * 0.18, y1 = p.h * 0.55;
  while (Date.now() - t0 < SECS * 1000) {
    const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0);
    await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60);
    await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); n++;
    if (SHOTS && n % 8 === 0) await pg.shot(join(SHOTS, `t${String(Math.round((Date.now() - t0) / 1000)).padStart(3, '0')}.jpg`));
    await sleep(900);
  }
  const ev = (await pg.ev('window.__ev')) || [];
  const marks = ev.filter((e) => e.k === 'm').map((e) => e.a);
  const threeD = marks.includes('world3d/on/start');
  const waves = marks.filter((m) => m.startsWith('garden/wave')).length;
  console.log(JSON.stringify({ arm: ARM, size: `${p.w}x${p.h}`, runStartedMs: started, loadingGone: gone, taps: n, world3d: threeD, gardenWaveMarks: waves, errors: pg.errors, consoleErrors: pg.logs.filter((l) => l.startsWith('error')), badResponses: bad, eventsSample: marks.slice(0, 14) }, null, 1));
  if (started === null) failed.push('run never started');
  if (!gone) failed.push('loading screen still up');
  if (pg.errors.length) failed.push('uncaught errors');
  if (pg.logs.some((l) => l.startsWith('error'))) failed.push('console errors');
  if (bad.length) failed.push('bad responses');
  if (ARM === 'on' && !threeD) failed.push('3D did not start');
});
server.kill();
if (failed.length) { console.log('SMOKE FAILED:', failed.join('; ')); process.exit(1); }
console.log('SMOKE OK');
process.exit(0);
