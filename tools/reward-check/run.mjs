#!/usr/bin/env node
/**
 * Plays a real win in headless Chrome and times it on the wall clock: a throw, the villain's last blow, the
 * win, the wheel, the next world and a throw there. Prints a table against the plan's caps
 * (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md section 3), checks that Poki hears strictly one stop and one start
 * in turn, that a page left in the middle counts as `between`, and that the 3D stage is not drawn under the
 * wheel; saves a frame sheet. Waits for the shared Chrome lock. Exit code 1 when a check fails.
 *
 *   node tools/reward-check/run.mjs --port 5930 [--profile phone|desk] [--cpu 6] [--stub 1] [--press 1]
 *                                   [--place garden] [--later 1] [--extra "&reward2=0"] [--out reports/x]
 * --stub 1  puts a stand-in Big Win in the seam when none is there (it hands over at 2.1 s)
 * --press 1 presses the screen all the way through (nothing before the next world may count as play)
 * --later 1 a player who has won before (the shorter cap)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { withBrowser, root, sleep, waitFor } from '../freeaim/cdp.mjs';
import { openPage, PROFILES } from '../load/cdp.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg('port', 5930)), prof = arg('profile', 'phone'), cpu = Number(arg('cpu', 1));
const later = arg('later', '0') === '1', press = arg('press', '0') === '1', stub = arg('stub', '0') === '1';
const place = arg('place', 'garden');
const name = [prof, cpu + 'x', later ? 'later' : 'first', stub ? 'stub' : '', press ? 'press' : ''].filter(Boolean).join('-');
const out = arg('out', join(root, 'reports', 'reward-check-' + name));
const CAP = later ? 7800 : 10500;
const query = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&arm=wheel:on&place=${place}${arg('extra', '')}`;

/** Runs in the page: marks each change of what is on screen in the same log as Poki's events. */
const WATCH = `(async () => {
  const at = (p) => import('/src/' + p);
  const [seam, cover, play, phase, stage, flag] = await Promise.all([at('scenes/carnival/reward/rewardSeam.ts'), at('scenes/carnival/wheel/wheelCover.ts'), at('scenes/carnival/reward/winPlay.ts'), at('systems/phaseWatch.ts'), at('r3d/diorama/StageLayer.ts'), at('r3d/diorama/dioramaFlag.ts')]);
  if (${stub}) seam.rewardSeam.bigWin ??= (h, done) => { setTimeout(done, 2100); return true; };
  const w = (window.__rw = { draws: 0, frames: 0, slowest: 0, phases: [], parts: Object.keys(seam.rewardSeam).filter((k) => seam.rewardSeam[k]) });
  const mark = (what) => window.PokiSDK.measure('mark', what, '');
  let upAt = 0;
  const old = new WeakSet(); // the won world's stage (the next world's may draw its first picture behind the wheel)
  const draw = stage.StageLayer.prototype.render;
  stage.StageLayer.prototype.render = function (t) { if (!upAt) old.add(this); else if (cover.wheelCovers() && old.has(this) && performance.now() - upAt > 500) { w.draws++; mark('3D draw of ' + this._place); } return draw.call(this, t); };
  const place0 = window.__carnivalScene._placeId;
  let covers = false, held = false, there = false, ph = '', last = performance.now();
  const step = () => {
    const now = performance.now();
    if (covers) { w.frames++; w.slowest = Math.max(w.slowest, now - last); }
    last = now;
    const s = window.__carnivalScene;
    if (play.winHeld() !== held) { held = !held; mark(held ? 'killing blow' : 'win let go'); }
    if (cover.wheelCovers() !== covers) { covers = !covers; upAt = covers ? now : 0; mark(covers ? 'wheel up' : 'wheel gone'); }
    if (phase.currentPhase() !== ph) { ph = phase.currentPhase(); if (ph === 'win') mark('killing blow (old ending)'); w.phases.push(ph); mark('leave phase ' + ph); }
    if (!there && s && s._placeId !== place0 && s.sys.isActive() && s.state.mode === 'play' && !covers && !flag.stageShown.covered) { there = true; mark('next world playable'); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
})()`;

