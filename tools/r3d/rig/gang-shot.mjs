/**
 * (gang-shot.mjs: the same harness for the whole Garden gang, docs/GARDEN_RIGALL_2026-12-30.md.)
 *   node tools/r3d/rig/gang-shot.mjs <profile>:<arm> ... [--ids gang_pip,gang_slug] [--frames 16] [--gap 130] [--crowd N] [--seconds 8] [--port 5412] [--out dir]
 *   arms: rigall (skeletons + baked crowd), nobaked (skeletons only), crows (rigall=0), static (rigged=0 rigall=0)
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
const combos = argv.filter((a, i) => /^\w+:\w+(:\d+)?$/.test(a) && !(i > 0 && argv[i - 1].startsWith('--')));
if (!combos.length) combos.push('desk:static', 'desk:rigged');
const PORT = Number(flag('port', 5391));
const FRAMES = Number(flag('frames', 16));
const GAP = Number(flag('gap', 130));
const SECONDS = Number(flag('seconds', 12));
const FULL = argv.includes('--full');
let CROWD = Number(flag('crowd', 0));
const OUT = resolve(flag('out', join(root, 'reports', 'rigall-frames')));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PROFILES = { desk: { w: 1280, h: 720, scale: 1, cpu: 1, touch: false }, phone: { w: 414, h: 896, scale: 2, cpu: 4, touch: true }, small: { w: 390, h: 844, scale: 2, cpu: 4, touch: true } };
const IDS = flag('ids', 'gang_crowling,gang_pip,gang_slug,gang_mole,gang_rat,gang_magpie,gang_wasp,gang_gnome,gang_snail,gang_sergeant').split(',');
const ARMS = { bakedonly: 'rigged=1&rigall=1&baked=1', rigall: 'rigged=1&rigall=1&baked=1', nobaked: 'rigged=1&rigall=1&baked=0', crows: 'rigged=1&rigall=0&baked=0', static: 'rigged=0&rigall=0&baked=0' };
const url = (arm) => `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&tier=full&${ARMS[arm]}`;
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
const WHERE = (id) => `(() => {
  const s = window.__carnivalScene; const rect = s.game.canvas.getBoundingClientRect(); const m = s.cameras.main.matrix;
  const list = (s._field && s._field.list) || [];
  const t = list.filter((x) => x.def.id === '${id}' && x.alive).sort((a, b) => b.size - a.size)[0];
  if (!t) return null;
  const wv = s.cameras.main.worldView;
  const r = window.__rigged;
  return { x: rect.left + ((t.image.x - wv.x) / wv.width) * rect.width, y: rect.top + ((t.image.y - wv.y) / wv.height) * rect.height, size: (t.image.displayHeight / wv.height) * rect.height, state: t.state, hits: t.hits, rigged: r ? { shown: r.shown(), baked: r.baked ? r.baked() : 0 } : null };
})()`;
const SPAWN = (id, n) => `(() => { const d = window.__carnivalScene.debug(); let k = 0; for (let i = 0; i < ${n}; i++) if (d.spawn('${id}')) k++; return k; })()`;
const SPAWN_AT = (id, fx, fy) => `(() => { const f = window.__carnivalScene._field; const b = f.bounds; const t = f.spawn('${id}', { speedScale: 1, hpScale: 1, at: { x: b.left + (b.right - b.left) * ${fx}, y: b.top + (b.bottom - b.top) * ${fy} } }); if (t) t.hp = t.maxHp = 99; return !!t; })()`;
const ACT = (id, what) => `(() => { const t = ((window.__carnivalScene._field || {}).list || []).filter((x) => x.def.id === '${id}')[0]; if (!t) return false; if ('${what}' === 'hit') t.hitReact(0.8, -0.3, false, 1.2); else t.pop('fling', 0.7, -0.6); return true; })()`;
const RECORDER = `(() => { const r = window.__r3dFrames = { gaps: [], on: false, last: 0 }; const tick = (t) => { if (r.on && r.last) r.gaps.push(t - r.last); r.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); return true; })()`;
const quant = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

async function run(browser, combo) {
  const [profile, arm, crowdN] = combo.split(':');
  CROWD = crowdN ? Number(crowdN) : Number(flag('crowd', 0));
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
  await sleep(3000);
  const tag = `${profile}-${arm}`;
  if (arm === 'bakedonly') await ev('window.__rigged.setCap(0); true');
  if (!CROWD) {
    for (const id of IDS) {
      const got = await ev(SPAWN_AT(id, 0.3, 0.5));
      if (!got) { console.log(id, 'did not spawn'); continue; }
      await sleep(1200);
      const info = [];
      for (let i = 0; i < FRAMES; i++) {
        if (i === Math.floor(FRAMES * 0.45)) await ev(ACT(id, 'hit'));
        if (i === Math.floor(FRAMES * 0.7)) await ev(ACT(id, 'fling'));
        const w = await ev(WHERE(id));
        if (w) {
          const half = Math.max(110, w.size * 1.6);
          const shot = await s('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: Math.max(0, w.x - half), y: Math.max(0, w.y - half), width: half * 2, height: half * 2, scale: 2 } });
          writeFileSync(join(OUT, `${tag}-${id}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
          if (FULL) { const full = await s('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); writeFileSync(join(OUT, `full-${tag}-${id}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(full.data, 'base64')); }
        }
        info.push({ i, ...w });
        await sleep(GAP);
      }
      writeFileSync(join(OUT, `${tag}-${id}.json`), JSON.stringify(info, null, 1));
      console.log(`${tag} ${id}: seen ${info.filter((f) => f.x !== undefined).length}/${FRAMES}; rigged ${JSON.stringify(info.at(-1)?.rigged)}; errors ${errors.length}`);
    }
  } else {
    // A crowd of the gang: as many of each as the field takes, then the frame times.
    for (let i = 0; i < CROWD; i++) await ev(SPAWN(IDS[i % IDS.length], 1));
    await sleep(3000);
  }
  await s('Emulation.setCPUThrottlingRate', { rate: P.cpu });
  await ev(RECORDER);
  await ev('window.__carnivalPerf && window.__carnivalPerf({ reset: true, quiet: true }); window.__r3dFrames.on = true; window.__rigged && window.__rigged.cost(true); true');
  await sleep(SECONDS * 1000);
  const o = JSON.parse(await ev(`JSON.stringify((() => { const g = window.__r3dFrames; g.on = false; const perf = window.__carnivalPerf ? window.__carnivalPerf({ quiet: true }) : null; const r = window.__rigged; const f = window.__carnivalScene._field; return { gaps: g.gaps, perf: perf && { update: perf.update, render: perf.render }, targets: f ? f.list.length : 0, rigged: r ? { shown: r.shown(), baked: r.baked ? r.baked() : 0, cap: r.cap, cost: r.cost() } : null }; })())`));
  const gaps = o.gaps;
  const result = { profile, arm, crowd: CROWD, cpuThrottle: P.cpu, seconds: SECONDS, frames: gaps.length, frameMs: { median: +quant(gaps, 0.5).toFixed(2), p95: +quant(gaps, 0.95).toFixed(2), max: +Math.max(0, ...gaps).toFixed(2) }, phaserCpuMs: o.perf, targets: o.targets, rigged: o.rigged, errors: errors.slice(0, 6), note: 'headless Chrome on the Mac GPU (Metal) with the CPU slowed for phone, not a phone GPU' };
  writeFileSync(join(OUT, `perf-${tag}-${CROWD}.json`), JSON.stringify(result, null, 1));
  console.log(`${combo} crowd ${CROWD}: targets ${o.targets}; rigged ${JSON.stringify(o.rigged)}; median ${result.frameMs.median} ms p95 ${result.frameMs.p95} ms; ${gaps.length} frames; ${errors.length} errors ${errors.slice(0, 2).join(' | ')}`);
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
