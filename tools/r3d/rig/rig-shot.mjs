/**
 * The rigged-creature gate on the Garden's boss fight (the crows round the villain), in headless Chrome:
 * stills of the crows and frame times, static (instanced models) against rigged (skinned), phone and desktop.
 *   node tools/r3d/rig/rig-shot.mjs [desk:static desk:rigged phone:static phone:rigged ...] [--port 5391]
 *        [--frames 12] [--gap 110] [--seconds 12] [--crowd 0] [--out dir]
 * Writes <out>/<profile>-<arm>-NN.jpg, <out>/<profile>-<arm>.json (where each crow was) and
 * <out>/perf-<profile>-<arm>.json (frame gaps, draw calls). All the combos run under ONE hold of
 * .claude/chrome.lock (shared by every worktree); no Chrome is left running. Metal GPU of this Mac.
 */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const combos = argv.filter((a, i) => /^\w+:\w+$/.test(a) && !(i > 0 && argv[i - 1].startsWith('--')));
if (!combos.length) combos.push('desk:static', 'desk:rigged');
const PORT = Number(flag('port', 5391));
const FRAMES = Number(flag('frames', 12));
const GAP = Number(flag('gap', 110));
const SECONDS = Number(flag('seconds', 12));
const CROWD = Number(flag('crowd', 0));
const OUT = resolve(flag('out', join(root, 'reports', 'crowling-frames')));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PROFILES = { desk: { w: 1280, h: 720, scale: 1, cpu: 1, touch: false }, phone: { w: 414, h: 896, scale: 2, cpu: 4, touch: true } };
const url = (arm) => `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&tier=full&rigged=${arm === 'rigged' ? 1 : 0}`;
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const children = [];
let locked = false;
const cleanup = () => {
  for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch { /* gone */ } }
  if (locked) { try { rmSync(lockFile); } catch { /* gone */ } locked = false; }
};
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
async function connect(u) {
  const ws = new WebSocket(u);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const waits = new Map();
  const handlers = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); } else handlers.forEach((h) => h(d)); };
  return { on: (h) => handlers.push(h), send: (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; waits.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); }), close: () => ws.close() };
}
const CROWS = `(() => {
  const s = window.__carnivalScene; const rect = s.game.canvas.getBoundingClientRect(); const m = s.cameras.main.matrix;
  const out = [];
  for (const o of s.children.list) {
    const k = o.texture && o.texture.key; if (!k || !/crow_(dive|cage)/.test(k) || !o.visible) continue;
    const p = m.transformPoint(o.x, o.y, { x: 0, y: 0 });
    out.push({ key: k, x: rect.left + (p.x / s.scale.width) * rect.width, y: rect.top + (p.y / s.scale.height) * rect.height, size: (o.displayHeight / s.scale.height) * rect.height });
  }
  const r = window.__rigged; return { crows: out, rigged: r ? { shown: r.shown(), cap: r.cap, built: r.built() } : null };
})()`;
const MORE = (n) => `(() => {
  const s = window.__carnivalScene; const src = s.children.list.find((o) => o.texture && /crow_dive/.test(o.texture.key));
  if (!src) return 0;
  for (let i = 0; i < ${n}; i++) {
    const im = s.add.image(260 + (i % 5) * 190, 230 + Math.floor(i / 5) * 110, src.texture.key).setDepth(src.depth).setScale(src.scaleX * (0.9 + (i % 3) * 0.12));
    s.tweens.add({ targets: im, x: im.x + (i % 2 ? 140 : -140), duration: 1600 + i * 130, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => { im.setFlipX(!im.flipX); } });
  }
  return ${n};
})()`;
const RECORDER = `(() => { const r = window.__r3dFrames = { gaps: [], on: false, last: 0 }; const tick = (t) => { if (r.on && r.last) r.gaps.push(t - r.last); r.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); return true; })()`;
const quant = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

