#!/usr/bin/env node
/**
 * Turns the phone, pauses or hides the page in the middle of a fight and at every beat of a win, and checks that the next world still comes, that Poki hears stop and start in turn and that no error is thrown.
 *   node tools/reward-check/turn.mjs --port 5930 [--profile phone|desk] [--do turn|turnback|pause] [--at fight,win800,win2500,arrive,ready,spin,reveal,flight] [--out dir] [--save '{}']
 */
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, root, sleep, waitFor } from '../freeaim/cdp.mjs';
import { openPage, PROFILES } from '../load/cdp.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg('port', 5930)), prof = arg('profile', 'phone'), what = arg('do', 'turn');
const cases = arg('at', 'fight,win800,win2500,arrive,ready,spin,reveal,flight').split(','), out = arg('out', join(root, 'reports', '_turn'));
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const SCENE = 'window.__carnivalScene';
await withBrowser('reward-turn', port, async (browser) => {
  const p = PROFILES[prof];
  for (const at of cases) {
    const page = await openPage(browser, p, `http://localhost:${port}/?verb=carnival${arg('query', '')}`);
    const { ev, s, shot } = page;
    const up = () => waitFor(() => ev(`!!${SCENE}?.debug && ${SCENE}.sys.isActive()`), 180000, 'the scene');
    await up();
    if (arg('save', '')) { await ev(`import('/src/systems/SaveManager.ts').then(({ saveManager: m }) => m.save({ ...m.load(), ...${arg('save', '')} }))`); await sleep(300); await s('Page.reload'); await sleep(1500); await up(); }
    await sleep(3500);
    const size = (w, h) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: p.scale, mobile: p.touch });
    const tap = async (x, y, hold = 50) => {
      if (p.touch) { await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(hold); await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
    };
    const esc = async () => { for (const type of ['keyDown', 'keyUp']) await s('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); };
    await ev(`(() => { const w = (window.__poki2 = []); const P = window.PokiSDK; for (const k of ['gameplayStart', 'gameplayStop']) { const f = P[k]; P[k] = (...a) => { w.push(k === 'gameplayStart' ? '+' : '-'); return f(...a); }; } })()`);
    for (let i = 0; i < 6; i++) { await tap(p.w * 0.5, p.h * 0.3); await sleep(250); }
    await ev(`(() => { const c = ${SCENE}; c._director.phase = 'boss'; c.debug().startBoss(); })()`);
    await waitFor(() => ev(`${SCENE}._boss?.state === 'fight'`), 60000, 'the fight');
    await sleep(900);
    const before = await ev(`${SCENE}._placeId`);
    const act = async () => {
      await shot(join(out, `${at}-0.jpg`), 60);
      const scenes = () => ev(`${SCENE}.scene.manager.getScenes(true).map((x) => x.scene.key).join()`);
      if (what === 'pause') { if (p.touch && at === 'fight') await tap(36, 60, 1200); else await esc(); await sleep(900); console.log('   ', at, 'scenes', await scenes()); await shot(join(out, `${at}-1.jpg`), 60); if (!(await scenes()).includes('Pause')) return; await esc(); await sleep(400); if ((await scenes()).includes('Pause')) console.log('   STILL PAUSED'); }
      else { await size(p.h, p.w); await sleep(700); await shot(join(out, `${at}-1.jpg`), 60); if (what === 'turnback') { await size(p.w, p.h); await sleep(500); } }
      console.log('   ', at, 'then', JSON.stringify(await ev(`({ place: ${SCENE}._placeId, mode: ${SCENE}.state?.mode, boss: ${SCENE}._boss?.state ?? null, dir: ${SCENE}._director?.phase, freed: Object.keys(JSON.parse(localStorage['grannySpinSplash.save.v1'] || '{}').carnivalFreed ?? {}) })`)));
    };
    const blow = () => ev(`(async () => { const c = ${SCENE}; for (let i = 0; i < 600 && ${SCENE}._boss?.state === 'fight'; i++) { const c = ${SCENE}; c._boss.hp = Math.min(c._boss.hp, 0.5); c.debug().hurtBoss(3); await new Promise((r) => setTimeout(r, 20)); } })()`);
    if (at === 'fight') { await act(); await sleep(1500); await shot(join(out, `${at}-2.jpg`), 60); const st = await ev(`${SCENE}._boss?.state ?? null`); if (st !== 'fight') { console.log('    the fight is not on after it:', st); await ev(`(() => { const c = ${SCENE}; if (!c._boss) { c._director.phase = 'boss'; c.debug().startBoss(); } })()`); await waitFor(() => ev(`${SCENE}._boss?.state === 'fight'`), 60000, 'the fight again'); } }
    await blow();
    const t0 = Date.now();
    if (at.startsWith('win')) { await sleep(Math.max(0, Number(at.slice(3)))); await act(); }
    else if (at !== 'fight') {
      const run = `${SCENE}._freed?._p?.card?.earned`;
      const test = { arrive: `${run}?.run?.beat === 'arrive'`, ready: `${run}?.run?.beat === 'ready'`, spin: `${run}?.run?.beat === 'spin'`, reveal: `window.__reveal?.().beat === 'fuse'`, flight: `window.__reveal?.().beat === 'flight'` }[at];
      for (let i = 0; i < 400 && !(await ev(test)); i++) await sleep(30);
      if (at === 'spin') await sleep(500);
      await act();
    }
    let there = null;
    while (Date.now() - t0 < 25000 && !there) { there = await ev(`(() => { const c = ${SCENE}; return c && c._placeId !== '${before}' && c.sys.isActive() && c.state.mode === 'play' && !c.scene.isActive('WheelLaunchScene') ? c._placeId : null; })()`); await sleep(100); }
    const took = Date.now() - t0;
    await sleep(1500);
    for (let i = 0; i < 5; i++) { await tap(what === 'turn' && p.touch ? p.h * 0.5 : p.w * 0.5, what === 'turn' && p.touch ? p.w * 0.3 : p.h * 0.3); await sleep(250); }
    await shot(join(out, `${at}-9.jpg`), 60);
    const poki = (await ev('window.__poki2.join("")')) ?? '';
    const ok = !!there && /^\+?(-\+)*-?$/.test(poki) && page.errors.length === 0;
    console.log(ok ? 'PASS' : 'FAIL', at, 'next world', there, 'after', took, 'ms, poki', poki, 'errors', JSON.stringify(page.errors), JSON.stringify([...new Set(page.logs)].slice(0, 4)));
    await page.close?.().catch?.(() => undefined);
  }
});
