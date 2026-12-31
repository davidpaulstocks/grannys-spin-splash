/**
 * The two presses a win waits for (headless Chrome, real time, takes .claude/chrome.lock): the BUY button and the wheel's pull.
 *   node tools/bigwin/waits.mjs <port> <phone|desk> <first|later> <idle|pull|tap|mash|early> <outDir> [query]
 * idle: nothing is touched. pull: BUY tapped 700 ms after it lights, the wheel dragged down, held 500 ms, let go. tap: the same with a
 * tap on the wheel. mash: a tap every 150 ms from the killing blow to 1,500 ms, then nothing. early: one tap at 1,600 ms.
 * Prints the win's own log, each beat of the wheel with its charge, Poki's events, and when the next world could be played.
 */
import { join } from 'node:path';
import { mkdirSync, rmSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';

const [port, prof, which, how, dir, query = ''] = [Number(process.argv[2]), ...process.argv.slice(3)];
const p = PROFILES[prof];
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const WATCH = `(async () => {
  const cover = await import('/src/scenes/carnival/wheel/wheelCover.ts');
  const w = (window.__w = { log: [], win: [] });
  let last = {};
  const see = (k, v) => { if (last[k] !== v) { last[k] = v; w.log.push([k, v, performance.now()]); } };
  const P = window.PokiSDK;
  for (const k of ['gameplayStart', 'gameplayStop', 'commercialBreak']) { const f = P?.[k]; if (f) P[k] = (...a) => { w.log.push(['POKI', k, performance.now()]); return f.apply(P, a); }; }
  const step = () => {
    const c = window.__carnivalScene, e = c?._freed?._p?.card?.earned;
    const l = window.__bigWinDebug?.log() ?? []; if (l.length >= w.win.length) w.win = l.map((x) => ({ ...x }));
    w.earned = e ? { beat: e.revealing ? 'reveal' : e.run?.beat, pulling: e.run?.pulling } : null;
    if (e) { see('wheel', w.earned.beat); if (e.run?.plan) see('charge', e.run.charge); see('self', !!e.run?.byItself); }
    see('place', c?._placeId);
    see('playable', !!c && c.state?.mode === 'play' && !cover.wheelCovers());
    requestAnimationFrame(step);
  };
  step();
})()`;

await withBrowser('waits', port, async (browser) => {
  const { ev, shot, s, errors } = await openPage(browser, p, `http://localhost:${port}/?verb=carnival&place=garden${query}`);
  await sleep(6000);
  if (which === 'later') {
    await ev(`import('/src/systems/SaveManager.ts').then(({ saveManager: m }) => m.save({ ...m.load(), carnivalFreed: { workshop: 3 }, wheelSpins: 1 }))`);
    await s('Page.reload'); await sleep(8000);
  }
  const at = async (kind, x, y) => p.touch
    ? s('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[kind], touchPoints: kind === 'up' ? [] : [{ x, y }] })
    : s('Input.dispatchMouseEvent', { type: { down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' }[kind], x, y, button: 'left', buttons: kind === 'up' ? 0 : 1, clickCount: 1 });
  const tap = async (x, y) => { await at('down', x, y); await sleep(50); await at('up', x, y); };
  await tap(p.w / 2, p.h * 0.3);
  await ev('(()=>{const c=window.__carnivalScene;c._director.phase="boss";c.debug().startBoss()})()');
  await waitFor(() => ev('window.__carnivalScene._boss?.state === "fight"'), 60000, 'the fight');
  await sleep(1200);
  await ev(WATCH);
  await ev(`(async()=>{const c=window.__carnivalScene;for(let i=0;i<400&&c._boss?.state==='fight';i++){c._boss.hp=Math.min(c._boss.hp,0.5);c.debug().hurtBoss(3);await new Promise(r=>setTimeout(r,20))}window.__T=performance.now()})()`);
  const t0 = Date.now();
  const buyAt = p.touch ? [p.w * 0.72, p.h * 0.5] : [p.w * 0.71, p.h * 0.62];
  let bought = false, pulled = false, nextMash = 0, n = 0;
  const clock = () => ev('window.__bigWinDebug.state()?.clock ?? null');
  const name = (tag) => join(dir, `${String(n++).padStart(3, '0')}-${String(Date.now() - t0).padStart(5, '0')}-${tag}.jpg`);
  while (Date.now() - t0 < 26000) {
    const c = await clock(), now = Date.now() - t0;
    if (how === 'mash' && c !== null && c < 1500 && now >= nextMash) { nextMash = now + 150; await tap(p.w * 0.5, p.h * 0.4); }
    if (!bought && ((how === 'early' && c >= 1600) || (['pull', 'tap'].includes(how) && c >= 2500))) { bought = true; await tap(...buyAt); }
    const e = await ev('window.__w.earned');
    if (!pulled && ['pull', 'tap'].includes(how) && e?.beat === 'ready') {
      pulled = true; await sleep(500);
      const [x, y] = [p.w * 0.5, p.h * 0.72];
      if (how === 'tap') await tap(x, y);
      else {
        await at('down', x, y);
        for (let i = 1; i <= 6; i++) { await at('move', x, y + i * 20); await shot(name('pull')); }
        await sleep(300); await at('up', x, y + 120);
      }
    }
    await shot(name(e?.beat ?? 'win'));
    await sleep(how === 'mash' ? 0 : 40);
    if (await ev(`window.__w.log.some((l) => l[0] === 'place' && l[1] !== 'garden') && window.__w.log.filter((l) => l[0] === 'playable').pop()?.[1] === true`)) break;
  }
  for (let i = 0; i < 6; i++) { await sleep(500); await tap(p.w * 0.5, p.h * 0.3); }
  const w = await ev('({ win: window.__w.win, log: window.__w.log, T: window.__T })');
  const T = w.log.find((l) => l[1] === 'gameplayStop')?.[2] ?? w.T;
  console.log(`== ${prof} ${which} ${how}`);
  console.log(w.win.map((l) => `${l.what} ${l.clock}`).join(' | '));
  console.log(w.log.map((l) => `${l[0]}=${l[1]} @${Math.round(l[2] - T)}`).join(' | '));
  console.log('errors', JSON.stringify(errors));
});