async function run(browser, combo) {
  const [profile, arm] = combo.split(':');
  const P = PROFILES[profile];
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: P.w, height: P.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 1400));
    if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errors.push(d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 1400));
  });
  const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.scale, mobile: P.touch });
  if (P.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: url(arm) });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug'), 120000, 'the carnival scene');
  await sleep(2500);
  await ev('window.__carnivalScene.debug().startBoss(); true');
  await waitFor(() => ev('!!window.__carnivalScene._boss'), 60000, 'the boss');
  if (arm === 'rigged') await waitFor(() => ev('!!window.__rigged && window.__rigged.built()'), 40000, 'the rig').catch(async (e) => { console.log(String(e), await ev('JSON.stringify({hook: typeof window.__rigged, perf: window.__dioramaPerf && window.__dioramaPerf(), url: location.search})'), errors.slice(0, 8)); throw e; });
  await sleep(arm === 'rigged' ? 6000 : 20000);
  if (CROWD) await ev(MORE(CROWD));
  await sleep(1500);
  const info = [];
  for (let i = 0; i < FRAMES; i++) {
    const seen = await ev(CROWS);
    // The biggest crow on screen, cropped in the same breath (they fly: read, then shoot at once).
    const c = seen.crows.filter((x) => x.key === 'visitor_crow_dive' && x.x > 40 && x.x < P.w - 40 && x.y > 40 && x.y < P.h - 40).sort((a, b) => b.size - a.size)[0];
    if (c) {
      const half = Math.max(70, c.size * 0.9);
      const shot = await s('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip: { x: Math.max(0, c.x - half), y: Math.max(0, c.y - half), width: half * 2, height: half * 2, scale: 2 } });
      writeFileSync(join(OUT, `crop-${profile}-${arm}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
    const full = await s('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    writeFileSync(join(OUT, `${profile}-${arm}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(full.data, 'base64'));
    info.push({ i, ...seen, picked: c ?? null, vw: P.w, vh: P.h, scale: P.scale });
    await sleep(GAP);
  }
  writeFileSync(join(OUT, `${profile}-${arm}.json`), JSON.stringify(info, null, 1));
  // Frame times, with the phone's CPU slowed.
  await s('Emulation.setCPUThrottlingRate', { rate: P.cpu });
  await ev(RECORDER);
  await ev('window.__carnivalPerf && window.__carnivalPerf({ reset: true, quiet: true }); window.__r3dFrames.on = true; window.__rigged && window.__rigged.cost(true); true');
  await sleep(SECONDS * 1000);
  const o = JSON.parse(await ev(`JSON.stringify((() => { const g = window.__r3dFrames; g.on = false; const ov = window.__r3dPerf; const perf = window.__carnivalPerf ? window.__carnivalPerf({ quiet: true }) : null; const r = window.__rigged; return { gaps: g.gaps, overlay: ov ? (typeof ov === 'function' ? ov() : ov) : null, perf: perf && { update: perf.update, render: perf.render }, rigged: r ? { shown: r.shown(), cap: r.cap, cost: r.cost() } : null, heap: performance.memory ? performance.memory.usedJSHeapSize : null }; })())`));
  const gaps = o.gaps;
  const result = { profile, arm, crowd: CROWD, cpuThrottle: P.cpu, seconds: SECONDS, frames: gaps.length, frameMs: { median: +quant(gaps, 0.5).toFixed(2), p95: +quant(gaps, 0.95).toFixed(2), max: +Math.max(0, ...gaps).toFixed(2) }, overlay: o.overlay, phaserCpuMs: o.perf, rigged: o.rigged, heapMB: o.heap ? +(o.heap / 1048576).toFixed(1) : null, errors, note: 'headless Chrome on the Mac GPU (Metal) with the CPU slowed for phone, not a phone GPU' };
  writeFileSync(join(OUT, `perf-${profile}-${arm}.json`), JSON.stringify(result, null, 1));
  console.log(`${combo}: crows ${info.map((f) => f.crows.length).join(',')}; rigged ${JSON.stringify(info.at(-1)?.rigged)}; median ${result.frameMs.median} ms p95 ${result.frameMs.p95} ms; ${gaps.length} frames; overlay ${JSON.stringify(o.overlay)?.slice(0, 160)}; ${errors.length} errors ${errors.slice(0, 2).join(' | ')}`);
  await s('Emulation.setCPUThrottlingRate', { rate: 1 });
  await browser.send('Target.closeTarget', { targetId });
  await browser.send('Target.disposeBrowserContext', { browserContextId });
}

mkdirSync(OUT, { recursive: true });
for (let i = 0; ; i++) {
  if (!existsSync(lockFile)) { try { writeFileSync(lockFile, `rig-shot pid ${process.pid}\n`, { flag: 'wx' }); locked = true; break; } catch { /* someone was quicker */ } }
  if (i === 0) console.log('waiting for ' + lockFile);
  if (i > 3600) throw new Error('lock held');
  await sleep(500);
}
const tmp = mkdtempSync(join(tmpdir(), 'rig-shot-'));
try {
  const cdp = PORT + 1000;
  children.push(spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'p')}`, '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true }));
  const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
  const browser = await connect(ver.webSocketDebuggerUrl);
  for (const c of combos) await run(browser, c);
  try { await browser.send('Browser.close'); } catch { /* closed */ }
} finally { cleanup(); rmSync(tmp, { recursive: true, force: true }); }
