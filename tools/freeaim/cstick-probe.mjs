/**
 * Cue-vs-landing sweep (option c "stuck on a front creature"): a creature stands near the front on the line; pulls (finger) or cursors (mouse)
 * run past it from 15% to 100%. Per step: the planned landing, which creature the highlight and the lock picked, and where the bomb really came down.
 *   node tools/freeaim/cstick-probe.mjs [phone|desk] --tag before|after [--port 5701] [--url-extra "&aimopt=c"]
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from './cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'desk';
const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5701)); const EXTRA = flag('url-extra', '&aimopt=c');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${EXTRA}`;
const p = PROFILES[prof];
const SETUP = `(() => {
  const s = window.__carnivalScene, host = s._fire.host; const rect = () => s.game.canvas.getBoundingClientRect();
  const orig = { a: host.assistTargets, h: host.hittables };
  window.__c = { land: null, bomb: null, creatures: [],
    screen(x, y) { const r = rect(); const q = s.cameras.main.matrix.transformPoint(x, y, { x: 0, y: 0 }); return { x: r.left + (q.x / s.scale.width) * r.width, y: r.top + (q.y / s.scale.height) * r.height }; },
    set(list) { this.creatures = list; if (!list.length) { host.assistTargets = orig.a; host.hittables = orig.h; return; }
      host.assistTargets = () => list.map((c, i) => ({ id: 900 + i, t: { x: c.x, y: c.y, r: c.r, body: c.r * 1.08, boss: false, prize: false }, seen: { x: c.x, y: c.y } }));
      host.hittables = () => list.map((c, i) => ({ id: 900 + i, kind: 'target', x: c.x, y: c.y, r: c.r, ref: null })); },
    read() { const sch = s._fire.scheme._impl; const pl = (sch._sling ?? sch).lastPlan; const a = window.__aim2Debug ? window.__aim2Debug() : {}; return { land: this.land && { x: this.land.x, y: this.land.y, u: this.land.u, locked: this.land.locked }, power: pl ? pl.power : null, strong: a.strong || [], locks: a.locks || [] }; } };
  const d = window.__depthFireLive(); const ob = d.bend.bind(d); d.bend = (lp, o, l) => { const r = ob(lp, o, l); window.__c.land = d.landing; return r; };
  const ol = d.onLand; d.onLand = (b, f, u) => { window.__c.bomb = { x: Math.round(b.x), y: Math.round(b.y), u }; ol && ol(b, f, u); };
  return true; })()`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('cstick', PORT, async (b) => {
  const pg = await openPage(b, p, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  await pg.ev(SETUP);
  const view = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');return {...view, top: view.top}})()`);
  const m = await pg.ev('window.__carnivalScene._fire.host.muzzle()');
  const span = await pg.ev(`(()=>{const d=window.__depthFireLive();return {...d.place.span}})()`);
  const mouse = (type, pt, extra = {}) => pg.s('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...extra });
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1 })) });
  const scr = (x, y) => pg.ev(`window.__c.screen(${x},${y})`);
  // warm: spend the forgiving first shots with no creatures
  await pg.ev('window.__c.set([])');
  for (let k = 0; k < 4; k++) {
    if (p.touch) { const a = await scr(m.x, m.y + 40), q = await scr(m.x, m.y + 200); await touch('touchStart', [a]); await touch('touchMove', [q]); await sleep(120); await touch('touchEnd', []); }
    else { const q = await scr(m.x, m.y - 250); await mouse('mouseMoved', q, { buttons: 0 }); await sleep(100); await mouse('mousePressed', q); await mouse('mouseReleased', q); }
    await sleep(900);
  }
  // front creature on the straight-up line, 30% of the way up the lawn; a back one near the fence
  const room = m.y - span.backY;
  const front = { x: m.x, y: m.y - room * 0.3, r: 50, name: 'front' };
  const rows = [];
  const steps = [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1.0];
  for (const f of steps) {
    await pg.ev(`window.__c.set(${JSON.stringify([front])})`);
    await pg.ev('window.__c.land = null; window.__c.bomb = null');
    let sample;
    if (p.touch) {
      const a = { x: m.x, y: Math.min(view.bottom - 70, m.y + 40) }; const full = Math.min(view.bottom - 2 - a.y, 520); const L = Math.max(30, full * f);
      const sa = await scr(a.x, a.y), sq = await scr(a.x, a.y + L);
      await touch('touchStart', [sa]);
      for (let i = 1; i <= 4; i++) { await touch('touchMove', [{ x: sa.x + (sq.x - sa.x) * i / 4, y: sa.y + (sq.y - sa.y) * i / 4 }]); await sleep(20); }
      await sleep(160);
      sample = await pg.ev('window.__c.read()');
      await touch('touchEnd', []);
    } else {
      const ty = m.y - (m.y - view.top - 30) * f; const at = await scr(m.x, ty);
      await mouse('mouseMoved', at, { buttons: 0 }); await sleep(160);
      sample = await pg.ev('window.__c.read()');
      await mouse('mousePressed', at); await mouse('mouseReleased', at);
      sample.cursorY = Math.round(ty);
    }
    await sleep(2200);
    sample.bomb = await pg.ev('window.__c.bomb'); sample.f = f;
    if (f === 0.65 || f === 1.0) await pg.shot(join(root, 'reports', `cstick-${TAG}-${prof}-${f}.jpg`));
    rows.push(sample);
  }
  await pg.ev('window.__c.set([])');
  const near = (a, c) => a && a.some(([x, y]) => Math.hypot(x - c.x, y - c.y) < c.r * 1.5);
  console.log(`${prof} ${TAG}: muzzle y=${Math.round(m.y)} fence y=${Math.round(span.backY)} front creature y=${Math.round(front.y)}`);
  for (const r of rows) console.log(` f=${r.f} power=${r.power?.toFixed(2)} land=${r.land ? `${Math.round(r.land.x)},${Math.round(r.land.y)} locked=${r.land.locked}` : '-'} highlightOnFront=${!!near(r.strong, front)} lockIds=${r.locks.join('|')} bomb=${r.bomb ? `${r.bomb.x},${r.bomb.y}` : '-'}`);
  writeFileSync(join(root, 'reports', `cstick-${TAG}-${prof}.json`), JSON.stringify({ view, m, span, front, rows, errors: pg.errors }, null, 1));
  console.log('errors', pg.errors);
  await pg.close();
});
