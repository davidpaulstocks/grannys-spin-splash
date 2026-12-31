/** Flight probe: for each blaster, clicks at a mid-field and a far creature (mouse, 414x896) and records, per frame, when the bolt
 *  appears (release), where it is, and when it dies (landing/hit). node tools/freeaim/flight-probe.mjs --tag before --port 5392 */
import { withBrowser, openPage, sleep, waitFor } from './cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5392)); const TAG = flag('tag', 'run');
const GUNS = flag('guns', 'pistol,squirter,splashjr,hydro_blaster').split(',');
const base = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&guns=all`;
const PROF = { w: 414, h: 896, scale: 1, touch: false };
const out = {};
await withBrowser('slowlob-probe', PORT, async (b) => {
  for (const gun of GUNS) {
    const pg = await openPage(b, PROF, base);
    await pg.ev(`(() => { for (const k of Object.keys(localStorage)) { try { const o = JSON.parse(localStorage.getItem(k)); if (o && 'selectedGunId' in o) { o.selectedGunId = ${JSON.stringify(gun)}; localStorage.setItem(k, JSON.stringify(o)); } } catch {} } })()`);
    await pg.s('Page.navigate', { url: base });
    await sleep(1500);
    await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
    await sleep(2500);
    const used = await pg.ev('window.__carnivalScene._gunId');
    await pg.ev(`(() => { const f = window.__carnivalScene._fire; window.__fl = []; const t0 = performance.now(); (function tick() { const t = performance.now() - t0; const a = []; f._bolts.forEach((b, i) => { if (b.alive || b.held) a.push([i, +b.alive, b.held ? 1 : 0, Math.round(b.x), Math.round(b.y), Math.round(b.left), Math.round((b.speed ?? 1) * 100) / 100, b.hits.size]); }); window.__fl.push([Math.round(t), a]); requestAnimationFrame(tick); })(); window.__t0 = t0; })()`);
    const res = [];
    for (const which of ['mid', 'far']) {
      const at = await pg.ev(`(() => { const s = window.__carnivalScene; const hs = s._fire.host.hittables().filter(h => h.kind === 'target'); const mu = s._fire.host.muzzle(); hs.sort((a, b) => Math.hypot(a.x - mu.x, a.y - mu.y) - Math.hypot(b.x - mu.x, b.y - mu.y)); const h = ${which === 'mid'} ? hs[Math.floor(hs.length / 2)] : hs[hs.length - 1]; if (!h) return null; const r = s.game.canvas.getBoundingClientRect(); const p = s.cameras.main.matrix.transformPoint(h.x, h.y, { x: 0, y: 0 }); return { x: r.left + p.x / s.scale.width * r.width, y: r.top + p.y / s.scale.height * r.height, dist: Math.hypot(h.x - mu.x, h.y - mu.y) }; })()`);
      if (!at) { res.push({ which, none: true }); continue; }
      const mark = await pg.ev('Math.round(performance.now() - window.__t0)');
      for (const t of ['mouseMoved', 'mousePressed']) await pg.s('Input.dispatchMouseEvent', { type: t, x: at.x, y: at.y, button: t === 'mouseMoved' ? 'none' : 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
      const pressAt = await pg.ev('Math.round(performance.now() - window.__t0)');
      await sleep(120);
      await pg.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', buttons: 0, clickCount: 1 });
      await sleep(2200);
      res.push({ which, dist: Math.round(at.dist), mark, pressAt });
    }
    const fl = JSON.parse(await pg.ev('JSON.stringify(window.__fl)'));
    out[gun] = { used, res, fl };
    // Summarise: first frame any bolt alive after each press.
    for (const r of res) {
      if (r.none) continue;
      const after = fl.filter(([t]) => t >= r.pressAt - 5);
      const first = after.find(([, a]) => a.some((q) => q[1] === 1));
      const firstHeld = after.find(([, a]) => a.length);
      if (!first) { console.log(gun, r.which, 'no bolt'); continue; }
      const i0 = first[1].find((q) => q[1] === 1)[0];
      let end = null; let tStart = first[0];
      for (const [t, a] of after) { if (t <= first[0]) continue; if (!a.some((q) => q[0] === i0 && q[1] === 1)) { end = t; break; } }
      const hops = []; let path = [];
      for (const [t, a] of after) { if (t < first[0] || (end && t > end + 1)) continue; const q = a.find((x) => x[0] === i0 && x[1] === 1); if (q) path.push([t - tStart, q[3], q[4], q[6], q[7]]); }
      console.log(`${gun}(${used}) ${r.which} dist ${r.dist}: press->bolt ${first[0] - r.pressAt} ms (first held ${firstHeld ? firstHeld[0] - r.pressAt : '-'}), bolt life ${end ? end - tStart : '?'} ms, speed ${path[0]?.[3]}, hits ${path.at(-1)?.[4]}, frames ${path.length}`);
      console.log('  path', JSON.stringify(path.filter((_, i) => i % 3 === 0).slice(0, 12)));
    }
    await pg.close();
  }
});
