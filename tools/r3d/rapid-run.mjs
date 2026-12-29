/**
 * Rapid-fire check: drives the Garden in headless Chrome over the DevTools protocol (one Chrome at a time,
 * `.claude/chrome.lock`) and measures how fast it throws, how many bombs fly at once, how many splashes a
 * heavy creature and the swinging gnome take, and that the boss still falls.
 *
 *   node tools/r3d/rapid-run.mjs [--rapid 0|1] [--profile phone|desk] [--tag name] [--port 5640]
 * Writes reports/rapid-<tag>-<profile>-r<rapid>.json and pictures.
 */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5640));
const RAPID = flag('rapid', '1');
const TAG = flag('tag', 'run');
const PROFILE = flag('profile', 'desk');
const MODE = flag('mode', 'all');
const MODE2 = flag('hurt', '0') === '1';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden';
const URL_ = `http://localhost:${PORT}/?${BASE}&rapid=${RAPID}`;
const P = { phone: { w: 414, h: 896, scale: 2, touch: true }, desk: { w: 1280, h: 720, scale: 1, touch: false } }[PROFILE];
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const children = [];
let locked = false;
function cleanup() {
  for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch {} }
  if (locked) { try { rmSync(lockFile); } catch {} locked = false; }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) { try { const v = await fn(); if (v) return v; } catch {} if (Date.now() - t0 > ms) throw new Error('timeout ' + what); await sleep(250); }
}
async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const waits = new Map(); const handlers = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); } else handlers.forEach((h) => h(d)); };
  return { send: (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; waits.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); }), on: (h) => handlers.push(h), close: () => ws.close() };
}
const SCREEN = (expr) => `(() => { const s = window.__carnivalScene; const rect = s.game.canvas.getBoundingClientRect(); const m = s.cameras.main.matrix; const p = m.transformPoint(${expr}.x, ${expr}.y, { x: 0, y: 0 }); return { x: rect.left + (p.x / s.scale.width) * rect.width, y: rect.top + (p.y / s.scale.height) * rect.height }; })()`;

