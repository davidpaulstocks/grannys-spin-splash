#!/usr/bin/env node
/**
 * The whole way through, from an empty save (or --save '{json}'): the launch, throws in wave 1, the villain's last blow, the Big Win, the
 * wheel, the reveal, the way in and a throw in the next world, --wins times in a row, with no stand-ins and no arms forced. Prints, per
 * win: the timing, Poki's events, every banner shown, each write of the save that matters, and what was left on screen; saves frames.
 *   node tools/reward-check/flow.mjs --port 5930 [--profile phone|desk] [--cpu 6] [--wins 2] [--press "none|all|400,3500"] [--query "&x=1"] [--save '{}'] [--out dir] [--launch 1]
 * --press a,b,c  presses at those ms after each killing blow. --launch 1: only the launch is filmed (--ms long).
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { withBrowser, root, sleep, waitFor } from '../freeaim/cdp.mjs';
import { openPage, PROFILES } from '../load/cdp.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg('port', 5930)), prof = arg('profile', 'phone'), cpu = Number(arg('cpu', 1)), wins = Number(arg('wins', 2));
const press = arg('press', 'none'), seed = arg('save', ''), launch = arg('launch', '0') === '1', longMs = Number(arg('ms', 6000));
const out = arg('out', join(root, 'reports', '_flow', prof));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const WATCH = `(async () => {
  const at = (p) => import('/src/' + p);
  const [seam, cover, play, phase, flag, sm] = await Promise.all([at('scenes/carnival/reward/rewardSeam.ts'), at('scenes/carnival/wheel/wheelCover.ts'), at('scenes/carnival/reward/winPlay.ts'), at('systems/phaseWatch.ts'), at('r3d/diorama/dioramaFlag.ts'), at('systems/SaveManager.ts')]);
  const w = (window.__fl = { log: [], frames: [] });
  const t0 = performance.now();
  const mark = (k, v) => { w.log.push({ t: performance.now(), k, v }); };
  const pick = (s) => ({ gold: s.carnivalGold, guns: s.unlockedGuns?.length, held: s.selectedGunId, freed: { ...s.carnivalFreed }, stars: { ...s.showStars }, spins: s.wheelSpins, next: s.wheelNext?.id, isGold: s.wheelNext?.gold, cur: s.wheelCurrent, goldWorld: s.wheelGoldWorld, coins: s.vault });
  window.__pick = () => pick(sm.saveManager.load());
  let was = JSON.stringify({ ...pick(sm.saveManager.load()), gold: 0 });
  const save = sm.saveManager.save.bind(sm.saveManager);
  sm.saveManager.save = (s) => { save(s); const p = pick(s); const n = JSON.stringify({ ...p, gold: 0 }); if (n !== was) { was = n; mark('save', p); } };
  let last = {}, lastFrame = performance.now(), lastGold = null;
  const see = (k, v) => { const j = JSON.stringify(v); if (last[k] !== j) { last[k] = j; mark(k, v); } };
  const step = () => {
    const now = performance.now(); if (now - lastFrame > 250) mark('long frame', Math.round(now - lastFrame)); lastFrame = now;
    const c = window.__carnivalScene;
    if (c?.sys?.isActive() && c._built) {
      see('place', c._placeId);
      const h = c._hud, sh = h?._shout; see('banner', sh?.visible && sh.alpha > 0 ? sh.text : '');
      see('mode', c.state.mode); see('boss', c._boss?.state ?? null); see('locks', c._arc?.broken ?? null);
      see('moment', c._freed?.active ? (c._freed.debug?.beat ?? 'on') : null);
      const e = c._freed?._p?.card?.earned; see('wheel', e ? (e.revealing ? 'reveal' : e.open ? 'OLD FLIGHT' : e.run?.beat) : null);
      if (lastGold === null || Math.abs(c.state.gold - lastGold) > 0) { if (c._boss?.beaten || c.state.mode === 'results') mark('gold', c.state.gold); lastGold = c.state.gold; }
      const live = c.state.mode === 'play' && !cover.wheelCovers() && !flag.stageShown.covered; see('playable', live);
    }
    see('reveal', window.__reveal ? (({ beat, way }) => beat + '/' + way)(window.__reveal()) : null);
    see('held', play.winHeld()); see('covers', cover.wheelCovers()); see('phase', phase.currentPhase());
    see('scenes', (window.__carnivalScene?.scene.manager.getScenes(true) ?? []).map((x) => x.scene.key).join());
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  const P = window.PokiSDK; for (const k of ['gameplayStart', 'gameplayStop', 'commercialBreak', 'rewardedBreak']) { const f = P[k]; P[k] = (...a) => { mark('POKI', k); return f(...a); }; }
  const m = P.measure; P.measure = (...a) => { mark('measure', a.join('/')); return m(...a); };
})()`;

await withBrowser('reward-flow', port, async (browser) => {
  const p = PROFILES[prof];
  const page = await openPage(browser, p, `http://localhost:${port}/?verb=carnival${arg('query', '')}`);
  const { ev, s, shot } = page;
  await waitFor(() => ev('!!window.__carnivalScene?.debug && window.__carnivalScene.sys.isActive()'), 180000, 'the scene');
  if (seed) {
    await ev(`import('/src/systems/SaveManager.ts').then(({ saveManager: m }) => m.save({ ...m.load(), ...${seed} }))`);
    await sleep(300);
    await s('Page.reload');
    if (!launch) { await sleep(1500); await waitFor(() => ev('!!window.__carnivalScene?.debug && window.__carnivalScene.sys.isActive()'), 180000, 'the scene'); }
    else await waitFor(() => ev('!!document.body'), 60000, 'the page');
  }
  if (cpu > 1) await s('Emulation.setCPUThrottlingRate', { rate: cpu });
  const tap = async (x, y) => {
    if (p.touch) { await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(50); await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  const log = () => ev('window.__fl.log');
  await waitFor(() => ev(WATCH + '.then(() => true)'), 60000, 'the watcher');
  const name = (tag, n, ms) => join(out, `${tag}-${String(n).padStart(3, '0')}-${String(ms).padStart(5, '0')}.jpg`);
  const film = async (tag, until, ms, presses = []) => {
    const t0 = Date.now(); let n = 0; const due = [...presses];
    while (Date.now() - t0 < ms && !(await until())) {
      if (press === 'all' && tag.startsWith('w')) await tap(p.w * 0.5, p.h * 0.4);
      else if (due.length && Date.now() - t0 >= due[0]) { due.shift(); await tap(p.w * 0.5, p.h * 0.4); }
      await shot(name(tag, n++, Date.now() - t0), 50);
      await sleep(60);
    }
  };
  const sheet = (tag, every = 1) => {
    try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', join(out, tag + '-*.jpg'), '-vf', `select=not(mod(n\\,${every})),scale=${p.touch ? 200 : 320}:-1,tile=${p.touch ? '10x4' : '6x6'}`, '-frames:v', '1', join(out, 'sheet-' + tag + '.jpg')]); } catch (e) { console.log('no sheet', String(e).slice(0, 200)); }
  };
  const print = (from, t0) => { for (const e of from) if (e.k !== 'gold') console.log(String(Math.round(e.t - t0)).padStart(8), e.k.padEnd(10), typeof e.v === 'object' ? JSON.stringify(e.v) : e.v); };
  if (launch) {
    await film('launch', async () => false, longMs); sheet('launch', Math.max(1, Math.round(longMs / 6000)));
    const l = await log(); print(l, l[0]?.t ?? 0);
    console.log('save', JSON.stringify(await ev('window.__pick()')));
  }
  for (let w = 1; !launch && w <= wins; w++) {
    await sleep(1200);
    const start = (await log()).length;
    for (let i = 0; i < 14; i++) { await tap(p.w * (0.25 + 0.5 * ((i * 0.37) % 1)), p.h * (0.2 + 0.2 * ((i * 0.61) % 1))); await sleep(350); }
    await shot(join(out, `play${w}.jpg`), 80);
    await ev('(() => { const c = window.__carnivalScene; c._director.phase = "boss"; const w = Object.values(c).find((v) => v && v._shadow && v._row && v._meter); w?._shadow.end(true); c.debug().startBoss(); })()');
    await waitFor(() => ev('window.__carnivalScene._boss?.state === "fight"'), 60000, 'the fight');
    await sleep(600);
    for (let i = 0; i < 4; i++) { await tap(p.w * 0.5, p.h * 0.25); await sleep(300); }
    await shot(join(out, `fight${w}.jpg`), 80);
    const before = await ev('({ ...window.__pick(), live: window.__carnivalScene.state.gold })');
    const place = before.cur ?? (await ev('window.__carnivalScene._placeId'));
    await ev(`(async () => { const c = window.__carnivalScene; for (let i = 0; i < 400 && c._boss?.state === 'fight'; i++) { c._boss.hp = Math.min(c._boss.hp, 0.5); c.debug().hurtBoss(3); await new Promise((r) => setTimeout(r, 20)); } window.__T = performance.now(); })()`);
    const here = await ev('window.__carnivalScene._placeId');
    await film('w' + w, () => ev(`window.__carnivalScene._placeId !== '${here}' && window.__fl.log.filter((e) => e.k === 'playable').pop()?.v === true`), 30000, press === 'none' || press === 'all' ? [] : press.split(',').map(Number));
    sheet('w' + w, 2);
    await shot(join(out, `arrived${w}.jpg`), 80);
    const after = await ev('({ ...window.__pick(), live: window.__carnivalScene.state.gold })');
    const l = (await log()).slice(start), T0 = l.find((e) => e.k === 'held' && e.v)?.t ?? (await ev('window.__T'));
    console.log(`\n=== win ${w} in ${place}, T = 0 at the killing blow`); print(l, T0);
    const g = l.filter((e) => e.k === 'gold'); console.log('gold counter', g.length ? `${g[0].v} .. ${g.at(-1).v}` : '-');
    console.log('before', JSON.stringify(before)); console.log('after ', JSON.stringify(after));
    for (let i = 0; i < 3; i++) { await tap(p.w * 0.5, p.h * 0.35); await sleep(200); }
    print((await log()).slice(start + l.length), T0);
  }
  console.log('page errors', JSON.stringify(page.errors)); console.log('console', JSON.stringify([...new Set(page.logs)]));
  writeFileSync(join(out, 'log.json'), JSON.stringify(await log()));
});
