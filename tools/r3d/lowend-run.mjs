/**
 * Low-end first-30-seconds profile (docs/LOWEND_TIERS_2026-12-30.md); based on perf-run.mjs.
 * R3D perf harness: drives the Carnival to the Garden boss in headless Chrome (over the DevTools protocol, no
 * installs: Node 22+ global WebSocket and the Chrome already on this Mac) and measures 20 s of scripted pulls.
 *
 *   node tools/r3d/perf-run.mjs [url] [profile|all] [--arm off|on] [--seconds 20] [--port 5290]
 *
 * url      default http://localhost:<port>/?verb=carnival (a vite dev server is started if nothing answers there;
 *          add &r3d=1 yourself for the on arm). The dev build is needed for the debug hooks.
 * profile  phone-low (414x896, scale 1.25, CPU 6x, touch), phone-mid (414x896, scale 2, 4x), desk (1280x720, 1x), or all.
 * Writes reports/r3d-perf-<profile>-<arm>.json. Takes .claude/chrome.lock (shared by every worktree) and never leaves a Chrome running.
 *
 * NOTE: CPU throttling does not slow the GPU process, so these are CPU and draw-call numbers, not phone fill-rate.
 */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const PORT = Number(flag('port', 5290));
const ARM = flag('arm', 'off');
const SECONDS = Number(flag('seconds', 20));
const CHROME = flag('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
let URL_ = positional.find((p) => /^https?:/.test(p)) ?? `http://localhost:${PORT}/?verb=carnival`;
const WHICH = positional.find((p) => !/^https?:/.test(p)) ?? 'all';


const PROFILES = {
  'low4': { w: 390, h: 844, scale: 2, cpu: 4, touch: true },
  'low6': { w: 390, h: 844, scale: 3, cpu: 6, touch: true },
  'low20': { w: 390, h: 844, scale: 3, cpu: 20, touch: true },
  'low4d1': { w: 390, h: 844, scale: 1, cpu: 4, touch: true },
  'low4d15': { w: 390, h: 844, scale: 1.5, cpu: 4, touch: true },
};
const names = WHICH === 'all' ? Object.keys(PROFILES) : [WHICH];
const SUFFIX = flag('tag', 'run');
const QUERY = flag('query', '');
const PROF = flag('cpuprofile', '');
const MEM = flag('mem', '');
const CORES = flag('cores', '');
/** `--eval "6:js"` runs js in the page once at 6 s (repeatable with `;;` between): phone1 uses it to restart the scene in another place. */
const EVALS = (flag('eval', '') || '').split(';;').filter(Boolean).map((e) => { const i = e.indexOf(':'); return { t: Number(e.slice(0, i)), js: e.slice(i + 1), done: false }; });
const SHOTS = (flag('shots', '') || '').split(',').filter(Boolean).map(Number);
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const children = [];
let locked = false;
function cleanup() {
  for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch { /* gone */ } }
  if (locked) { try { rmSync(lockFile); } catch { /* gone */ } locked = false; }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));

async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* retry */ }
    if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + what);
    await sleep(300);
  }
}

async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const waits = new Map();
  const handlers = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); }
    else handlers.forEach((h) => h(d));
  };
  return {
    send: (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; waits.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); }),
    on: (h) => handlers.push(h),
    close: () => ws.close(),
  };
}

/** Installed in the page: records every animation-frame gap, in ms. */
const RECORDER = `(() => {
  const r = window.__r3dFrames = { gaps: [], on: false, last: 0 };
  const tick = (t) => { if (r.on && r.last) r.gaps.push(t - r.last); r.last = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  return true;
})()`;


