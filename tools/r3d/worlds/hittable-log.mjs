/**
 * Logs every target id on a place's field (state().kinds) over a real wave run (default 50 s), by id and count, and flags any that is not
 * the place's gang, loot, boss or singer. node tools/r3d/worlds/hittable-log.mjs <place> [--port 5472] [--secs 50] [--nolock]
 *
 * (Header of world-shot.mjs, which this shares its Chrome helpers with:)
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
    : `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}&arm=depth:on&arm=depthfire:on&depthfull=1`;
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

const SECS = Number(flag('secs', 50));
async function main() {
  if (!argv.includes('--nolock')) {
    for (let i = 0; existsSync(lockFile); i++) {
      if (i > 2400) throw new Error('lock');
      await sleep(250);
    }
    mkdirSync(dirname(lockFile), { recursive: true });
    writeFileSync(lockFile, `hittable-log ${place} pid ${process.pid}\n`, { flag: 'wx' });
    locked = true;
  }
  const tmp = mkdtempSync(join(tmpdir(), 'hl-'));
  try {
    const cdp = PORT + 1020 + Math.floor(Math.random() * 50);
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
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    const { targetId } = await browser.send('Target.createTarget', {
      url: 'about:blank',
      browserContextId,
      width: 390,
      height: 844,
    });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, q) => browser.send(m, q, sessionId);
    const ev = async (e) =>
      (await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))
        .result.value;
    await s('Runtime.enable');
    await s('Page.enable');
    await s('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await s('Page.navigate', { url: URL_ });
    await waitFor(
      () =>
        ev(
          '!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug',
        ),
      150000,
      'the scene',
    );
    // A press lets the run begin (the first-run hand waits for one), then the waves come by themselves.
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 600 }] });
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    console.log(place, 'state', await ev('JSON.stringify(window.__carnivalScene.debug().state())'));
    const seen = new Map();
    for (let t = 0; t < SECS * 2; t++) {
      const ids = await ev(
        `JSON.stringify((window.__carnivalScene.debug().state().kinds || '').split(',').filter(Boolean).map((k) => k.split(':')[0]))`,
      );
      for (const id of JSON.parse(ids || '[]')) seen.set(id, (seen.get(id) ?? 0) + 1);
      await sleep(500);
    }
    const prefix =
      {
        kitchen: 'gang_k_',
        workshop: 'gang_wk_',
        toyshop: 'gang_toy_',
        funfair: 'gang_ff_',
        office: 'gang_of_',
        cricket: 'gang_cr_',
        car: 'gang_car_',
        train: 'gang_tr_',
        desert: 'gang_de_',
        dino: 'gang_di_',
        beach: 'gang_be_',
        speedboat: 'gang_sb_',
        sea: 'gang_se_',
        castle: 'gang_cs_',
        haunted: 'gang_ha_',
        space: 'gang_sp_',
        ship: 'gang_sh_',
        mountains: 'gang_mt_',
        antarctica: 'gang_an_',
        garden: 'gang_',
      }[place] ?? 'gang_';
    const strays = [...seen.keys()].filter((id) => !id.startsWith(prefix));
    console.log(place, 'hittable ids over', SECS, 's:', JSON.stringify(Object.fromEntries(seen)));
    console.log(place, 'not the place gang:', JSON.stringify(strays));
    await browser.send('Browser.close').catch(() => {});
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
