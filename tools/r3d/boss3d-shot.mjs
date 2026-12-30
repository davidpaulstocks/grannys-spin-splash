/**
 * Films a villain's fight in headless Chrome (docs/BOSS3D_A_2026-12-30.md): idle, wind-up and throw, a hit, the last blow.
 *
 *   node tools/r3d/boss3d-shot.mjs --place kitchen|workshop [--seq open,enter,idle,throw,hit,laugh,woozy,last]
 *     [--size phone,desk] [--tag name] [--out dir] [--extra '&boss3d=0'] [--block _rig.glb] [--port 5297]
 *
 * Writes <out>/<tag>-<size>-<what>-<nn>.jpg. Its own Chrome profile; takes .claude/chrome.lock and leaves nothing running.
 */
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const positional = argv.filter(
  (a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')),
);
const PORT = Number(flag('port', 5297));
const TAG = flag('tag', 'boss3d');
const PLACE = flag('place', 'kitchen');
const SEQ = flag('seq', 'idle,throw,hit,last').split(',');
const OUT = resolve(root, flag('out', 'reports'));
const CHROME = flag('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const URL_ = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${PLACE}${flag('extra', '')}`;
const WHICH = flag('size', 'phone');
const PROFILES = {
  phone: { w: 390, h: 844, scale: 2, touch: true },
  // The same shape as the phone, twice as large: a film's frames are never sharper than one px a CSS px.
  big: { w: 780, h: 1688, scale: 1, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
};
const names = WHICH.split(',');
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
      } catch {
        /* gone */
      }
    }
  if (locked) {
    try {
      rmSync(lockFile);
    } catch {
      /* gone */
    }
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
    } catch {
      /* retry */
    }
    if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + what);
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
  let film = null;
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    const q = d.params;
    if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(q.type))
      errors.push(
        `console.${q.type}: ${q.args
          .map((a) => a.value ?? a.description ?? '')
          .join(' ')
          .slice(0, 300)}`,
      );
    if (d.method === 'Runtime.exceptionThrown')
      errors.push(
        (q.exceptionDetails.exception?.description ?? q.exceptionDetails.text).slice(0, 300),
      );
    if (d.method === 'Page.screencastFrame') {
      film?.push({ t: q.metadata.timestamp * 1000, data: q.data });
      s('Page.screencastFrameAck', { sessionId: q.sessionId }).catch(() => {});
    }
    if (d.method === 'Fetch.requestPaused')
      void s('Fetch.failRequest', { requestId: q.requestId, errorReason: 'Failed' });
  });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails)
      throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable');
  await s('Page.enable');
  // `--block _rig.glb`: that file never arrives (the fallback to the painted villain).
  if (flag('block', ''))
    await s('Fetch.enable', { patterns: [{ urlPattern: `*${flag('block', '')}*` }] });
  await s('Emulation.setDeviceMetricsOverride', {
    width: p.w,
    height: p.h,
    deviceScaleFactor: p.scale,
    mobile: p.touch,
  });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  const S = 'window.__carnivalScene';
  await waitFor(() => ev(`!!${S} && ${S}.sys.isActive() && !!${S}.debug`), 120000, 'the scene');
  await sleep(Number(flag('settle', 3500)));
  /** Films while `run` runs, then keeps `n` frames spread over the time from its mark on. */
  const take = async (label, n, ms, run) => {
    film = [];
    await s('Page.startScreencast', {
      format: 'jpeg',
      quality: 85,
      maxWidth: p.w * p.scale,
      maxHeight: p.h * p.scale,
    });
    await run?.();
    const from = Date.now();
    await sleep(ms);
    await s('Page.stopScreencast');
    const shots = film;
    film = null;
    for (let i = 0; i < n; i++) {
      const at = from + (i * ms) / Math.max(1, n - 1);
      const best = shots.reduce((a, b) => (Math.abs(b.t - at) < Math.abs(a.t - at) ? b : a));
      writeFileSync(
        join(OUT, `${TAG}-${name}-${label}-${String(i).padStart(2, '0')}.jpg`),
        Buffer.from(best.data, 'base64'),
      );
    }
    console.log(label, shots.length, 'frames', await ev(READ));
  };
  const B = `${S}._boss`;
  const READ = `(()=>{const b=${B},t=b?.target,w=b?.weakNow?.();return JSON.stringify({state:b?.state,hp:b?.hp,x:t?.x|0,y:t?.y|0,size:t?.size|0,pic:t?.image.texture.key,weak:w&&{x:w.x|0,y:w.y|0,r:w.r|0},drawn:window.__creatures3d?.shown?.(),baked:window.__rigged?.baked()})})()`;
  if (SEQ.includes('open')) await take('open', 6, 5000);
  await ev(`${S}.debug().startBoss(); true`);
  if (SEQ.includes('enter')) await take('enter', 6, 2500);
  await waitFor(() => ev(`!!${B} && ${B}.state === "fight"`), 60000, 'the fight');
  // He fights alone, as he does in play (a call to `startBoss` lands him in the middle of a wave).
  await ev(`${B}._h.field.list.forEach((t) => { if (!t.isBoss) t.alive = false; }); true`);
  for (const what of SEQ) {
    if (what === 'idle') await take('idle', 4, 1500);
    if (what === 'throw') {
      await waitFor(() => ev(`${B}.atk.tell > 0`), 40000, 'a wind-up');
      await take('throw', 10, 1800);
    }
    if (what === 'hit') {
      // Between two attacks, when nothing stops him from reeling.
      await waitFor(() => ev(`${B}.atk.tell > 0`), 40000, 'an attack');
      await waitFor(() => ev(`${B}.atk.tell <= 0`), 10000, 'its end');
      await sleep(1250);
    }
    if (what === 'hit') {
      await ev(
        `window.__clips = []; clearInterval(window.__clipT); window.__clipT = setInterval(() => { const c = window.__rigged.villain(), l = window.__clips; if (l.at(-1)?.[0] !== c || ${B}.target.squash > 0.02) l.push([c, Math.round(performance.now()), +${B}.target.squash.toFixed(2)]); }, 8); true`,
      );
      // As a splash of the player's lands (`hurtBoss` only takes his health).
      await take('hit', 10, 1100, () =>
        ev(
          `(() => { const b = ${B}, w = b.weakNow(); ${S}._hits.hitTarget(b.target, 0, w.x, w.y, 0.3, -1, false); return true; })()`,
        ),
      );
      console.log('clips', await ev('JSON.stringify(window.__clips)'));
    }
    if (what === 'laugh') await take('laugh', 4, 900, () => ev(`${B}.dmg.laugh(2500); true`));
    if (what === 'woozy') {
      await ev(`${B}.hp = ${B}.maxHp * 0.3; true`);
      if (process.argv.includes('--trace')) {
        for (let i = 0; i < 40; i++) {
          console.log(
            i / 2,
            await ev(
              `JSON.stringify([window.__rigged.villain(), ${B}?.state, ${B}?.hp, ${B}?.target.image.texture.key, ${B}?.atk.tell | 0, ${S}._st?.mode ?? null])`,
            ),
          );
          await sleep(500);
        }
      }
      await waitFor(() => ev(`window.__rigged.villain() === 'dizzy'`), 40000, 'his daze');
      await take('woozy', 8, 1400);
    }
    if (what === 'last')
      await take('last', 10, 3000, async () => {
        // His patience floor lets nobody finish him in one blow: hit him until he falls.
        for (let i = 0; i < 200 && (await ev(`${B}.state`)) === 'fight'; i++) {
          await ev(`${B}.hp = Math.min(${B}.hp, 0.5); ${S}.debug().hurtBoss(1); true`);
          await sleep(60);
        }
      });
  }
  console.log(name, 'errors', errors);
  await browser.send('Target.closeTarget', { targetId });
  await browser.send('Target.disposeBrowserContext', { browserContextId });
  return errors;
}
async function main() {
  mkdirSync(join(root, 'reports'), { recursive: true });
  for (let i = 0; existsSync(lockFile); i++) {
    if (i > 600) throw new Error('lock');
    await sleep(1000);
  }
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `boss3d-shot pid ${process.pid}\n`, { flag: 'wx' });
  locked = true;
  const tmp = mkdtempSync(join(tmpdir(), 'boss-'));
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
      await waitFor(
        async () => (await fetch(`http://localhost:${PORT}/`)).ok,
        90000,
        'the dev server',
      );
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
      for (const n of names) {
        const e = await shoot(browser, n, PROFILES[n]);
        console.log(n, 'errors', e);
      }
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
