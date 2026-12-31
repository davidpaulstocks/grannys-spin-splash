/** Shared headless-Chrome plumbing for the free-aim tools: lock, vite, chrome, a CDP session (no installs; Node 22+ WebSocket). */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const children = [];
let locked = false;
export function cleanup() {
  for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch { /* gone */ } }
  if (locked) { try { rmSync(lockFile); } catch { /* gone */ } locked = false; }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));

export async function waitFor(fn, ms, what) {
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

/** Runs `body(browser, port)` with the lock held, a dev server and a Chrome up; everything is torn down after. */
export async function withBrowser(tag, port, body) {
  for (let i = 0; existsSync(lockFile); i++) { if (i > 12000) throw new Error("lock"); await sleep(150); }
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `${tag} pid ${process.pid}\n`, { flag: 'wx' }); locked = true;
  const tmp = mkdtempSync(join(tmpdir(), tag + '-'));
  try {
    const up = await fetch(`http://localhost:${port}/`).then((r) => r.ok).catch(() => false);
    if (!up) {
      const vite = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
      children.push(vite);
      await waitFor(async () => (await fetch(`http://localhost:${port}/`)).ok, 90000, 'the dev server');
    }
    const cdp = port + 1000;
    const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'profile')}`, `--use-angle=${process.env.ANGLE ?? 'metal'}`, ...(process.env.ANGLE ? ['--enable-unsafe-swiftshader'] : []), '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
    children.push(chrome);
    const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
    const browser = await connect(ver.webSocketDebuggerUrl);
    try { return await body(browser); }
    finally { try { await browser.send('Browser.close'); } catch { /* closed */ } browser.close(); }
  } finally { cleanup(); rmSync(tmp, { recursive: true, force: true }); }
}

export const PROFILES = {
  phone: { w: 414, h: 896, scale: 2, touch: true },
  tablet: { w: 820, h: 1180, scale: 1.5, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
};

/** Opens a page for `p` at `url`, waits for the Carnival, returns helpers. */
export async function openPage(browser, p, url) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300)); });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug'), 120000, 'the carnival scene');
  const shot = async (file) => { const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(file, Buffer.from(r.data, 'base64')); };
  const close = async () => { await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId }); };
  return { s, ev, errors, shot, close };
}