async function run(browser) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: P.w, height: P.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300)); });
  const ev = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.scale, mobile: P.touch });
  if (P.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug'), 120000, 'scene');
  await sleep(3500);
  const snap = async (label) => { const r = await s('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(root, 'reports', `rapid-${TAG}-${PROFILE}-r${RAPID}-${label}.png`), Buffer.from(r.data, 'base64')); };
  const tap = async (x, y) => {
    if (P.touch) { await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); await sleep(25); await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const t of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type: t, x, y, button: 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 }); }
  };
  const out = { profile: PROFILE, rapid: RAPID };
  if (MODE === 'swing') {
    // The swinging gnome alone, at the start of play (before wave 1 can wash it away): idle time on the stage, then hurt once and left to see its second go.
    const wave0 = await ev('window.__carnivalScene.debug().state().wave');
    await ev(`window.__carnivalScene.debug().spawn('sp_garden_star')`);
    const t0 = Date.now(); let idle = 0; const ages = []; let tapped = false;
    while (Date.now() - t0 < 45000) {
      const st = await ev(`(() => { const t = window.__carnivalScene._field.list.find((q) => q.def.id === 'sp_garden_star' && q.alive); return t ? { age: +t.m.age.toFixed(2), hits: t.hits, ...${SCREEN('t')} } : null; })()`);
      if (!st) break; idle = Date.now() - t0; ages.push(`${st.age}/${st.hits}`);
      if (idle > 3000 && !tapped && st.hits === 0 && MODE2) { tapped = true; await tap(st.x, st.y); }
      await sleep(400);
    }
    out.swing = { idleMs: idle, waveStart: wave0, waveEnd: await ev('window.__carnivalScene.debug().state().wave'), ages: ages.filter((_, i) => i % 3 === 0) };
    out.errors = errors; return out;
  }
  if (MODE === 'waves') {
    // A keen spammer for 80 s at a creature each 170 ms (led a little): when each wave starts and how the run goes.
    const log = []; let lastWave = -1; const w0 = Date.now(); let aimN = 0;
    while (Date.now() - w0 < 80000) {
      const st = await ev('(() => { const d = window.__carnivalScene.debug().state(); const t = window.__carnivalScene._field.list.filter((q) => q.alive && q.state === \'live\' && !q.isBoss); const q = t[Math.floor(Math.random() * t.length)]; return { wave: d.wave, phase: d.phase, kills: d.kills, gold: d.gold, mode: d.mode, boss: d.boss, locks: d.locks, t: q ? { ...' + SCREEN('q') + ' } : null }; })()');
      if (st.wave !== lastWave) { lastWave = st.wave; log.push({ at: Math.round((Date.now() - w0) / 100) / 10, wave: st.wave, kills: st.kills, gold: st.gold, locks: st.locks }); }
      if (st.t) { await tap(st.t.x, st.t.y); aimN++; }
      await sleep(170);
    }
    const end = await ev('window.__carnivalScene.debug().state()');
    out.waves = { log, end: { kills: end.kills, gold: end.gold, locks: end.locks, boss: end.boss, wave: end.wave }, presses: aimN };
    out.errors = errors; await snap('waves');
    return out;
  }
  // 1. A burst of presses on empty lawn, every 90 ms for 2.4 s: how many throws leave and how many bombs are up at once.
  const shots0 = await ev('window.__carnivalScene.debug().state().shots ?? 0');
  let airMax = 0;
  const rect = await ev('(() => { const r = window.__carnivalScene.game.canvas.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; })()');
  const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < 2400) {
    if (P.touch && MODE === 'flick') { const cx = rect.l + rect.w * 0.5, cy = rect.t + rect.h * 0.84; await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy, id: 1 }] }); for (let k = 1; k <= 3; k++) { await s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + (n % 3 - 1) * 15 * k, y: cy + 25 * k, id: 1 }] }); await sleep(15); } await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else await tap(rect.l + rect.w * (0.3 + 0.4 * ((n % 5) / 4)), rect.t + rect.h * (0.45 + 0.05 * (n % 3)));
    n++;
    const alive = await ev('window.__carnivalScene._fire._bolts.filter((b) => b.alive).length');
    airMax = Math.max(airMax, alive);
    if (n === 12) await snap('burst');
    await sleep(60);
  }
  await sleep(800);
  const shots1 = await ev('window.__carnivalScene.debug().state().shots ?? 0');
  out.burst = { presses: n, throws: shots1 - shots0, perSecond: +((shots1 - shots0) / 2.4).toFixed(2), airMax };
  // 2. A heavy creature (gnome: 4 splashes before, 2 now): throws until it is down, and the splashes taken.
  async function heavy(id, label) {
    await ev(`window.__carnivalScene.debug().spawn('${id}')`);
    const t = Date.now(); let throws = 0; let last = null; let last0 = null; let shot1 = false;
    while (Date.now() - t < 20000) {
      const st = await ev(`(() => { const t = window.__carnivalScene._field.list.find((q) => q.def.id === '${id}' && q.alive); if (!t) return null; return { hits: t.hits, hp: t.hp, max: t.maxHp, sh: t.shield, live: t.state === 'live', x: t.x, y: t.y, ...${SCREEN('t')} }; })()`);
      if (!st) break; last = st;
      const vx = last0 ? (st.x - last0.x) / 0.13 : 0; const vy = last0 ? (st.y - last0.y) / 0.13 : 0; last0 = st;
      if (st.live) { await tap(st.x + vx * 0.3, st.y + vy * 0.3); throws++; }
      if (st.hits === 1 && !shot1) { shot1 = true; await snap('heavy-' + label); }
      await sleep(130);
    }
    return { id, throws, ms: Date.now() - t, last };
  }
  out.gnome = await heavy('gnome', 'gnome');
  out.knight = await heavy('sponge_knight', 'knight');
  // 3a. The swinging gnome left alone: how long it keeps the stage.
  await ev(`window.__carnivalScene.debug().spawn('sp_garden_star')`);
  const id0 = Date.now(); let idleSeen = 0;
  while (Date.now() - id0 < 40000) { const alive = await ev(`window.__carnivalScene._field.list.some((q) => q.def.id === 'sp_garden_star' && q.alive)`); if (!alive) break; idleSeen = Date.now() - id0; await sleep(250); }
  out.swingerIdleMs = idleSeen;
  // 3. The swinging gnome: how long it stays and how many splashes it takes with a tap every 350 ms at it.
  await ev(`window.__carnivalScene.debug().spawn('sp_garden_star')`);
  const sw0 = Date.now(); let swThrows = 0; let swSeen = 0; let swHits = 0; let swMax = 0;
  while (Date.now() - sw0 < 40000) {
    const st = await ev(`(() => { const t = window.__carnivalScene._field.list.find((q) => q.def.id === 'sp_garden_star' && q.alive); if (!t) return null; return { hits: t.hits, max: t.maxHp + t.def.shield, live: t.state === 'live', show: t.m.show ?? 1, age: t.m.age, ...${SCREEN('t')} }; })()`);
    if (!st) break;
    swSeen = Date.now() - sw0; swHits = st.hits; swMax = st.max;
    if (st.live && st.show > 0.6 && swThrows % 1 === 0) { await tap(st.x, st.y); swThrows++; }
    if (swThrows === 3) await snap('swinger');
    await sleep(350);
  }
  out.swinger = { onScreenMs: swSeen, throws: swThrows, hits: swHits, splashesNeeded: swMax, gone: swSeen > 0 };
  // 4. The boss still falls: fire at the weak point for 20 s.
  await ev('window.__carnivalScene.debug().startBoss(); true');
  await waitFor(() => ev('!!window.__carnivalScene._boss'), 60000, 'boss');
  await sleep(5000);
  const hp0 = await ev('window.__carnivalScene._boss?.hp ?? null');
  const b0 = Date.now();
  while (Date.now() - b0 < 14000) {
    const w = await ev(`(() => { const b = window.__carnivalScene._boss; if (!b) return null; const w = b.weakNow(); return ${SCREEN('w')}; })()`);
    if (!w) break; await tap(w.x, w.y); await sleep(220);
  }
  await snap('boss');
  out.boss = { hpBefore: hp0, hpAfter: await ev('window.__carnivalScene._boss?.hp ?? "gone"'), state: await ev('window.__carnivalScene._boss?.state ?? null') };
  out.errors = errors;
  out.onebomb = await ev('window.__onebomb ? window.__onebomb() : null');
  out.rapidHook = await ev('window.__rapid ? window.__rapid() : null');
  await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId });
  return out;
}
async function main() {
  mkdirSync(join(root, 'reports'), { recursive: true });
  for (let i = 0; existsSync(lockFile); i++) { if (i > 900) throw new Error('lock'); await sleep(1000); }
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `rapid-run pid ${process.pid}\n`, { flag: 'wx' }); locked = true;
  const tmp = mkdtempSync(join(tmpdir(), 'rapid-'));
  try {
    const up = await fetch(URL_).then((r) => r.ok).catch(() => false);
    if (!up) {
      const vite = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
      children.push(vite);
      await waitFor(async () => (await fetch(`http://localhost:${PORT}/`)).ok, 90000, 'dev server');
    }
    const cdp = PORT + 1000;
    const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'profile')}`, '--use-angle=metal', '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
    children.push(chrome);
    const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
    const browser = await connect(ver.webSocketDebuggerUrl);
    try {
      const out = await run(browser);
      writeFileSync(join(root, 'reports', `rapid-${TAG}-${PROFILE}${MODE === 'all' ? '' : '-' + MODE}-r${RAPID}.json`), JSON.stringify(out, null, 2));
      console.log(JSON.stringify(out));
    } finally { try { await browser.send('Browser.close'); } catch {} browser.close(); }
  } finally { cleanup(); rmSync(tmp, { recursive: true, force: true }); }
}
main().catch((e) => { console.error(e); cleanup(); process.exit(2); });
