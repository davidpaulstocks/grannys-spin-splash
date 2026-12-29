/**
 * Free-aim reach report: drives the Garden with synthetic mouse and touch input in headless Chrome and prints, per input, the
 * highest and deepest landing a player can reach, and how far a creature drags the landing off where the pull says (the sticky zone).
 *   node tools/freeaim/reach-report.mjs [phone|tablet|desk|all] [--tag before|after] [--url-extra "&freeaim=0"] [--port 5391]
 * Takes .claude/chrome.lock (shared by every worktree). Writes reports/freeaim-reach-<tag>.json.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from './cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const which = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--'))) ?? 'all';
const TAG = flag('tag', 'run');
const PORT = Number(flag('port', 5391));
const EXTRA = flag('url-extra', '');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${EXTRA}`;

const HELP = `(() => {
  const s = window.__carnivalScene, f = s._fire, host = f.host;
  const orig = { a: host.assistTargets, h: host.hittables };
  const rect = () => s.game.canvas.getBoundingClientRect();
  window.__fa = {
    screen(x, y) { const r = rect(); const p = s.cameras.main.matrix.transformPoint(x, y, { x: 0, y: 0 }); return { x: r.left + (p.x / s.scale.width) * r.width, y: r.top + (p.y / s.scale.height) * r.height }; },
    logic(x, y) { const r = rect(); const gx = ((x - r.left) / r.width) * s.scale.width, gy = ((y - r.top) / r.height) * s.scale.height; const m = s.cameras.main.matrix; const inv = m.clone().invert(); const p = inv.transformPoint(gx, gy, { x: 0, y: 0 }); return { x: p.x, y: p.y }; },
    muzzle() { return host.muzzle(); },
    setCreatures(list) {
      if (!list) { host.assistTargets = orig.a; host.hittables = orig.h; return; }
      host.assistTargets = () => list.map((c, i) => ({ id: 900 + i, t: { x: c.x, y: c.y, r: c.r ?? 50, body: 54, boss: false, prize: false }, seen: { x: c.x, y: c.y } }));
      host.hittables = () => list.map((c, i) => ({ id: 900 + i, kind: 'target', x: c.x, y: c.y, r: c.r ?? 50, ref: null }));
    },
    async clear() { const d = window.__depthFireLive(); if (!d.__wrapped) { const ob = d.bend.bind(d); d.bend = (lp, o, l) => { const r = ob(lp, o, l); window.__fa.last = d.landing; return r; }; d.__wrapped = true; } this.last = null; },
    read() { const l = this.last; const sch = f.scheme._impl; const pl = (sch._sling ?? sch).lastPlan; return { land: l ? { x: l.x, y: l.y, u: l.u, locked: l.locked } : null, power: pl ? pl.power : null, angle: pl ? pl.angle : null }; },
    state() { const v = window.__v; return v; },
  };
  return true;
})()`;

async function main() {
  if (argv.includes('--summary')) { const { readFileSync } = await import('node:fs'); const o = {}; for (const n of which === 'all' ? Object.keys(PROFILES) : [which]) try { o[n] = JSON.parse(readFileSync(join(root, 'reports', `freeaim-reach-${TAG}-${n}.json`), 'utf8')); } catch { /* none */ } return summarise(o); }
  mkdirSync(join(root, 'reports'), { recursive: true });
  const names = which === 'all' ? Object.keys(PROFILES) : [which];
  const out = {};
  await withBrowser('freeaim-reach', PORT, async (b) => {
    for (const name of names) out[name] = await runProfile(b, name, PROFILES[name]);
  });
  for (const [n, r] of Object.entries(out)) writeFileSync(join(root, 'reports', `freeaim-reach-${TAG}-${n}.json`), JSON.stringify(r, null, 1));
  summarise(out);
}

