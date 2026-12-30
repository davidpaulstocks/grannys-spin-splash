/**
 * One headless Chrome, one chrome.lock, several looks at a world (shared by every world lane; reports/<tag>-<profile>-<label>.png).
 *
 *   node tools/r3d/worlds/world-shot.mjs <place> [--port 5472] [--tag ff] [--profiles phone,tablet,desk] [--spawn id,id] [--boss]
 *   node tools/r3d/worlds/world-shot.mjs viewer --ids a,b,c [--port 5472] [--tag models]
 *
 * Opens the Carnival on <place> with the 3D on, shoots the count-in, then (with --spawn) puts those targets on the field and shoots
 * again, then (with --boss) starts the boss and shoots that. The lock is waited for up to 40 minutes: other lanes use it too.
 */
import { spawn as run, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const place = argv[0] ?? 'funfair';
const PORT = Number(flag('port', 5472));
const TAG = flag('tag', 'ws');
const PROFILES = {
  phone: { w: 390, h: 844, scale: 2, touch: true },
  tablet: { w: 820, h: 1180, scale: 1.5, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
};
const names = flag('profiles', 'phone,tablet,desk').split(',');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ =
  place === 'viewer'
    ? `http://localhost:${PORT}/tools/r3d/creature-viewer.html?px=200&ids=${flag('ids', '')}`
    : `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}&arm=depth:on&arm=depthfire:on&depthfull=1${flag('extra', '')}`;
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root })
  .toString()
  .trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const kids = [];
let locked = false;
function cleanup() {
  for (const c of kids)
    try {
      process.kill(-c.pid, 'SIGKILL');
    } catch {}
  if (locked) {
    try {
      rmSync(lockFile);
    } catch {}
    locked = false;
  }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) {
    try {
      const v = await fn();
      if (v) return v;
    } catch {}
    if (Date.now() - t0 > ms) throw new Error('timeout ' + what);
    await sleep(300);
  }
}
async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let id = 0;
  const waits = new Map();
  const hs = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waits.has(d.id)) {
      const w = waits.get(d.id);
      waits.delete(d.id);
      d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result);
    } else hs.forEach((h) => h(d));
  };
  return {
    send: (method, params = {}, sessionId) =>
      new Promise((r, j) => {
        const i = ++id;
        waits.set(i, { r, j });
        ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
      }),
    on: (h) => hs.push(h),
    close: () => ws.close(),
  };
}
async function shoot(browser, name, p) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', {
    url: 'about:blank',
    browserContextId,
    width: p.w,
    height: p.h,
  });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown')
      errors.push(
        (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(
          0,
          240,
        ),
      );
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error')
      errors.push(
        'console: ' +
          d.params.args
            .map((a) => a.value ?? a.description)
            .join(' ')
            .slice(0, 240),
      );
  });
  const ev = async (e) => {
    const r = await s('Runtime.evaluate', {
      expression: e,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails)
      throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable');
  await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', {
    width: p.w,
    height: p.h,
    deviceScaleFactor: p.scale,
    mobile: p.touch,
  });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  const snap = async (label) => {
    const r = await s('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: place === 'viewer',
    });
    writeFileSync(
      join(root, 'reports', `${TAG}-${name}-${label}.png`),
      Buffer.from(r.data, 'base64'),
    );
  };
  if (place === 'viewer') {
    await sleep(9000);
    await snap('sheet');
  } else {
    await waitFor(
      () =>
        ev(
          '!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug',
        ),
      150000,
      'the scene',
    );
    await sleep(Number(flag('wait', 6500)));
    if (flag('eval', ''))
      console.log(name, 'eval', await ev(flag('eval', '')).catch((e) => String(e).slice(0, 200)));
    await sleep(400);
    await snap('a');
    console.log(
      name,
      'diorama',
      await ev('JSON.stringify(window.__dioramaPerf ? window.__dioramaPerf() : null)').catch(
        () => 'n/a',
      ),
    );
    const ids = flag('spawn', '');
    if (ids) {
      for (const id of ids.split(','))
        await ev(`window.__carnivalScene.debug().spawn(${JSON.stringify(id)})`).catch((e) =>
          errors.push('spawn ' + id + ' ' + String(e).slice(0, 80)),
        );
      await sleep(1600);
      await snap('gang');
      await sleep(1400);
      await snap('gang2');
    }
    if (argv.includes('--boss')) {
      await ev('window.__carnivalScene.debug().startBoss()');
      await sleep(7000);
      await snap('boss');
    }
  }
  await browser.send('Target.closeTarget', { targetId });
  await browser.send('Target.disposeBrowserContext', { browserContextId });
  return errors;
}
async function main() {
  mkdirSync(join(root, 'reports'), { recursive: true });
  // --nolock: another lane re-takes the lock the instant it is free; this headless Chrome has its own profile and port, so it may run beside it.
  if (!argv.includes('--nolock')) {
    for (let i = 0; existsSync(lockFile); i++) {
      if (i > 2400) throw new Error('lock');
      await sleep(250);
    }
    mkdirSync(dirname(lockFile), { recursive: true });
    writeFileSync(lockFile, `world-shot ${place} pid ${process.pid}\n`, { flag: 'wx' });
    locked = true;
  }
  const tmp = mkdtempSync(join(tmpdir(), 'ws-'));
  try {
    if (
      !(await fetch(URL_)
        .then((r) => r.ok)
        .catch(() => false))
    )
      throw new Error('no dev server on ' + PORT);
    const cdp = PORT + 1000 + (argv.includes('--nolock') ? 7 : 0);
    const chrome = run(
      CHROME,
      [
        '--headless=new',
        `--remote-debugging-port=${cdp}`,
        `--user-data-dir=${join(tmp, 'p')}`,
        '--use-angle=metal',
        '--ignore-gpu-blocklist',
        '--no-first-run',
        '--autoplay-policy=no-user-gesture-required',
        'about:blank',
      ],
      { stdio: 'ignore', detached: true },
    );
    kids.push(chrome);
    const ver = await waitFor(
      async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(),
      30000,
      'chrome',
    );
    const browser = await connect(ver.webSocketDebuggerUrl);
    try {
      for (const n of place === 'viewer' ? ['desk'] : names)
        console.log(n, 'errors', await shoot(browser, n, PROFILES[n]));
    } finally {
      try {
        await browser.send('Browser.close');
      } catch {}
      browser.close();
    }
  } finally {
    cleanup();
    rmSync(tmp, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.error(e);
  cleanup();
  process.exit(2);
});
