#!/usr/bin/env node
/**
 * The PFT gate (docs/PFT_PASS_PLAN_2026-12-24.md, package P9 part b): plays the Carnival with a scripted casual
 * player for 240 s of stepped game time in ONE headless Chrome, at 414x896 with touch and 1280x720 with a
 * mouse, from a fresh save each, and writes reports/pft-gate-<build>.json plus a printed pass/fail against the
 * plan's hold conditions. The player lives in src/dev/pftGatePlayer.ts and runs inside the page (loaded from a
 * dev server so it shares the game's modules); rules in src/dev/pftGateRules.ts.
 *
 *   node tools/pft-gate.mjs [--seconds 240] [--out reports/pft-gate-baseline.json] [--only touch|mouse]
 *                           [--profile casual|child] [--seed 12345] [--port 5199] [--arm hold:on] [--chrome <path>]
 * Exit code 1 when a hold fails. Needs Node 22+ (global WebSocket and fetch). Never touches Poki.
 */

import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => {
  const i = process.argv.indexOf('--' + n);
  return i > 0 ? process.argv[i + 1] : d;
};
const SECONDS = Number(arg('seconds', 240));
const PORT = Number(arg('port', 5199));
const CDP = PORT + 1000;
const PROFILE = arg('profile', 'casual');
const SEED = Number(arg('seed', 12345));
const ONLY = arg('only', '');
const ARM = arg('arm', '');
const CHROME = arg('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const build = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim();
const OUT = resolve(root, arg('out', `reports/pft-gate-${build}.json`));
const CONFIGS = [
  { name: 'phone-touch', w: 414, h: 896, touch: true, mobile: true },
  { name: 'desktop-mouse', w: 1280, h: 720, touch: false, mobile: false },
].filter((c) => !ONLY || c.name.includes(ONLY));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const children = [];
function cleanup() {
  for (const c of children) try { process.kill(-c.pid, 'SIGKILL'); } catch { try { c.kill('SIGKILL'); } catch { /* gone */ } }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));

async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* retry */ }
    if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + what);
    await sleep(300);
  }
}

/** A tiny CDP client over one WebSocket. */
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

