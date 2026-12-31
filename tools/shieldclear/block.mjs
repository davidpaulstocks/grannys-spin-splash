/**
 * A block beside a hit, frame by frame. node tools/shieldclear/block.mjs [phone|desk] [--port 5923] [--old 1: ?blockshow=0].
 * Antarctica: real throws at the villain's guard until one is stopped and one lands. Garden: a throw on his stand and one that hurts.
 * Frames go to reports/shieldclear-<case>-<n>.jpg; prints his health before and after, the blocks played and the sound's level.
 */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'phone';
const PORT = Number(flag('port', 5923)); const OLD = flag('old', '') !== ''; const p = PROFILES[prof];
const KEY = 'grannySpinSplash.save.v1';
const FREED = ['garden', 'kitchen', 'workshop', 'toyshop', 'funfair', 'haunted', 'sea', 'disco', 'wildwest', 'speedboat'];
const AT = [0, 60, 130, 220, 330];
await withBrowser('block', PORT, async (b) => {
  for (const place of ['antarctica', 'garden']) {
    const pg = await openPage(b, p, `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}${OLD ? '&blockshow=0' : ''}`);
    // The guard's shield starts in the fourth world played: a save with ten friends freed.
    if (place === 'antarctica') {
      await pg.ev(`(() => { const s = JSON.parse(localStorage.getItem('${KEY}') || '{}'); s.hasPlayed = true; s.carnivalFreed = Object.fromEntries(${JSON.stringify(FREED)}.map((f) => [f, 3])); delete s.carnivalLineup; localStorage.setItem('${KEY}', JSON.stringify(s)); })()`);
      await pg.ev('window.__carnivalScene = undefined'); await pg.s('Page.reload', {});
      await waitFor(() => pg.ev('!!window.__carnivalScene && window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
    }
    await sleep(3000);
    await pg.ev('window.__carnivalScene.debug().startBoss()');
    await waitFor(() => pg.ev('window.__carnivalScene._boss?.state === "fight"'), 30000, 'fight');
    // He never dies or runs out of patience, and Granny never falls, while the frames are taken.
    await pg.ev(`(() => { const s = window.__carnivalScene, b = s._boss, d = b.dmg; const w = window.__w = { log: [], stop: false };
      const hit = s._hits; const was = hit._hitBoss.bind(hit);
      hit._hitBoss = (...a) => { const h0 = b.hp, up = d.pace.stand.up; was(...a); w.log.push({ kind: b.hp < h0 ? 'hit' : 'block', up, h0, h1: b.hp, x: a[1], y: a[2] }); if (w.want === w.log.at(-1).kind && !(w.guardOnly && w.want === 'block') && !w.got) { w.got = w.log.at(-1); s.game.loop.sleep(); } };
      const def = d.deflect.bind(d); d.deflect = (x, y, o, l) => { const h0 = b.hp; def(x, y, o, l); w.log.push({ kind: 'block', guard: true, h0, h1: b.hp, x, y }); if (w.want === 'block' && !w.got) { w.got = w.log.at(-1); s.game.loop.sleep(); } }; })()`);
    // Antarctica is for the guard's shield alone: no stand of his gets in the way.
    if (place === 'antarctica') await pg.ev('window.__w.guardOnly = true; window.__carnivalScene._boss.dmg.pace.stand._clock._next = 99');
    for (const want of ['block', 'hit']) {
      if (place === 'garden' && want === 'block') await pg.ev('(() => { const c = window.__carnivalScene._boss.dmg.pace.stand; c._clock.left = 6; c._clock._untilMs = 1e9; c._gather(); })()');
      if (place === 'garden' && want === 'hit') await pg.ev('(() => { const c = window.__carnivalScene._boss.dmg.pace.stand; c._clock.left = 0; c._open(); })()');
      await sleep(700);
      await pg.ev(`window.__w.got = null; window.__w.want = '${want}'`);
      const t0 = Date.now(); let got = null; let k = 0;
      while (!got && Date.now() - t0 < 60000) {
        const st = await pg.ev(`(() => { const s = window.__carnivalScene, b = s._boss; if (!b || b.state !== 'fight') return null; b.hp = Math.max(b.hp, b.maxHp * 0.8); const g = b.dmg.guardPlate(); if (${want === 'block' && place === 'antarctica'} && !g) return null; const aim = ${want === 'block'} && g ? g : b.weakNow(); const v = s.cameras.main.worldView, r = s.game.canvas.getBoundingClientRect(); return { x: r.left + (aim.x - v.x) / v.width * r.width, y: r.top + (aim.y - v.y) / v.height * r.height }; })()`);
        if (st) {
          if (p.touch) { await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [st] }); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
          else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type, ...st, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
        }
        for (let i = 0; i < 12 && !got; i++) { await sleep(60); got = await pg.ev('window.__w.got'); }
        k++;
      }
      console.log(place, want, 'throws', k, JSON.stringify(got));
      if (!got) continue;
      // The loop sleeps at the frame of contact: step it by hand so the frames are exact.
      let at = 0;
      for (const [n, ms] of AT.entries()) {
        await pg.ev(`(() => { const g = window.__carnivalScene.game; let t = window.__t ??= performance.now(); for (let d = ${ms - at + (n === 0 ? 17 : 0)}; d > 0; d -= 16.67) { t += 16.67; g.step(t, 16.67); } window.__t = t; })()`);
        at = ms;
        await pg.shot(join(root, 'reports', `shieldclear-${OLD ? 'old' : 'new'}-${prof}-${place}-${want}-${n}.jpg`));
      }
      await pg.ev('window.__t = undefined; window.__carnivalScene.game.loop.wake()');
      await sleep(1200);
    }
    console.log('log', JSON.stringify(await pg.ev('window.__w.log')).slice(0, 900), 'errors', pg.errors);
    await pg.close();
  }
});
