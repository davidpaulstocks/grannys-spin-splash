/** No-lock headless-Chrome plumbing for the Fable assessment (own profile, own ports). Read-only on the repo. */
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const root = process.cwd();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const children = [];
export function cleanup() {
  for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch { /* gone */ } }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

export async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* retry */ }
    if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + what);
    await sleep(200);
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

/** Runs body(browser) with a Chrome up (own profile, no lock). The dev server must already be up on `port`. */
export async function withBrowser(tag, port, body) {
  const tmp = mkdtempSync(join(tmpdir(), 'fable-' + tag + '-'));
  try {
    await waitFor(async () => (await fetch(`http://localhost:${port}/`)).ok, 90000, 'the dev server on ' + port);
    const cdp = port + 1000 + Math.floor(Math.random() * 50);
    const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'profile')}`, '--use-angle=metal', '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore', detached: true });
    children.push(chrome);
    const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
    const browser = await connect(ver.webSocketDebuggerUrl);
    try { return await body(browser); }
    finally { try { await browser.send('Browser.close'); } catch { /* closed */ } browser.close(); }
  } finally { cleanup(); rmSync(tmp, { recursive: true, force: true }); }
}

export const PROFILES = {
  phone: { w: 414, h: 896, scale: 2, touch: true },
  phone390: { w: 390, h: 844, scale: 2, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
  small: { w: 640, h: 360, scale: 1, touch: false },
};

const STUB = `(() => {
  const t0 = performance.now();
  window.__ev = [];
  const push = (k, a) => window.__ev.push({ t: Math.round(performance.now() - t0), k, a });
  window.PokiSDK = {
    init: () => { push('init'); return Promise.resolve(); },
    gameLoadingFinished: () => push('loadingFinished'),
    gameplayStart: () => push('gameplayStart'),
    gameplayStop: () => push('gameplayStop'),
    commercialBreak: () => { push('commercialBreak'); return Promise.resolve(); },
    rewardedBreak: () => { push('rewardedBreak'); return Promise.resolve(false); },
    movePill: () => {},
    measure: (c, w, a) => push('m', c + '/' + w + '/' + a),
    setDebug: () => {}, enableEventTracking: () => {}, getURLParam: () => '', shareableURL: () => Promise.resolve(''),
  };
  Object.defineProperty(window, 'PokiSDK', { value: window.PokiSDK, writable: false, configurable: false });
})()`;

/** Opens a page for profile p at url (fresh context = fresh save). Does NOT wait for the scene: the caller watches the load. */
export async function openPage(browser, p, url, opts = {}) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  const logs = [];
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 400));
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable'); await s('Page.enable'); await s('Network.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Network.setBlockedURLs', { urls: ['*game-cdn.poki.com*', '*poki-sdk*'] });
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (opts.cpu) await s('Emulation.setCPUThrottlingRate', { rate: opts.cpu });
  await s('Page.addScriptToEvaluateOnNewDocument', { source: STUB });
  if (opts.script) await s('Page.addScriptToEvaluateOnNewDocument', { source: opts.script });
  const t0 = Date.now();
  await s('Page.navigate', { url });
  const shot = async (file, quality = 70) => { const r = await s('Page.captureScreenshot', { format: 'jpeg', quality }); writeFileSync(file, Buffer.from(r.data, 'base64')); };
  const close = async () => { await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId }); };
  return { s, ev, errors, logs, shot, close, t0 };
}
