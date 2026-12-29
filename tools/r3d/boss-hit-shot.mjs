/**
 * R3D perf harness: drives the Carnival to the Garden boss in headless Chrome (over the DevTools protocol, no
 * installs: Node 22+ global WebSocket and the Chrome already on this Mac) and measures 20 s of scripted pulls.
 *
 *   node tools/r3d/perf-run.mjs [url] [profile|all] [--arm off|on] [--seconds 20] [--port 5290]
 *
 * url      default http://localhost:<port>/?verb=carnival (a vite dev server is started if nothing answers there;
 *          add &r3d=1 yourself for the on arm). The dev build is needed for the debug hooks.
 * profile  phone-low (414x896, scale 1.25, CPU 6x, touch), phone-mid (414x896, scale 2, 4x), desk (1280x720, 1x), or all.
 * Writes reports/r3d-perf-<profile>-<arm>.json. Takes .claude/chrome.lock (shared by every worktree) and never leaves a Chrome running.
 *
 * NOTE: CPU throttling does not slow the GPU process, so these are CPU and draw-call numbers, not phone fill-rate.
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
const PORT = Number(flag('port', 5290));
const ARM = flag('arm', 'off');
const TAG = flag('tag', 'shot');
const SECONDS = Number(flag('seconds', 20));
const CHROME = flag('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
let URL_ =
  positional.find((p) => /^https?:/.test(p)) ??
  `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden${flag('extra', '')}`;
const WHICH = positional.find((p) => !/^https?:/.test(p)) ?? 'all';

const PROFILES = {
  phone: { w: 414, h: 896, scale: 2, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
};
const names = WHICH === 'all' ? Object.keys(PROFILES) : [WHICH];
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

/** Screen point (CSS px) of a logic point, through the scene camera, as the game's own debug player does it. */
const SCREEN_OF = (expr) => `(() => {
  const s = window.__carnivalScene; const rect = s.game.canvas.getBoundingClientRect();
  const m = s.cameras.main.matrix; const p = m.transformPoint(${expr}.x, ${expr}.y, { x: 0, y: 0 });
  return { x: rect.left + (p.x / s.scale.width) * rect.width, y: rect.top + (p.y / s.scale.height) * rect.height, w: rect.width, h: rect.height, top: rect.top, left: rect.left };
})()`;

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
    if (
      d.sessionId === sessionId &&
      d.method === 'Runtime.consoleAPICalled' &&
      ['error', 'warning'].includes(d.params.type)
    )
      errors.push(
        'console.' +
          d.params.type +
          ': ' +
          d.params.args
            .map((a) => a.value ?? a.description ?? '')
            .join(' ')
            .slice(0, 300),
      );
  });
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
  await s('Emulation.setDeviceMetricsOverride', {
    width: p.w,
    height: p.h,
    deviceScaleFactor: p.scale,
    mobile: p.touch,
  });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: URL_ });
  await waitFor(
    () =>
      ev(
        '!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug',
      ),
    120000,
    'the carnival scene',
  );
  await sleep(2000);
  const wave = flag('mode', 'boss') === 'wave';
  if (!wave) {
    await ev('window.__carnivalScene.debug().startBoss(); true');
    await waitFor(
      () =>
        ev(
          '!!window.__carnivalScene._boss && window.__carnivalScene._boss.state === "fight" && !!window.__jeopDebug',
        ),
      60000,
      'the fight',
    );
  } else await waitFor(() => ev('!!window.__jeopDebug'), 60000, 'jeopardy');
  console.log(
    'dbg2',
    await ev(
      '(()=>{const j=window.__carnivalScene; return typeof window.__jeopDebug.feel + " " + JSON.stringify(window.__jeopDebug.feel())})()',
    ),
  );
  console.log(
    'dbg',
    await ev('typeof window.__bossHit + " " + typeof window.__jeopDebug + " " + location.search'),
    errors,
  );
  const snap = async (label) => {
    const r = await s('Page.captureScreenshot', { format: 'png' });
    writeFileSync(
      join(root, 'reports', `${TAG}-${name}-${label}.png`),
      Buffer.from(r.data, 'base64'),
    );
  };
  if (flag('tex', '0') === '1') {
    const r = await ev(
      "(()=>{const t=window.__carnivalScene.textures.get('bh_fist');const src=t.getSourceImage();const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return JSON.stringify([src.width,src.height,n]);})()",
    );
    console.log('tex', r);
  }
  await sleep(1500);
  await ev('window.__jeopDebug.setHearts(3); window.__jeopDebug.state()');
  if (!wave && flag('windup', '1') === '1') {
    await ev('window.__bossHit.windup(' + (p.w > 800 ? 640 : 207) + ', 220, 1400); true');
    await sleep(500);
    await snap('1-windup');
  }
  if (wave) await ev('window.__jeopDebug.slam(); true');
  else
    console.log(
      'minion',
      await ev('window.__jeopDebug.minion(1.2)'),
      await ev(
        'JSON.stringify(window.__carnivalScene._boss.missiles.filter(m=>m.on).map(m=>({x:m.x|0,y:m.y|0,a:m.aimed,vis:m.img.visible})))',
      ),
      await ev('!!window.__bossHit'),
      await ev('window.__carnivalScene._boss.state'),
    );
  const marks = flag('marks', '150,300,450,600,750,900,1050,1200,1500,1900,2400')
    .split(',')
    .map(Number);
  let t = 0,
    i = 2;
  for (const m of marks) {
    await sleep(m - t);
    t = m;
    if (flag('probe', '0') === '1')
      console.log(
        m,
        await ev(
          "JSON.stringify(window.__carnivalScene.children.list.filter(o=>o.texture&&(o.texture.key==='bh_fist'||o.texture.key==='bh_sleeve')).map(o=>[o.texture.key,o.visible,o.x|0,o.y|0,+o.scaleX.toFixed(3),o.alpha,o.depth]))",
        ),
      );
    await snap(`${String(i++).padStart(2, '0')}-t${m}`);
  }
  console.log(
    name,
    await ev(
      'JSON.stringify(window.__jeopDebug.state()) + JSON.stringify(window.__jeopDebug.feel())',
    ),
  );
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
  writeFileSync(lockFile, `boss-shot pid ${process.pid}\n`, { flag: 'wx' });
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
