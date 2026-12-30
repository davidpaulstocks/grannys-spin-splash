/**
 * Stage 3D frame sequences: drives the Garden in headless Chrome and tiles frames into sheets.
 *   node tools/r3d/stage-seq.mjs [--tag base] [--port 5391] [--extra "&stage3d=0"] [--profiles phone,tablet,desk] [--scenes aim,pull,boss,spawn]
 * Takes .claude/chrome.lock (shared). Writes reports/stage3d-<tag>-<profile>-<scene>-NN.jpg (frames) and a sheet .jpg.
 */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5391));
const ARMS = flag('arms', `${flag('tag', 'base')}|${flag('extra', '')}`).split(',').map((a) => a.split('|'));
let TAG = 'base'; let EXTRA = '';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const urlFor = () => `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden${EXTRA}`;
const ALL = { phone: { w: 390, h: 844, scale: 2, touch: true }, tablet: { w: 820, h: 1180, scale: 1.5, touch: true }, desk: { w: 1280, h: 720, scale: 1, touch: false } };
const names = flag('profiles', 'phone,tablet,desk').split(',');
const scenes = flag('scenes', 'aim,pull,boss,spawn').split(',');
const N = Number(flag('frames', 12)); const SPAN = Number(flag('span', 2000));
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const children = []; let locked = false;
function cleanup() { for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch {} } if (locked) { try { rmSync(lockFile); } catch {} locked = false; } }
process.on('exit', cleanup); process.on('SIGINT', () => process.exit(130));
async function waitFor(fn, ms, what) { const t0 = Date.now(); for (;;) { try { const v = await fn(); if (v) return v; } catch {} if (Date.now() - t0 > ms) throw new Error('timeout ' + what); await sleep(250); } }
async function connect(url) {
  const ws = new WebSocket(url); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const waits = new Map(); const handlers = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); } else handlers.forEach((h) => h(d)); };
  return { send: (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; waits.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); }), on: (h) => handlers.push(h), close: () => ws.close() };
}
const out = (n) => join(root, 'reports', n);
async function run(browser, name, p) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300)); });
  const ev = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: urlFor() });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug'), 120000, 'scene');
  await sleep(2500);
  if (flag('eval', '')) console.log('eval', await ev(flag('eval', '')));
  const frames = async (scene, act) => {
    const files = []; const eyes = []; const t0 = Date.now();
    for (let i = 0; i < N; i++) {
      const due = t0 + (i * SPAN) / (N - 1);
      if (act) await act(i, Date.now() - t0);
      eyes.push(await ev('(()=>{const c=window.__diorama?._layer?.camera; return c?[c.position.x,c.position.y,c.position.z]:null})()'));
      const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
      const f = out(`stage3d-${TAG}-${name}-${scene}-${String(i).padStart(2, '0')}.jpg`);
      writeFileSync(f, Buffer.from(r.data, 'base64')); files.push(f);
      const wait = due - Date.now(); if (wait > 0) await sleep(wait);
    }
    sheet(files, out(`stage3d-${TAG}-${name}-${scene}-sheet.jpg`), p);
    const ok = eyes.filter(Boolean); const rng = (i) => ok.length ? +(Math.max(...ok.map((e) => e[i])) - Math.min(...ok.map((e) => e[i]))).toFixed(1) : null;
    console.log(TAG, name, scene, 'eye travel px x/y/z', rng(0), rng(1), rng(2));
  };
  const cx = p.w / 2, ay = p.h * 0.45;
  const move = (x, y) => p.touch ? null : s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  const tstart = (x, y) => s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  const tmove = (x, y) => s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1 }] });
  const tend = () => s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const down = (x, y) => p.touch ? tstart(x, y) : s('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  const drag = (x, y) => p.touch ? tmove(x, y) : s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
  const up = (x, y) => p.touch ? tend() : s('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  for (const sc of scenes) {
    if (sc === 'aim') await frames('aim', async (i) => { const x = p.w * (0.15 + 0.7 * (i / (N - 1))); if (p.touch) { if (i === 0) await tstart(p.w * 0.15, p.h * 0.55); await tmove(x, p.h * 0.55); } else await move(x, ay); });
    if (sc === 'aim' && p.touch) await tend();
    if (sc === 'pull') {
      const ox = cx, oy = p.h * 0.62; await down(ox, oy); await sleep(60);
      await frames('pull', async (i) => { const k = Math.min(1, i / (N * 0.55)); if (i < N * 0.6) await drag(ox + 20 * k, oy + 170 * k * (p.touch ? 0.55 : 0.75)); else if (i === Math.floor(N * 0.6)) await up(ox + 20, oy + 120); });
      await sleep(800);
    }
    if (sc === 'edges' && (await ev('!!window.__stage3d'))) {
      for (const [i, h] of [[0, [0.3, 0, 0]], [1, [-0.3, 0.1, 0]], [2, [0, -0.3, 0.2]], [3, [0.3, 0.3, -0.3]]]) {
        await ev(`window.__stage3d.hold={x:${h[0]},y:${h[1]},dolly:${h[2]}};true`); await sleep(500);
        const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); const f = out(`stage3d-${TAG}-${name}-edges-${i}.jpg`); writeFileSync(f, Buffer.from(r.data, 'base64'));
      }
      await ev('window.__stage3d.hold=null;true');
    }
    if (sc === 'spawn') { await ev(`['bird','balloon','gnome','cat'].forEach((id)=>{try{window.__carnivalScene.debug().spawn(id)}catch(e){}}); true`); await frames('spawn'); }
    if (sc === 'boss') { await ev('window.__carnivalScene.debug().startBoss(); true'); await frames('boss', null); await sleep(500); }
  }
  await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId });
  return errors;
}
function sheet(files, dest, p) {
  const cols = p.w > p.h ? 4 : 6; const th = p.w > p.h ? 360 : 380;
  execSync(['python3', join(root, 'tools/r3d/stage-sheet.py'), dest, cols, th, ...files].map((a) => `"${a}"`).join(' '));
}
async function main() {
  mkdirSync(out(''), { recursive: true });
  for (let i = 0; existsSync(lockFile); i++) { if (i > 30000) throw new Error('lock'); await sleep(60); }
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `stage-seq pid ${process.pid}\n`, { flag: 'wx' }); locked = true;
  const tmp = mkdtempSync(join(tmpdir(), 'stage-'));
  try {
    if (!(await fetch(urlFor()).then((r) => r.ok).catch(() => false))) throw new Error('no dev server on ' + PORT);
    const cdp = PORT + 1000;
    const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'p')}`, '--use-angle=metal', '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
    children.push(chrome);
    const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
    const browser = await connect(ver.webSocketDebuggerUrl);
    try { for (const [t, x] of ARMS) { TAG = t; EXTRA = x; for (const n of names) console.log(t, n, 'errors', await run(browser, n, ALL[n])); } } finally { try { await browser.send('Browser.close'); } catch {} browser.close(); }
  } finally { cleanup(); rmSync(tmp, { recursive: true, force: true }); }
}
main().catch((e) => { console.error(e); cleanup(); process.exit(2); });