async function runProfile(b, name, p) {
  const pg = await openPage(b, p, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play mode');
  await sleep(2500);
  const rawEv = pg.ev;
  pg.ev = async (e) => { if (!(await rawEv('!!window.__fa && window.__fa.scene === window.__carnivalScene'))) { await waitFor(() => rawEv('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host)'), 60000, 'scene'); await rawEv(HELP); await rawEv('window.__fa.scene = window.__carnivalScene; true'); } return rawEv(e); };
  await pg.ev('true');
  const view = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');return {...view}})()`);
  const m = await pg.ev('window.__fa.muzzle()');
  const span = await pg.ev(`(()=>{const d=window.__depthFireLive();return {...d.place.span, topY:d.place.topY}})()`);
  // Take the first shot so the "first shot goes dead at a creature" help is past (it is aimed away from nothing).
  await pg.ev('window.__fa.setCreatures([])');
  const dispatchMouse = (type, pt, extra = {}) => pg.s('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...extra });
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1 })) });
  const scr = (x, y) => pg.ev(`window.__fa.screen(${x},${y})`);
  const warm = async () => {
    // Two throws so the opening shots' extra help is spent (forgiving first shots).
    for (let k = 0; k < 4; k++) {
      if (p.touch) { const a = await scr(m.x, m.y + 40); const q = await scr(m.x, m.y + 200); await touch('touchStart', [a]); await touch('touchMove', [q]); await sleep(120); await touch('touchEnd', []); }
      else { const q = await scr(m.x, m.y - 250); await dispatchMouse('mouseMoved', q, { buttons: 0 }); await sleep(100); await dispatchMouse('mousePressed', q); await dispatchMouse('mouseReleased', q); }
      await sleep(900);
    }
  };
  await warm();
  const res = { profile: name, view, muzzle: m, span, mouse: null, finger: null };
  const sample = async (creatures, act) => {
    await pg.ev(`window.__fa.setCreatures(${JSON.stringify(creatures)})`);
    await pg.ev('window.__fa.clear()');
    await act();
    await sleep(110);
    return pg.ev('window.__fa.read()');
  };
  // Creature cases: a mid-lawn one off to the side, a high flier above the fence.
  const reachUp = m.y - view.top;
  const C = {
    mid: { x: Math.min(view.right - 120, m.x + (view.portrait ? 80 : 200)), y: m.y - reachUp * 0.5, r: 50 },
    high: { x: m.x - (view.portrait ? 70 : 150), y: Math.max(view.top + 50, span.backY - 40), r: 50 },
  };
  res.creatures = C;

  if (!p.touch) {
    // MOUSE: grid of cursors; landing against the cursor, clean and with each creature.
    const rows = [];
    const ys = []; for (let y = m.y - 90; y >= view.top + 14; y -= 36) ys.push(Math.round(y));
    const xs = []; for (let x = view.left + 80; x <= view.right - 80; x += 120) xs.push(x);
    for (const y of ys) for (const x of xs) {
      const at = await scr(x, y);
      const cl = await sample([], async () => { await dispatchMouse('mouseMoved', at, { buttons: 0 }); });
      const row = { x, y, clean: cl.land, power: cl.power };
      for (const k of ['mid', 'high']) row[k] = (await sample([C[k]], async () => { await dispatchMouse('mouseMoved', at, { buttons: 0 }); })).land;
      rows.push(row);
    }
    res.mouse = { rows, sweep: {} };
    // Capture radius: a cursor walks away from each creature along 4 directions.
    for (const k of ['mid', 'high']) {
      const dirs = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
      res.mouse.sweep[k] = {};
      for (const [dn, [dx, dy]] of Object.entries(dirs)) {
        const arr = [];
        for (let d = 0; d <= 240; d += 20) {
          const cx = C[k].x + dx * d, cy = C[k].y + dy * d;
          if (cy < view.top + 4 || cy > m.y - 80 || cx < view.left + 4 || cx > view.right - 4) continue;
          const at = await scr(cx, cy);
          const cl = (await sample([], async () => { await dispatchMouse('mouseMoved', at, { buttons: 0 }); })).land;
          const wi = (await sample([C[k]], async () => { await dispatchMouse('mouseMoved', at, { buttons: 0 }); })).land;
          if (cl && wi) arr.push({ d, dev: Math.round(Math.hypot(wi.x - cl.x, wi.y - cl.y)), clean: [Math.round(cl.x), Math.round(cl.y)], withC: [Math.round(wi.x), Math.round(wi.y)], locked: wi.locked });
        }
        res.mouse.sweep[k][dn] = arr;
      }
    }
  } else {
    // FINGER: thumb anchored on the launcher, or higher; drags straight down and sideways, ever longer.
    const anchors = {
      thumbOnLauncher: { x: m.x, y: Math.min(view.bottom - 70, m.y + 40) },
      thumbLow: { x: view.centreX, y: view.bottom - 120 },
      thumbHigh: { x: view.centreX, y: view.top + (view.bottom - view.top) * 0.58 },
    };
    const rows = [];
    for (const [an, a] of Object.entries(anchors)) {
      for (const deg of [-35, 0, 35]) {
        const rad = (deg * Math.PI) / 180;
        const sa = await scr(a.x, a.y);
        await pg.ev('window.__fa.setCreatures([])');
        await touch('touchStart', [sa]);
        let prev = sa;
        for (let L = 30; L <= 760; L += 40) {
          const q = { x: a.x + Math.sin(rad) * L, y: a.y + Math.cos(rad) * L };
          if (q.y > view.bottom - 2 || q.x < view.left + 2 || q.x > view.right - 2) break;
          const sq = await scr(q.x, q.y);
          for (let i = 1; i <= 3; i++) { await touch('touchMove', [{ x: prev.x + (sq.x - prev.x) * i / 3, y: prev.y + (sq.y - prev.y) * i / 3 }]); await sleep(16); }
          prev = sq;
          await sleep(90);
          const row = { an, deg, L };
          for (const [k, cr] of [['clean', []], ['mid', [C.mid]], ['high', [C.high]]]) {
            await pg.ev(`window.__fa.setCreatures(${JSON.stringify(cr)})`);
            await pg.ev('window.__fa.clear()');
            await sleep(90);
            const r = await pg.ev('window.__fa.read()');
            if (k === 'clean') { row.clean = r.land; row.power = r.power; } else row[k] = r.land;
          }
          rows.push(row);
        }
        await pg.ev('window.__fa.setCreatures([])');
        await touch('touchEnd', []); await sleep(900);
      }
    }
    res.finger = { anchors, rows };
  }
  await pg.shot(join(root, 'reports', `freeaim-${TAG}-${name}-end.jpg`));
  res.errors = pg.errors;
  await pg.close();
  return res;
}

