/**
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
  'phone-low': { w: 414, h: 896, scale: 1.25, cpu: 6, touch: true },
  'phone-mid': { w: 414, h: 896, scale: 2, cpu: 4, touch: true },
  desk: { w: 1280, h: 720, scale: 1, cpu: 1, touch: false },
};
const names = WHICH === 'all' ? Object.keys(PROFILES) : [WHICH];
for (const n of names) if (!PROFILES[n]) { console.error('unknown profile ' + n); process.exit(2); }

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

/** Screen point (CSS px) of a logic point, through the scene camera, as the game's own debug player does it. */
const SCREEN_OF = (expr) => `(() => {
  const s = window.__carnivalScene; const rect = s.game.canvas.getBoundingClientRect();
  const m = s.cameras.main.matrix; const p = m.transformPoint(${expr}.x, ${expr}.y, { x: 0, y: 0 });
  return { x: rect.left + (p.x / s.scale.width) * rect.width, y: rect.top + (p.y / s.scale.height) * rect.height, w: rect.width, h: rect.height, top: rect.top, left: rect.left };
})()`;

const quant = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

async function runProfile(browser, name, p) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 200));
  });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable');
  await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug'), 120000, 'the carnival scene');
  await sleep(2000);
  // Garden boss with full effects: start it and keep it alive for the whole sample.
  await ev('window.__carnivalScene.debug().startBoss(); true');
  await waitFor(() => ev('!!window.__carnivalScene._boss'), 60000, 'the boss');
  await sleep(2500);
  await s('Emulation.setCPUThrottlingRate', { rate: p.cpu });
  await ev(RECORDER);
  await ev('window.__carnivalPerf && window.__carnivalPerf({ quiet: true }); window.__carnivalPerf && window.__carnivalPerf({ reset: true, quiet: true }); true');
  await ev('window.__r3dFrames.on = true; true');
  const t0 = Date.now();
  let pulls = 0;
  const input = (type, x, y) => p.touch
    ? s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })
    : s('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  while (Date.now() - t0 < SECONDS * 1000) {
    // Keep the boss alive so the sample stays in the fight.
    await ev('(() => { const b = window.__carnivalScene._boss; if (b && b.hp < b.maxHp * 0.5) b.hp = b.maxHp; return true; })()');
    const tgt = await ev(`(() => { const b = window.__carnivalScene._boss; const w = b ? b.weakNow() : { x: 360, y: 300 }; return ${SCREEN_OF('w')}; })()`);
    if (p.touch) {
      // A sling: press beside the launcher, drag back away from the target, release.
      const ox = tgt.left + tgt.w * 0.5; const oy = tgt.top + tgt.h * 0.82;
      const dx = tgt.x - ox; const dy = tgt.y - oy; const len = Math.hypot(dx, dy) || 1;
      const px = ox - (dx / len) * 110; const py = oy - (dy / len) * 110;
      await input('touchStart', ox, oy);
      for (let i = 1; i <= 6; i++) { await input('touchMove', ox + ((px - ox) * i) / 6, oy + ((py - oy) * i) / 6); await sleep(30); }
      await input('touchEnd', px, py);
    } else {
      await input('mouseMoved', tgt.x, tgt.y);
      await input('mousePressed', tgt.x, tgt.y);
      await input('mouseReleased', tgt.x, tgt.y);
    }
    pulls++;
    await sleep(250);
  }
  const wall = (Date.now() - t0) / 1000;
  const out = JSON.parse(await ev(`JSON.stringify((() => {
    const g = window.__r3dFrames; g.on = false;
    const heap = performance.memory ? performance.memory.usedJSHeapSize : null;
    const perf = window.__carnivalPerf ? window.__carnivalPerf({ quiet: true }) : null;
    const o = window.__r3dPerf;
    const ov = o ? (typeof o === 'function' ? o() : o) : null;
    return { gaps: g.gaps, heap, perf: perf && { update: perf.update, render: perf.render, frames: perf.frames }, overlay: ov };
  })())`));
  const gaps = out.gaps;
  const pick = (k, ...alts) => { for (const a of [k, ...alts]) if (out.overlay && typeof out.overlay[a] === 'number') return out.overlay[a]; return null; };
  const result = {
    profile: name, arm: ARM, url: URL_, when: new Date().toISOString(),
    viewport: { w: p.w, h: p.h, deviceScale: p.scale, cpuThrottle: p.cpu, touch: p.touch },
    note: 'CPU throttling does not slow the GPU process: CPU and draw-call numbers, not phone fill-rate.',
    seconds: +wall.toFixed(1), pulls, frames: gaps.length,
    frameMs: { median: +quant(gaps, 0.5).toFixed(2), p95: +quant(gaps, 0.95).toFixed(2), max: +Math.max(0, ...gaps).toFixed(2) },
    shareOver33ms: gaps.length ? +(gaps.filter((g) => g > 33).length / gaps.length).toFixed(4) : null,
    jsHeapMB: out.heap === null ? null : +(out.heap / 1048576).toFixed(1),
    phaserCpuMs: out.perf ? { update: out.perf.update?.median ?? null, render: out.perf.render?.median ?? null } : null,
    overlay: out.overlay ? { drawCalls: pick('drawCalls', 'calls'), triangles: pick('triangles', 'tris'), ms: pick('ms', 'overlayMs', 'frameMs'), raw: out.overlay } : null,
    errors,
  };
  await s('Emulation.setCPUThrottlingRate', { rate: 1 });
  await browser.send('Target.closeTarget', { targetId });
  await browser.send('Target.disposeBrowserContext', { browserContextId });
  return result;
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
        console.log(`[${n}] ${ARM} arm, ${SECONDS} s`);
        const r = await runProfile(browser, n, PROFILES[n]);
        const file = join(root, 'reports', `r3d-perf-${n}-${ARM}.json`);
        writeFileSync(file, JSON.stringify(r, null, 2) + '\n');
        console.log(`  median ${r.frameMs.median} ms, p95 ${r.frameMs.p95} ms, over 33 ms ${(100 * (r.shareOver33ms ?? 0)).toFixed(1)}%, heap ${r.jsHeapMB} MB${r.overlay ? `, overlay ${r.overlay.drawCalls} calls ${r.overlay.triangles} tris ${r.overlay.ms} ms` : ''}${r.errors.length ? `, ${r.errors.length} page errors` : ''} -> ${file}`);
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