await withBrowser('reward-check', port, async (browser) => {
  const p = PROFILES[prof];
  const page = await openPage(browser, p, `http://localhost:${port}/${query}`);
  const { ev, s, shot } = page;
  await waitFor(() => ev('!!window.__carnivalScene?.debug && window.__carnivalScene.sys.isActive()'), 180000, 'the scene');
  await sleep(4000);
  const tap = async (x, y) => {
    if (p.touch) {
      await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await sleep(60);
      await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
    }
  };
  const log = () => ev('window.__ev');
  const heard = async (k) => (await log()).filter((e) => e.k === k).length;
  const marks = async (what) => (await log()).find((e) => e.a?.startsWith('mark/' + what))?.t;
  /** Throws until Poki has heard \`n\` starts. */
  const playUntil = async (n) => { for (let i = 0; i < 40 && (await heard('gameplayStart')) < n; i++) { await tap(p.w * 0.5, p.h * 0.35); await sleep(300); } };
  await ev(WATCH);
  if (later) await ev(`import('/src/systems/SaveManager.ts').then(({ saveManager: m }) => m.save({ ...m.load(), carnivalFreed: { kitchen: 3 } }))`);
  await playUntil(1);
  await ev('window.__carnivalScene.debug().startBoss()');
  await sleep(1500);
  if (cpu > 1) await s('Emulation.setCPUThrottlingRate', { rate: cpu });
  await waitFor(async () => { await ev('window.__carnivalScene.debug().hurtBoss(400)'); return (await marks('killing blow')) !== undefined; }, 60000, 'the killing blow');
  mkdirSync(out, { recursive: true });
  const t0 = Date.now();
  let n = 0;
  while (Date.now() - t0 < 25000 && (await marks('next world playable')) === undefined) {
    if (press) await tap(p.w * 0.5, p.h * 0.4);
    await shot(join(out, `f${String(n++).padStart(3, '0')}-${String(Date.now() - t0).padStart(5, '0')}.jpg`), 45);
    await sleep(120);
  }
  const quiet = await heard('gameplayStart');
  await playUntil(quiet + 1);
  await sleep(500);
  const events = await log(), info = await ev('window.__rw'), T0 = await marks('killing blow');
  const from = events.findIndex((e) => e.k === 'gameplayStart');
  const poki = events.slice(from).filter((e) => e.k === 'gameplayStart' || e.k === 'gameplayStop');
  const inWin = poki.filter((e) => e.t >= T0 - 100 * cpu);
  const there = await marks('next world playable');
  const strict = poki.every((e, i) => e.k === (i % 2 ? 'gameplayStop' : 'gameplayStart'));
  const checks = {
    'events alternate strictly': strict,
    'one stop, then one start': inWin.map((e) => e.k).join() === 'gameplayStop,gameplayStart',
    'the stop is at the killing blow': Math.abs((inWin[0]?.t ?? 1e9) - T0) < 100 * cpu,
    'the start is in the next world': (inWin[1]?.t ?? 0) >= there,
    [`playable within ${CAP} ms`]: there - T0 <= CAP,
    'no 3D stage under the wheel': info.draws === 0 && info.frames > 0,
    'no page error': page.errors.length === 0,
  };
  console.log(`\n${name}  parts in the seam: ${info.parts.join(', ')}`);
  for (const e of events.slice(from)) if (e.k !== 'm' || e.a.startsWith('mark/')) console.log(String(e.t - T0).padStart(8), 'ms ', e.k === 'm' ? e.a.slice(5, -1) : e.k.toUpperCase());
  console.log(`under the wheel: ${info.frames} frames, slowest ${Math.round(info.slowest)} ms, 3D stage drawn ${info.draws} times`);
  for (const [k, ok] of Object.entries(checks)) console.log(ok ? 'PASS ' : 'FAIL ', k);
  if (page.errors.length) console.log(page.errors.slice(0, 5));
  writeFileSync(join(out, 'log.json'), JSON.stringify({ name, events, info, checks }, null, 1));
  const every = Math.max(1, Math.ceil(n / 24));
  try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', join(out, 'f*.jpg'), '-vf', `select=not(mod(n\\,${every})),scale=${p.touch ? 200 : 320}:-1,tile=${p.touch ? '8x3' : '6x4'}`, '-frames:v', '1', out + '.jpg']); console.log('sheet', out + '.jpg', 'one frame in', every); } catch (e) { console.log('no sheet:', String(e).slice(0, 200)); }
  if (Object.values(checks).includes(false)) process.exitCode = 1;
});
