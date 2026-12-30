/**
 * Headless-Chrome plumbing for the combat-feel tools. Self-contained (no dependency on tools/freeaim).
 *  - Starts its own vite dev server on a free port from THIS checkout, and stops it by its own pid group.
 *  - Starts its own headless Chrome with its own temp profile, stopped by its own pid group.
 *  - One Chrome at a time across all agents: takes <repo>/.claude/chrome.lock (a lock whose pid is dead is stale and removed);
 *    pass noLock (CF_NOLOCK=1 or --nolock) to skip it, which is safe because the profile and ports are our own.
 */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME_BIN ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const children = [];
let locked = false;
export function cleanup() {
  for (const c of children) { try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch { /* gone */ } } }
  children.length = 0;
  if (locked) { try { rmSync(lockFile); } catch { /* gone */ } locked = false; }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

export async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* retry */ }
    if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + what);
    await sleep(300);
  }
}

export function freePort() {
  return new Promise((res, rej) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); });
}

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };

async function takeLock(tag, noLock) {
  if (noLock) return;
  for (let i = 0; ; i++) {
    if (existsSync(lockFile)) {
      const m = /pid (\d+)/.exec(readFileSync(lockFile, 'utf8'));
      if (m && !alive(Number(m[1]))) { try { rmSync(lockFile); } catch { /* raced */ } }
    }
    try { mkdirSync(dirname(lockFile), { recursive: true }); writeFileSync(lockFile, `${tag} pid ${process.pid}\n`, { flag: 'wx' }); locked = true; return; } catch { /* held */ }
    if (i > 12000) throw new Error('chrome.lock never freed');
    await sleep(150);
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

/**
 * Runs `body(browser, port)` with the lock (unless noLock), a dev server and a Chrome up; everything is torn down after.
 * `port` is the dev server's port; if `portArg` is given and something already answers there, that server is used and left running.
 */
export async function withBrowser(tag, portArg, body, { noLock = process.env.CF_NOLOCK === '1' } = {}) {
  await takeLock(tag, noLock);
  const tmp = mkdtempSync(join(tmpdir(), tag + '-'));
  try {
    let port = portArg ? Number(portArg) : 0;
    const up = port ? await fetch(`http://localhost:${port}/`).then((r) => r.ok).catch(() => false) : false;
    if (!up) {
      port = port || await freePort();
      const vite = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true });
      children.push(vite);
      await waitFor(async () => (await fetch(`http://127.0.0.1:${port}/`)).ok, 120000, 'the dev server');
    }
    const cdp = await freePort();
    const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'profile')}`, '--use-angle=metal', '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
    children.push(chrome);
    const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
    const browser = await connect(ver.webSocketDebuggerUrl);
    try { return await body(browser, port); }
    finally { try { await browser.send('Browser.close'); } catch { /* closed */ } browser.close(); }
  } finally { cleanup(); rmSync(tmp, { recursive: true, force: true }); }
}
