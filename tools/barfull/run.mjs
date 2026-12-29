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
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const PORT = Number(flag('port', 5640));
const BARFULL = flag('barfull', '1');
const PLACE = flag('place', 'garden');
const TAG = flag('tag', 'run');
const PROFILE = flag('profile', 'desk');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE =
  'verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden';
const URL_ = `http://localhost:${PORT}/?${BASE}&barfull=${BARFULL}`;
const P = {
  phone: { w: 414, h: 896, scale: 2, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
}[PROFILE];
const common = execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root })
  .toString()
  .trim();
const lockFile = join(dirname(common), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const children = [];
let locked = false;
function cleanup() {
  for (const c of children)
    try {
      process.kill(-c.pid, 'SIGKILL');
    } catch {
      try {
        c.kill('SIGKILL');
      } catch {}
    }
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
    await sleep(250);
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
  const handlers = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waits.has(d.id)) {
      const w = waits.get(d.id);
      waits.delete(d.id);
      d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result);
    } else handlers.forEach((h) => h(d));
  };
  return {
    send: (method, params = {}, sessionId) =>
      new Promise((r, j) => {
        const i = ++id;
        waits.set(i, { r, j });
        ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
      }),
    on: (h) => handlers.push(h),
    close: () => ws.close(),
  };
}
const SCREEN = (expr) =>
  `(() => { const s = window.__carnivalScene; const rect = s.game.canvas.getBoundingClientRect(); const m = s.cameras.main.matrix; const p = m.transformPoint(${expr}.x, ${expr}.y, { x: 0, y: 0 }); return { x: rect.left + (p.x / s.scale.width) * rect.width, y: rect.top + (p.y / s.scale.height) * rect.height }; })()`;

async function run(browser) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', {
    url: 'about:blank',
    browserContextId,
    width: P.w,
    height: P.h,
  });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => {
    if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown')
      errors.push(
        (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(
          0,
          300,
        ),
      );
  });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails)
      throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable');
  await s('Page.enable');
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await browser.send('Target.activateTarget', { targetId });
  await s('Emulation.setDeviceMetricsOverride', {
    width: P.w,
    height: P.h,
    deviceScaleFactor: P.scale,
    mobile: P.touch,
  });
  if (P.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  await waitFor(
    () =>
      ev(
        '!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug',
      ),
    120000,
    'scene',
  );
  await sleep(3500);
  const snap = async (label) => {
    const r = await s('Page.captureScreenshot', { format: 'png' });
    writeFileSync(
      join(root, 'reports', `barfull-${TAG}-${PROFILE}-b${BARFULL}-${label}.png`),
      Buffer.from(r.data, 'base64'),
    );
  };
  const tap = async (x, y) => {
    if (P.touch) {
      await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
      await sleep(25);
      await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      for (const t of ['mousePressed', 'mouseReleased'])
        await s('Input.dispatchMouseEvent', {
          type: t,
          x,
          y,
          button: 'left',
          buttons: t === 'mouseReleased' ? 0 : 1,
          clickCount: 1,
        });
    }
  };
  // A keen player taps a random live creature each 200 ms, for up to 150 s or until the boss is out; logs once a second.
  const log = [];
  const t0 = Date.now();
  let fullAt = null;
  let bossAt = null;
  let spawnedAfterFull = 0;
  let lastTargets = 0;
  let sheet = 0;
  let lastLog = 0;
  let lastSnap = -1e9;
  while (Date.now() - t0 < 150000) {
    const st = await ev(
      "(() => { const sc = window.__carnivalScene; const d = sc.debug().state(); const b = window.__barfullDebug ? window.__barfullDebug() : null; const t = sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer'); const q = t[Math.floor(Math.random() * t.length)]; return { wave: d.wave, phase: d.phase, kills: d.kills, boss: d.boss, locks: d.locks, alive: t.length, progress: b ? b.progress : null, round: b ? b.round : 0, fullMs: b ? b.fullMs : null, t: q ? { ..." +
        SCREEN('q') +
        ' } : null }; })()',
    );
    const now = (Date.now() - t0) / 1000;
    const full = st.fullMs !== null && st.fullMs !== undefined;
    if (full && fullAt === null) {
      fullAt = now;
      await snap('01-full');
      lastSnap = now;
    }
    if (full && st.alive > lastTargets) spawnedAfterFull += st.alive - lastTargets;
    lastTargets = st.alive;
    if (st.boss && bossAt === null) {
      bossAt = now;
      await snap('04-boss');
    }
    if (fullAt !== null && bossAt === null && now - lastSnap > 0.9 && sheet < 3) {
      sheet++;
      lastSnap = now;
      await snap(`0${1 + sheet}-after-full`);
    }
    if (now - lastLog >= 1) {
      lastLog = now;
      log.push({
        t: +now.toFixed(1),
        wave: st.wave,
        phase: st.phase,
        kills: st.kills,
        locks: st.locks,
        alive: st.alive,
        progress: st.progress === null ? null : +st.progress.toFixed(1),
        full,
      });
    }
    if (bossAt !== null && now - bossAt > 2) break;
    if (st.t && !st.boss) await tap(st.t.x, st.t.y);
    await sleep(200);
  }
  const summary = {
    profile: PROFILE,
    barfull: BARFULL,
    place: PLACE,
    fullAt,
    bossAt,
    fullToBossS: fullAt !== null && bossAt !== null ? +(bossAt - fullAt).toFixed(1) : null,
    aliveGrowthAfterFull: spawnedAfterFull,
    errors,
  };
  await browser.send('Target.closeTarget', { targetId });
  await browser.send('Target.disposeBrowserContext', { browserContextId });
  return { summary, log };
}
async function main() {
  mkdirSync(join(root, 'reports'), { recursive: true });
  for (let i = 0; existsSync(lockFile); i++) {
    if (i > 900) throw new Error('lock');
    await sleep(1000);
  }
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `barfull-run pid ${process.pid}\n`, { flag: 'wx' });
  locked = true;
  const tmp = mkdtempSync(join(tmpdir(), 'barfull-'));
  try {
    const up = await fetch(URL_)
      .then((r) => r.ok)
      .catch(() => false);
    if (!up) {
      const vite = spawn(
        process.execPath,
        [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort'],
        { cwd: root, stdio: 'ignore', detached: true },
      );
      children.push(vite);
      await waitFor(async () => (await fetch(`http://localhost:${PORT}/`)).ok, 90000, 'dev server');
    }
    const cdp = PORT + 1000;
    const chrome = spawn(
      CHROME,
      [
        '--headless=new',
        `--remote-debugging-port=${cdp}`,
        `--user-data-dir=${join(tmp, 'profile')}`,
        '--use-angle=metal',
        '--ignore-gpu-blocklist',
        '--no-first-run',
        '--autoplay-policy=no-user-gesture-required',
        'about:blank',
      ],
      { stdio: 'ignore', detached: true },
    );
    children.push(chrome);
    const ver = await waitFor(
      async () => (await fetch(`http://127.0.0.1:${cdp}/json/version`)).json(),
      30000,
      'chrome',
    );
    const browser = await connect(ver.webSocketDebuggerUrl);
    try {
      const out = await run(browser);
      writeFileSync(
        join(root, 'reports', `barfull-${TAG}-${PROFILE}-${PLACE}-b${BARFULL}.json`),
        JSON.stringify(out, null, 2),
      );
      console.log(JSON.stringify(out.summary));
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