function summarise(out) {
  for (const [name, r] of Object.entries(out)) {
    const up = r.muzzle.y - r.view.top;
    console.log(`\n== ${name} ${r.view.width}x${r.view.height} muzzle y=${Math.round(r.muzzle.y)} fence y=${Math.round(r.span.backY)} top=${r.view.top} (room above muzzle ${Math.round(up)})`);
    if (r.mouse) {
      const rows = r.mouse.rows.filter((q) => q.clean);
      const minY = Math.min(...rows.map((q) => q.clean.y));
      const cursorTop = Math.min(...rows.map((q) => q.y));
      console.log(`mouse: cursor reaches y=${cursorTop}; clean landing highest y=${Math.round(minY)} (fence ${Math.round(r.span.backY)})`);
      const gap = rows.map((q) => Math.hypot(q.clean.x - q.x, q.clean.y - q.y));
      console.log(`mouse clean landing vs cursor: mean ${Math.round(gap.reduce((a, b) => a + b, 0) / gap.length)} px, max ${Math.round(Math.max(...gap))} px`);
      for (const k of ['mid', 'high']) {
        const dev = rows.filter((q) => q[k]).map((q) => Math.hypot(q[k].x - q.clean.x, q[k].y - q.clean.y));
        const share = dev.filter((d) => d > 12).length / dev.length;
        console.log(`  creature ${k}: ${(share * 100).toFixed(0)}% of grid cursors displaced >12px, max ${Math.round(Math.max(...dev))} px`);
        for (const [dn, arr] of Object.entries(r.mouse.sweep[k])) {
          const caught = arr.filter((e) => e.dev > 12).map((e) => e.d);
          console.log(`    sweep ${dn}: displaced up to d=${caught.length ? Math.max(...caught) : 0}px from centre (body r=${r.creatures[k].r}); devs ${arr.map((e) => e.dev).join(',')}`);
        }
      }
    }
    if (r.finger) {
      for (const an of Object.keys(r.finger.anchors)) {
        const rows = r.finger.rows.filter((q) => q.an === an && q.clean);
        if (!rows.length) continue;
        const best = rows.reduce((a, b) => (b.clean.y < a.clean.y ? b : a));
        const pmax = Math.max(...rows.map((q) => q.power ?? 0));
        console.log(`finger ${an}: highest clean landing y=${Math.round(best.clean.y)} (fence ${Math.round(r.span.backY)}) at deg ${best.deg} L=${best.L}; max power ${pmax.toFixed(2)}; max depth u ${Math.max(...rows.map((q) => q.clean.u)).toFixed(2)}`);
        for (const k of ['mid', 'high']) {
          const dev = rows.filter((q) => q[k]).map((q) => Math.hypot(q[k].x - q.clean.x, q[k].y - q.clean.y));
          console.log(`   creature ${k}: ${(dev.filter((d) => d > 12).length / dev.length * 100).toFixed(0)}% of pulls displaced >12px, max ${Math.round(Math.max(...dev))} px`);
        }
      }
    }
    console.log('errors', r.errors);
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