async function runConfig(browser, cfg) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: cfg.w, height: cfg.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => browser.send(m, p, sessionId);
  const consoleErrors = [];
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown') consoleErrors.push('exception: ' + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') consoleErrors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  });
  await s('Runtime.enable');
  await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: cfg.w, height: cfg.h, deviceScaleFactor: 1, mobile: cfg.mobile });
  if (cfg.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  // The game's own chance follows the seed too, so a run can be repeated.
  await s('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { let a = ${SEED} >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()` });
  await s('Page.navigate', { url: `http://localhost:${PORT}/?verb=carnival${ARM ? `&arm=${ARM}` : ''}` });
  const evalJs = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await waitFor(() => evalJs('!!window.__carnivalScene && window.__carnivalScene.sys.isActive()'), 120000, 'the carnival scene');
  await sleep(1500);
  await evalJs(`import('/src/dev/pftGatePlayer.ts').then(m => { m.startGate(${JSON.stringify({ profile: PROFILE, touch: cfg.touch, seconds: SECONDS, seed: SEED })}); return true; })`);
  const t0 = Date.now();
  let last = '';
  for (;;) {
    const st = JSON.parse(await evalJs('JSON.stringify({d: window.__pftGateLog.done, n: window.__pftGateLog.ticks.length})'));
    const line = `[${cfg.name}] ${(st.n / 10).toFixed(0)} s of ${SECONDS}`;
    if (line !== last && st.n % 100 === 0) console.log(line, `(wall ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    last = line;
    if (st.d) break;
    await sleep(2000);
  }
  const log = JSON.parse(await evalJs('JSON.stringify(window.__pftGateLog)'));
  if (process.env.GATE_DUMP) console.log('STATE', await evalJs('(()=>{const s=window.__carnivalScene;const c=(o)=>{try{return JSON.stringify(o)}catch(e){return String(e)}};return c(s.debug().state())+" cage="+c(Object.keys(s._cage||{}))+" win="+c(Object.keys(s._win||{}))+" mode="+s.state.mode+" paused="+s.scene.isPaused()+" boss="+!!s._boss})()'));
  writeFileSync(join(tmpdir(), `gate-timeline-${cfg.name}.json`), JSON.stringify(log.ticks.filter((_, i) => i % 10 === 0).map((k) => [k.t, k.place, k.mode, k.loading, k.boss, k.targets, k.wave, k.locks])));
  await browser.send('Target.closeTarget', { targetId });
  await browser.send('Target.disposeBrowserContext', { browserContextId });
  return { log, consoleErrors };
}

/** The phase-time summary of one run from its log. */
async function summarise(cfg, { log, consoleErrors }) {
  const rules = await import(pathToFile('src/dev/pftGateRules.ts'));
  return { cfg, rules, log, consoleErrors };
}
const pathToFile = (p) => 'file://' + join(root, p);

function analyse(cfg, log, consoleErrors, rules) {
  const ev = log.events;
  const first = (w, place) => ev.find((e) => e.what === w && (!place || e.detail === place));
  const places = [...new Set(ev.filter((e) => e.what === 'world').map((e) => e.detail))];
  const worlds = places.map((p, i) => {
    const start = ev.find((e) => e.what === 'world' && e.detail === p);
    const nextStart = ev.find((e) => e.what === 'world' && e.detail !== p && e.t > start.t);
    const starts = ev.filter((e) => e.what === 'boss-start' && e.detail === p);
    const ends = ev.filter((e) => e.what === 'boss-end' && e.detail === p);
    const fights = starts.map((b) => ({ startS: b.t, endS: ends.find((e) => e.t > b.t)?.t ?? null }));
    // Beaten: the place was left after a fight ended (the kills run to the cage and the win card).
    const won = nextStart && fights.length > 0 && fights[fights.length - 1].endS !== null;
    const waves = ev.filter((e) => e.what === 'wave' && e.t >= start.t && (!nextStart || e.t < nextStart.t)).slice(0, 6).map((e) => e.t);
    return {
      place: p, startS: start.t, bossStartS: fights[0]?.startS ?? null,
      bossEndS: won ? fights[fights.length - 1].endS : null,
      bossLengthS: won ? +(fights[fights.length - 1].endS - fights[0].startS).toFixed(1) : null,
      bossFights: fights.length, bossGaveUp: Math.max(0, fights.length - (won ? 1 : 0)),
      leftAtS: nextStart?.t ?? null, waveStartsS: waves,
    };
  });
  const launchers = ev.filter((e) => e.what === 'launcher').map((e) => ({ s: e.t, id: e.detail }));
  const gaps = rules.findGaps(log.ticks, 100).sort((a, b) => b.ms - a.ms);
  const minHearts = Math.min(...log.ticks.map((k) => (k.hearts ?? 99)));
  const w1Lost = ev.some((e) => e.what === 'heart-lost' && e.detail === '0' && worlds[0] && e.t < (worlds[1]?.startS ?? 1e9));
  const report = {
    bossStartS: worlds.filter((w) => w.bossStartS !== null).map((w) => ({ place: w.place, s: w.bossStartS - w.startS })),
    bossLengthS: worlds.filter((w) => w.bossLengthS !== null).map((w) => ({ place: w.place, s: w.bossLengthS })),
    longestGapMs: gaps[0]?.ms ?? 0,
    launchersAtS: launchers,
    knockOutInWorld1: w1Lost,
    errors: [...new Set([...log.errors, ...consoleErrors])],
  };
  return {
    config: cfg.name,
    size: `${cfg.w}x${cfg.h}`,
    input: cfg.touch ? 'touch' : 'mouse',
    profile: PROFILE, seed: SEED, arm: ARM,
    seconds: SECONDS,
    throws: log.throws,
    throwsOnTarget: log.hits,
    worlds,
    firstPadlockS: first('lock')?.t ?? null,
    launchersByTime: launchers,
    heartsMin: minHearts === 99 ? null : minHearts,
    heartsLost: ev.filter((e) => e.what === 'heart-lost').map((e) => e.t),
    longestGaps: gaps.slice(0, 5),
    objectCounts: log.counts,
    bossHpTrail: log.ticks.filter((k, i, a) => k.bossHp !== undefined && k.bossHp !== a[i - 1]?.bossHp).map((k) => ({ t: k.t, hp: +k.bossHp.toFixed(3), lent: !!k.lent })),
    errors: report.errors,
    events: ev,
    trace: log.trace,
    shopLines: log.shopLines,
    holds: rules.holds(report),
  };
}

async function main() {
  mkdirSync(dirname(OUT), { recursive: true });
  // Rules are TypeScript: let a throwaway vite-node-free path load them through esbuild's transform (vite ships esbuild).
  const esbuild = await import(join(root, 'node_modules/esbuild/lib/main.js'));
  const tmp = mkdtempSync(join(tmpdir(), 'pft-gate-'));
  const rulesPath = join(tmp, 'rules.mjs');
  const built = await esbuild.build({ entryPoints: [join(root, 'src/dev/pftGateRules.ts')], bundle: true, format: 'esm', write: false });
  writeFileSync(rulesPath, built.outputFiles[0].contents);
  const rules = await import(rulesPath);

  const vite = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
  children.push(vite);
  await waitFor(async () => (await fetch(`http://localhost:${PORT}/`)).ok, 90000, 'the dev server');
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${join(tmp, 'profile')}`,
    '--js-flags=--max-old-space-size=1024', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', 'about:blank',
  ], { stdio: 'ignore', detached: true });
  children.push(chrome);
  const ver = await waitFor(async () => (await fetch(`http://127.0.0.1:${CDP}/json/version`)).json(), 30000, 'chrome');
  const browser = await connect(ver.webSocketDebuggerUrl);
  const runs = [];
  try {
    for (const cfg of CONFIGS) {
      console.log(`[${cfg.name}] starting`);
      const { log, consoleErrors } = await runConfig(browser, cfg);
      runs.push(analyse(cfg, log, consoleErrors, rules));
      writeFileSync(OUT, JSON.stringify({ build, when: new Date().toISOString(), seconds: SECONDS, profile: PROFILE, seed: SEED, arm: ARM, partial: true, runs }, null, 2) + '\n');
    }
  } finally {
    try { await browser.send('Browser.close'); } catch { /* closed */ }
    browser.close();
    cleanup();
    rmSync(tmp, { recursive: true, force: true });
  }
  const report = { build, when: new Date().toISOString(), seconds: SECONDS, profile: PROFILE, seed: SEED, arm: ARM, runs };
  writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n');
  let failed = false;
  for (const r of runs) {
    console.log(`\n== ${r.config} (${r.size}, ${r.input}) ==`);
    for (const w of r.worlds) console.log(`  ${w.place}: from ${w.startS.toFixed(1)} s, boss ${w.bossStartS === null ? 'not met' : 'met at ' + (w.bossStartS - w.startS).toFixed(1) + ' s'}, ${w.bossLengthS === null ? 'not beaten' : 'beaten in ' + w.bossLengthS + ' s'}`);
    const lend = r.events.filter((e) => e.what === 'lend-start' || e.what === 'lend-end' || e.what === 'boss-beaten' || e.what === 'boss-start');
    if (lend.length) console.log(`  boss/lend: ${lend.map((e) => `${e.what}@${e.t.toFixed(1)}`).join(' ')}`);
    console.log(`  launchers: ${r.launchersByTime.map((l) => `${l.id}@${l.s.toFixed(0)}`).join(' ') || 'none'}; hearts lost at ${r.heartsLost.join(', ') || 'never'}; longest gap ${r.longestGaps[0]?.ms ?? 0} ms`);
    for (const h of r.holds) { console.log(`  ${h.pass ? 'PASS' : 'FAIL'}  ${h.text}  (${h.seen})`); if (!h.pass) failed = true; }
  }
  console.log(`\nwrote ${OUT}\n${failed ? 'GATE: FAIL' : 'GATE: PASS'}`);
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error(e); cleanup(); process.exit(2); });