const quant = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
async function runProfile(browser, name, p) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  const logs = [];
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.consoleAPICalled' && /tier|diorama|r3d/i.test(JSON.stringify(d.params.args.map((a) => a.value ?? '')))) logs.push(d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 200));
  });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable'); await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  // `--ua android`: the headless Chrome on a Mac still says Macintosh, which the tier rules read as an iPad (full tier); say Android instead.
  if (flag('ua', '') === 'android') await s('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-A125F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const r = window.__lf = { gaps: [], ts: [], last: 0, t0: performance.now() }; const tick = (t) => { if (r.last) { r.gaps.push(t - r.last); r.ts.push(t - r.t0); } r.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); })();` });
  if (MEM || CORES) await s('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { ${MEM ? `Object.defineProperty(navigator, 'deviceMemory', { get: () => ${MEM} });` : ''} ${CORES ? `Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => ${CORES} });` : ''} })();` });
  await s('Emulation.setCPUThrottlingRate', { rate: p.cpu });
  const t00 = Date.now();
  await s('Page.navigate', { url: URL_ });
  const base = {};
  let firstPlayable = null;
  const samples = [];
  const shots = new Set(SHOTS);
  const doneShots = [];
  let pulls = 0;
  const w = p.w, h = p.h;
  let profOn = false; let profData = null;
  if (PROF) await s('Profiler.enable');
  while ((Date.now() - t00) / 1000 < SECONDS) {
    const tNow = (Date.now() - t00) / 1000;
    const st = await ev(`(() => { const sc = window.__carnivalScene; const d = window.__dioramaPerf ? window.__dioramaPerf() : null; const a = window.__lf; return { scene: !!(sc && sc.sys && sc.sys.isActive()), why: d && d.why, on: d && d.on, sharp: d && d.sharp, calls: d && d.calls, tris: d && d.triangles, ms: d && d.medianMs, fps: d && d.fps, frames: a.gaps.length, tier: (()=>{try{return sessionStorage.getItem('gss_tier')}catch{return null}})(), tw: window.__tierWatch ? window.__tierWatch() : null }; })()`).catch(() => null);
    if (st) {
      if (st.scene && firstPlayable === null) firstPlayable = +tNow.toFixed(2);
      samples.push({ t: +tNow.toFixed(1), ...st });
    }
    if (PROF && !profOn && tNow >= 6) { profOn = true; await s('Profiler.setSamplingInterval', { interval: 500 }); await s('Profiler.start'); }
    if (PROF && profOn && !profData && tNow >= 16) { profData = (await s('Profiler.stop')).profile; }
    for (const e of EVALS) if (!e.done && tNow >= e.t) { e.done = true; await ev(e.js).catch((x) => console.log('eval failed', String(x).slice(0, 120))); }
    for (const sh of [...shots]) if (tNow >= sh) { shots.delete(sh); const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 60 }); writeFileSync(join(root, 'reports', `lowend-${name}-${SUFFIX}-${sh}s.jpg`), Buffer.from(r.data, 'base64')); doneShots.push(sh); }
    // a sling pull now and then
    if (st && st.scene && pulls < 200) {
      const ox = w * 0.5, oy = h * 0.82, px = ox + (Math.random() - 0.5) * 120, py = oy + 100;
      const tp = (type, x, y) => s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
      await tp('touchStart', ox, oy);
      for (let i = 1; i <= 4; i++) { await tp('touchMove', ox + ((px - ox) * i) / 4, oy + ((py - oy) * i) / 4); await sleep(30); }
      await tp('touchEnd', px, py); pulls++;
    }
    await sleep(900);
  }
  const out = JSON.parse(await ev(`JSON.stringify({ gaps: window.__lf.gaps, ts: window.__lf.ts, perf: window.__carnivalPerf ? window.__carnivalPerf({ quiet: true }) : null })`));
  const { gaps, ts } = out;
  const win = (a, b) => { const g = gaps.filter((_, i) => ts[i] >= a * 1000 && ts[i] < b * 1000); return { frames: g.length, fps: +(g.length / (b - a)).toFixed(1), median: +quant(g, 0.5).toFixed(1), p95: +quant(g, 0.95).toFixed(1) }; };
  const off = samples.find((x) => x.why && x.why !== 'playing' && x.why !== 'not started');
  const res = { profile: name, tag: SUFFIX, url: URL_, viewport: p, firstPlayableS: firstPlayable, pulls, windows: { '0-10': win(0, 10), '10-20': win(10, 20), '20-30': win(20, 30) }, all: win(0, SECONDS), off: off ? { atS: off.t, why: off.why } : null, tierEnd: samples.at(-1)?.tier ?? null, last: samples.at(-1), timeline: samples.map((x) => [x.t, x.fps, x.calls, x.why, x.tier, x.tw && [x.tw.tier, x.tw.fps, x.tw.target, x.tw.age, x.tw.frames]]), phaser: out.perf && { update: out.perf.update, render: out.perf.render }, errors, logs };
  if (profData) { const byId = new Map(profData.nodes.map((n) => [n.id, n])); const self = new Map(); const dts = profData.timeDeltas; profData.samples.forEach((id, i) => { self.set(id, (self.get(id) || 0) + (dts[i] || 0)); }); const agg = new Map(); let total = 0; for (const [id, us] of self) { const n = byId.get(id); const f = n.callFrame; const file = (f.url || '(native)').replace(/^.*\/(src|node_modules)\//, '$1/').replace(/\?.*$/, ''); const k = file + ' :: ' + (f.functionName || '(anon)'); agg.set(k, (agg.get(k) || 0) + us); total += us; } const fileAgg = new Map(); for (const [k, us] of agg) { const f = k.split(' :: ')[0]; fileAgg.set(f, (fileAgg.get(f) || 0) + us); } const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, us]) => [k, +(us / 1000).toFixed(0), +(100 * us / total).toFixed(1)]); res.profile_top = { totalMs: +(total / 1000).toFixed(0), functions: top(agg, 40), files: top(fileAgg, 30) }; }
  await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId });
  return res;
}
async function main() {
  mkdirSync(join(root, 'reports'), { recursive: true });
  // One headless Chrome at a time across every worktree.
  for (let i = 0; existsSync(lockFile); i++) {
    if (i === 0) console.log('waiting for ' + lockFile);
    if (i > 600) throw new Error('chrome.lock still held after 10 minutes');
    await sleep(1000);
  }
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `r3d-perf-run pid ${process.pid}\n`, { flag: 'wx' });
  locked = true;
  const tmp = mkdtempSync(join(tmpdir(), 'r3d-perf-'));
  try {
    const up = await fetch(URL_).then((r) => r.ok).catch(() => false);
    if (!up) {
      if (!/^http:\/\/localhost/.test(URL_)) throw new Error('nothing answers at ' + URL_);
      const vite = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
      children.push(vite);
      await waitFor(async () => (await fetch(`http://localhost:${PORT}/`)).ok, 90000, 'the dev server');
    }
    const cdp = PORT + 1000;
    const chrome = spawn(CHROME, [
      '--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'profile')}`,
      '--js-flags=--max-old-space-size=1024', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--enable-precise-memory-info', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', 'about:blank',
    ], { stdio: 'ignore', detached: true });
    children.push(chrome);
    const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
    const browser = await connect(ver.webSocketDebuggerUrl);
    try {
      for (const n of names) {
        console.log(`[${n}] ${SUFFIX}, ${SECONDS} s ${URL_}`);
        const r = await runProfile(browser, n, PROFILES[n]);
        const file = join(root, 'reports', `lowend-${n}-${SUFFIX}.json`);
        writeFileSync(file, JSON.stringify(r, null, 2) + '\n');
        console.log(JSON.stringify({ firstPlayable: r.firstPlayableS, w: r.windows, off: r.off, tier: r.tierEnd, errors: r.errors.length }));
      }
      console.log('Note: CPU throttling does not slow the GPU; these are CPU and draw-call numbers only.');
    } finally {
      try { await browser.send('Browser.close'); } catch { /* closed */ }
      browser.close();
    }
  } finally {
    cleanup();
    rmSync(tmp, { recursive: true, force: true });
  }
}
main().catch((e) => { console.error(e); cleanup(); process.exit(2); });
