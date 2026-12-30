/**
 * Looks at a PLAIN build (npm run build, served from dist/, no test links) with one arm of the dealt 3D game forced through the save:
 *
 *   python3 -m http.server 5480 -d dist &   node tools/r3d/ship3d-check.mjs --arm on|off|auto [--port 5480] [--nolock] [--throttle 6]
 *
 * It loads the game once, rewrites `experimentArms.world3d` in the save, reloads, waits, shoots 390x844 (reports/ship3d-<arm>-*.png)
 * and prints the console errors, the canvases, the 3D files fetched and the Poki measure events (Poki's SDK is absent, so measure() is wrapped).
 * --throttle N slows the CPU N times (CDP) to see the frame-rate watch take the 3D away.
 */
import { spawn as run } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const ARM = flag('arm', 'on');
const PORT = Number(flag('port', 5480));
const THROTTLE = Number(flag('throttle', 1));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = `http://localhost:${PORT}/`;
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const kids = [];
let locked = false;
function cleanup() {
  for (const c of kids) try { process.kill(-c.pid, 'SIGKILL'); } catch {}
  if (locked) { try { rmSync(lockFile); } catch {} locked = false; }
}
process.on('exit', cleanup);
async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch {}
    if (Date.now() - t0 > ms) throw new Error('timeout ' + what);
    await sleep(300);
  }
}
async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const waits = new Map(); const hs = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); }
    else hs.forEach((h) => h(d));
  };
  return {
    send: (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; waits.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); }),
    on: (h) => hs.push(h),
    close: () => ws.close(),
  };
}
async function main() {
  mkdirSync(join(root, 'reports'), { recursive: true });
  if (!argv.includes('--nolock')) {
    for (let i = 0; existsSync(lockFile); i++) { if (i > 2400) throw new Error('lock'); await sleep(250); }
    mkdirSync(dirname(lockFile), { recursive: true });
    writeFileSync(lockFile, `ship3d-check pid ${process.pid}\n`, { flag: 'wx' });
    locked = true;
  }
  const tmp = mkdtempSync(join(tmpdir(), 's3d-'));
  const cdp = PORT + 1100 + (argv.includes('--nolock') ? 7 : 0);
  const chrome = run(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${join(tmp, 'p')}`, '--use-angle=metal', '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
  kids.push(chrome);
  const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(), 30000, 'chrome');
  const browser = await connect(ver.webSocketDebuggerUrl);
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: 390, height: 844 });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = []; const files = new Set();
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 240));
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning'))
      errors.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 240));
    if (d.method === 'Network.requestWillBeSent') {
      const u = d.params.request.url;
      if (/backstage|three|\.glb|diorama|r3d|creature|stage/i.test(u)) files.add(u.replace(URL_, ''));
    }
  });
  const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable'); await s('Network.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  await sleep(5000);
  // Force the arm through the save, as a dealt player would hold it.
  const forced = await ev(`(() => { const k = 'grannySpinSplash.save.v1'; const d = JSON.parse(localStorage.getItem(k) || '{}'); d.experimentSeed = d.experimentSeed || 12345; d.experimentArms = { ...(d.experimentArms||{}), world3d: ${JSON.stringify(ARM === 'auto' ? 'on' : ARM)} }; localStorage.setItem(k, JSON.stringify(d)); return d.experimentArms; })()`);
  console.log('save arms', JSON.stringify(forced));
  files.clear();
  if (ARM === 'auto') await s('Emulation.setCPUThrottlingRate', { rate: 1 });
  // Wrap measure by listening to the console is not possible: Poki's SDK is absent, so read the game's own log instead.
  await s('Network.setBlockedURLs', { urls: ['*poki-sdk*'] });
  await s('Page.addScriptToEvaluateOnNewDocument', { source: `window.__m=[]; const ok=()=>Promise.resolve(); window.PokiSDK={init:ok,setDebug(){},gameLoadingFinished(){},gameplayStart(){},gameplayStop(){},measure:(...a)=>{window.__m.push(a.join('/'));},commercialBreak:ok,rewardedBreak:()=>Promise.resolve(false),captureError(){},shareableURL:ok,getURLParam(){return ''},movePill(){}};` });
  if (THROTTLE > 1) await s('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
  await s('Page.navigate', { url: URL_ });
  await sleep(14000);
  const snap = async (label) => writeFileSync(join(root, 'reports', `ship3d-${ARM}${THROTTLE > 1 ? '-throttled' : ''}-${label}.png`), Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await snap('a');
  // Touch the screen once so a first-ever player is in the show; then wait for the 45 s mark.
  await sleep(Number(flag('wait', 20)) * 1000);
  await snap('b');
  console.log('canvases', await ev(`[...document.querySelectorAll('canvas')].map(c => c.width + 'x' + c.height + ' z=' + getComputedStyle(c).zIndex).join(' | ')`));
  console.log('title/ua', await ev('document.title'));
  console.log('3D files fetched', JSON.stringify([...files], null, 1));
  console.log('measure', await ev('JSON.stringify(window.__m||null)'));
  console.log('errors', JSON.stringify(errors, null, 1));
  try { await browser.send('Browser.close'); } catch {}
  browser.close(); cleanup(); rmSync(tmp, { recursive: true, force: true });
}
main().catch((e) => { console.error(e); cleanup(); process.exit(2); });
