/**
 * Point, click, hit beyond the hit rate (`tools/mousefix/clicker.mjs` measures that), with real CDP mouse events:
 *   node tools/deskclick-probe.mjs <w> <h> [--port N] [--place garden] [--q "&deskclick=0"] [--boss] [--shots DIR]
 * hold: the button held 3 s following a creature, then 2 s up; grass: a click on the empty lawn; drag: does a press on a creature dragged
 * down ever pull the sling; boss: click his weak point every 400 ms, his hit points after each second. `phone`: taps at 414x896.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, waitFor } from './freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const phone = argv[0] === 'phone';
const prof = phone ? PROFILES.phone : { w: Number(argv[0]), h: Number(argv[1]), scale: 1, touch: false };
const dir = flag('shots', ''); if (dir) mkdirSync(dir, { recursive: true });
const port = Number(flag('port', 5843));
const url = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${flag('place', 'garden')}&arm=jeop:off${flag('q', '')}`;
const SETUP = `(() => { const s = window.__carnivalScene, f = s._fire, host = f.host; const t = window.__k = { shots: [], hits: [], pulls: 0 };
  const o = host.onHit.bind(host); host.onHit = (h, ...r) => { t.hits.push([Math.round(performance.now()), h.id, h.kind]); return o(h, ...r); };
  const q = host.onShot.bind(host); host.onShot = (...r) => { t.shots.push(Math.round(performance.now())); return q(...r); };
  const p = host.pull && host.pull.bind(host); if (p) host.pull = (v) => { if (v > 0.15) t.pulls++; return p(v); };
  window.__sc = (x, y) => { const c = s.cameras.main, r = s.game.canvas.getBoundingClientRect(), v = c.worldView; return { x: r.left + ((x - v.x) / v.width) * r.width, y: r.top + ((y - v.y) / v.height) * r.height }; };
  window.__tg = (boss) => { const e = host.assistTargets().filter((e) => !e.t.fixed && !!e.t.boss === !!boss).map((e) => ({ id: e.id, ...(e.seen ?? e.t) })).filter((e) => e.x > 80 && e.x < 1200); return e[0] ? { id: e[0].id, ...window.__sc(e[0].x, e[0].y) } : null; };
  window.__n = () => ({ shots: t.shots.length, hits: t.hits.length, pulls: t.pulls, at: Math.round(performance.now()) }); return true; })()`;
await withBrowser('deskclick', port, async (b) => {
  const pg = await openPage(b, prof, url);
  await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play" && !window.__carnivalScene.state.coldOpenHolds'), 120000, 'play');
  await sleep(1500); await pg.ev(SETUP);
  const m = (type, p, down) => pg.s('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: down ? 1 : 0, clickCount: 1 });
  const n = () => pg.ev('window.__n()');
  const tg = (boss = false) => waitFor(() => pg.ev(`window.__tg(${boss})`), 40000, 'a target');
  const snap = async (name) => { if (dir) await pg.shot(join(dir, `${phone ? 'phone' : prof.w}-${name}.jpg`)); };
  if (phone) {
    for (let i = 0; i < 8; i++) {
      const p = await tg(); await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await sleep(50);
      await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(1400);
    }
    const r = await pg.ev('({ ...window.__k, kind: [...window.__carnivalScene._fire._bolts].map((b) => b.shot?.kind).filter(Boolean), click: [...window.__carnivalScene._fire._bolts].some((b) => b.shot?.click) })');
    await snap('taps'); console.log('phone taps', JSON.stringify(r)); console.log('errors', pg.errors); return pg.close();
  }
  const clicks = Number(flag('clicks', 0));
  if (clicks) {
    let own = 0, other = 0, thrown = 0; const ms = [], miss = [];
    for (let i = 0; i < clicks; i++) {
      const q = await tg(); await m('mouseMoved', q); await sleep(60); const p = (await pg.ev(`(() => { const e = window.__carnivalScene._fire.host.assistTargets().find((e) => e.id === ${q.id}); if (!e) return null; const s = e.seen ?? e.t; return { id: e.id, ...window.__sc(s.x, s.y) }; })()`)) ?? q;
      const c0 = await n(); await m('mouseMoved', p); await m('mousePressed', p, true); await sleep(40); await m('mouseReleased', p); await sleep(900);
      const h = await pg.ev(`window.__k.hits.slice(${c0.hits})`); const c1 = await n(); if (c1.shots > c0.shots) thrown++;
      const mine = h.find((x) => x[1] === p.id); if (mine) { own++; ms.push(mine[0] - c0.at); } else { if (h.length) other++; miss.push([Math.round(p.x), Math.round(p.y), c1.shots - c0.shots, h.length]); } await sleep(300);
    }
    ms.sort((x, y) => x - y); console.log(`clicks ${clicks}: thrown ${thrown}, hit the clicked creature ${own}, only another ${other}, click to hit median ${ms[ms.length >> 1]} ms; misses`, JSON.stringify(miss)); console.log('errors', pg.errors); return pg.close();
  }
  if (argv.includes('--boss')) {
    await pg.ev('window.__carnivalScene.debug().startBoss()'); const p0 = await tg(true); console.log('boss at', p0);
    const hp = 'window.__carnivalScene._boss ? [Math.round(window.__carnivalScene._boss.hp * 10) / 10, window.__carnivalScene._boss.state] : null';
    const t0 = Date.now(); let last = null;
    while (Date.now() - t0 < 60000) { const p = await pg.ev('window.__tg(true)'); if (p) { await m('mouseMoved', p); await m('mousePressed', p, true); await sleep(40); await m('mouseReleased', p); }
      const h = JSON.stringify(await pg.ev(hp)); if (h !== last) console.log(((Date.now() - t0) / 1000).toFixed(1), h); last = h; if (h === 'null') break; await sleep(330); }
    await snap('boss'); console.log('errors', pg.errors); return pg.close();
  }
  let p = await tg(); await m('mouseMoved', p); await sleep(120); await snap('hover');
  let a = await n(); await m('mousePressed', p, true); await sleep(160); await snap('flight'); const t0 = Date.now(); let k = 0;
  while (Date.now() - t0 < 2840) { const q = await pg.ev('window.__tg(false)'); if (q) await m('mouseMoved', (p = q), true); await sleep(60); if (++k === 15) await snap('hold'); }
  await m('mouseReleased', p); let c = await n(); console.log('hold 3 s: throws', c.shots - a.shots, 'hits', c.hits - a.hits, 'pull frames', c.pulls - a.pulls, 'gaps', await pg.ev(`window.__k.shots.slice(${a.shots}).map((v, i, l) => i ? v - l[i - 1] : 0)`));
  await sleep(2000); const d = await n(); console.log('button up 2 s: throws', d.shots - c.shots);
  const g = await pg.ev('(() => { const s = window.__carnivalScene, l = s._field.list, m = s._fire.host.muzzle(); let best = null, far = 0; for (let x = 120; x < 1180; x += 40) for (let y = 150; y < m.y - 130; y += 30) { const d = Math.min(...l.map((t) => Math.hypot(t.x - x, t.y - y) - t.hitRadius), 900); if (d > far) { far = d; best = [x, y]; } } return { far, ...window.__sc(...best) }; })()');
  await m('mouseMoved', g); await sleep(60); a = await n(); await m('mousePressed', g, true); await sleep(50); await m('mouseReleased', g); await sleep(500); await snap('grass'); await sleep(900); c = await n();
  console.log('grass click,', Math.round(g.far), 'px from anything: throws', c.shots - a.shots, 'hits', c.hits - a.hits);
  p = await tg(); await m('mouseMoved', p); a = await n(); await m('mousePressed', p, true); for (let i = 1; i <= 12; i++) { await m('mouseMoved', { x: p.x, y: p.y + i * 9 }, true); await sleep(25); } await snap('drag'); await m('mouseReleased', { x: p.x, y: p.y + 108 }); await sleep(600); c = await n();
  console.log('press on a creature dragged down: throws', c.shots - a.shots, 'pull frames', c.pulls - a.pulls); console.log('errors', pg.errors); await pg.close();
});
