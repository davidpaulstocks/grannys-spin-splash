/**
 * The duel's lunge, seen (package D4): hand-steps a boss fight in headless Chrome to his lunge and shoots it: the gold wind-up, the
 * dive and the landing; a real tap (or click) in the wind-up; and him beaten in the middle of a wind-up and of a dive.
 *   node tools/duel/lunge.mjs <out dir> [place] [phone|desk] [stage] [port] [--acts=land,tap,beaten-wind,beaten-dive]
 * Until D1 and D2 are built, their places in the seam are filled here, in the page only (every throw is answered at once). Prints what each
 * moment leaves on screen. Takes .claude/chrome.lock (tools/freeaim/cdp.mjs).
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openPage, PROFILES, sleep, waitFor, withBrowser } from '../freeaim/cdp.mjs';

const [out, place = 'kitchen', who = 'phone', stage = '2', port = '5493'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const acts = process.argv.find((a) => a.startsWith('--acts='))?.slice(7).split(',') ?? ['land', 'tap', 'beaten-wind', 'beaten-dive'];
const P = PROFILES[who];
mkdirSync(out, { recursive: true });

const INPAGE = `(() => {
  const S = () => window.__carnivalScene; let clock = 0, taken = false;
  const real = performance.now.bind(performance);
  window.__d4 = {
    step(n) { const loop = S().game.loop;
      if (!taken) { loop.sleep(); clock = loop.time + 100; const d0 = Date.now() - clock, p0 = real() - clock; Date.now = () => Math.round(d0 + clock); performance.now = () => p0 + clock; taken = true; }
      for (let i = 0; i < n; i++) { clock += 16.6667; loop.step(clock); } return true; },
    fight() { return this.seam.activeDuel(); },
    now() { const b = S()._boss, f = this.fight(); if (!b) return { state: 'none' }; const s = f?.state;
      return { state: b.state, beat: s?.beat, kind: s?.q?.kind, ms: Math.round(s?.ms ?? 0), len: s?.lenMs, hp: +b.hp.toFixed(1), mode: b._moves.mode, at: [Math.round(b.target.x), Math.round(b.target.y)], size: Math.round(b.target.size), stage: f?.stage, signs: this.signs() }; },
    signs() { return S().children.list.filter((o) => o.visible && o.texture && /^(big-|bc_ring|bh_(?!heart|badge))/.test(o.texture.key)).map((o) => o.texture.key + '@' + Math.round(o.x) + ',' + Math.round(o.y)); },
    until(kind, beat, most) { for (let i = 0; i < most; i++) { this.step(1); const n = this.now(); if (n.beat === beat && n.kind === kind) return n; if (n.state !== 'fight') return n; } return this.now(); },
    at() { const s = S(), t = s._boss.weakNow(), c = s.cameras.main, r = s.game.canvas.getBoundingClientRect(); return { x: r.left + ((t.x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((t.y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; },
  };
  return Promise.all([import('/src/scenes/carnival/duel/duelSeam.ts'), import('/src/scenes/carnival/duel/duelOn.ts'), import('/src/systems/SaveManager.ts'), import('/src/entities/world/mapPlaces.data.ts')]).then(([m, on, sm, map]) => {
    // His stage is the worlds already freed, and one.
    const save = sm.saveManager.load(); save.carnivalFreed = Object.fromEntries(map.MAP_PLACES.filter((p) => p.id !== '${place}').slice(0, ${Number(stage) - 1}).map((p) => [p.id, 3])); sm.saveManager.save(save);
    __d4.seam = m; on.setDuelArm('on');
    m.duelSeam.returns ??= (h, f) => ({ on(e) { if (e.type === 'flight' && e.q.kind === 'throw') f.answer(1000); }, update() { h.boss.atk._attackAt = 1e12; } });
    m.duelSeam.window ??= () => ({});
    return true; });
})()`;

await withBrowser('duel-lunge', Number(port), async (browser) => {
  for (const act of acts) {
    const g = await openPage(browser, P, `http://localhost:${port}/?verb=carnival&place=${place}&seed=1`);
    await sleep(6000);
    // The dev server may still be packing modules on its first page: asked again until it answers.
    await waitFor(() => g.ev(INPAGE), 60000, 'the duel in the page');
    await g.ev('__d4.step(30)');
    await g.ev('window.__carnivalScene.debug().startBoss(); true');
    for (let i = 0; i < 300; i++) { await g.ev('__d4.step(6)'); await sleep(20); if ((await g.ev('__d4.now()')).state === 'fight') break; }
    // `startBoss` cuts the wave short: whoever is left of it would stand in the line of fire (in play he comes to an empty stage).
    await g.ev('for (const t of window.__carnivalScene._boss._h.field.list) if (!t.isBoss) t.alive = false; true');
    const shot = async (n) => { await g.shot(join(out, `${place}-${who}-${act}-${n}.jpg`)); console.log(place, who, act, n, JSON.stringify(await g.ev('__d4.now()'))); };
    const go = async (n) => g.ev(`__d4.step(${n})`);
    const w = await g.ev("__d4.until('lunge', 'windup', 3000)");
    const frames = Math.round((w.len ?? 1200) / 16.67);
    await go(Math.round(frames * 0.25)); if (act !== 'beaten-dive') await shot('1wind25');
    if (act === 'land') {
      await go(Math.round(frames * 0.4)); await shot('2wind65');
      await go(Math.round(frames * 0.28)); await shot('3wind93');
      await g.ev("__d4.until('lunge', 'flight', 60)"); await go(12); await shot('4dive');
      await go(9); await shot('5land'); await go(30); await shot('6after');
    } else if (act === 'tap') {
      const p = await g.ev('__d4.at()');
      if (P.touch) { await g.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await go(3); await g.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await g.s('Input.dispatchMouseEvent', { type: 'mouseMoved', ...p }); await go(2); await g.s('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...p }); await go(3); await g.s('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...p }); }
      let n; for (let i = 0; i < 80; i++) { await go(1); n = await g.ev('__d4.now()'); if (n.beat !== 'windup') break; }
      await shot('2returned'); await go(9); await shot('3reel'); await go(25); await shot('4open');
    } else {
      if (act === 'beaten-wind') await go(Math.round(frames * 0.4));
      else { await g.ev("__d4.until('lunge', 'flight', 200)"); await go(9); await shot('1dive'); }
      await g.ev('(() => { const b = window.__carnivalScene._boss; b.hp = 0.001; const w = b.weakNow(); b.hit(w.x, w.y, 1); return true; })()');
      await go(2); await shot('2beaten'); await go(45); await shot('3later');
    }
    console.log(place, who, act, 'errors', g.errors.length, g.errors.slice(0, 2));
    await g.close();
  }
});
process.exit(0);
