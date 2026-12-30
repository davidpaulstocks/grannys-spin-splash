/**
 * Touch harness: a scripted imperfect human thumb plays the live Garden with real CDP touch events.
 *   node tools/touchfix/thumb.mjs <phone|phone390|tablet> --tag before|after --port 5801 --trials 30 [--mode pull|tap|both] [--url-extra "&touchfix=0"]
 * Pull model: closed loop on the landing ring (what a player watches): finger steps toward making the ring sit on the creature, rate-limited,
 * with tremor, then a reaction delay and a lift slip. Tap model: a tap aimed at the creature with the contact point offset below the aim.
 * Bands (by the creature's screen height): top (<1/3 of the live range), mid, bottom (lowest third). A hit = the creature's own onHit within 1.7 s of release.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'phone';
const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5801)); const TRIALS = Number(flag('trials', 30)); const MODE = flag('mode', 'both');
const SEED = Number(flag('seed', 7));
const p = { ...PROFILES, phone390: { w: 390, h: 844, scale: 3, touch: true }, phone414: { w: 414, h: 896, scale: 3, touch: true } }[prof];
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off${flag('url-extra', '')}`;
let s32 = SEED; const rnd = () => { s32 = (s32 * 1664525 + 1013904223) >>> 0; return s32 / 4294967296; };
const PERF = flag('perfect', '0') === '1'; // perfect thumb: no tremor, no contact offset (the ceiling)
const gauss = () => PERF ? 0 : Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
const SETUP = `(() => {
  const s = window.__carnivalScene, host = s._fire.host; const rect = () => s.game.canvas.getBoundingClientRect();
  window.__t = { hits: [], throws: [], lands: [] };
  const o = host.onHit.bind(host); host.onHit = (t, ...r) => { window.__t.hits.push({ id: t.id, at: performance.now() }); return o(t, ...r); };
  const d = window.__depthFireLive(); window.__lastLand = null; const ob = d.bend.bind(d); d.bend = (lp, o, l) => { const r = ob(lp, o, l); window.__lastLand = d.landing ? { x: d.landing.x, y: d.landing.y, at: performance.now() } : null; return r; }; const ol = d.onLand; d.onLand = (b, f, u) => { window.__t.lands.push({ x: b.x, y: b.y, at: performance.now(), ts: window.__targets() }); ol && ol(b, f, u); };
  const ot = d.onThrow; d.onThrow = (f) => { window.__t.throws.push({ at: performance.now(), power: f.power, u: f.u, ts: window.__targets(), from: f.from, way: f.way }); ot && ot(f); };
  window.__t.launches = []; const ol2 = d.launch.bind(d); d.launch = (b, l, shots, things) => { ol2(b, l, shots, things); window.__t.launches.push({ at: performance.now(), ang: b.angle, left: b.left, x: b.x, y: b.y, exact: !!b.exact, onlyId: b.onlyId ?? null, landAt: b.landAt ?? null, ring: window.__lastLand, shot: b.shot && b.shot.kind }); };
  window.__sc = (x, y) => { const r = rect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
  window.__targets = () => host.hittables().filter(h => h.kind === 'target' && h.ref && h.r >= 22).map(h => ({ id: h.id, x: h.x, y: h.y, r: h.r }));
  window.__land = () => { const l = window.__lastLand; return l && performance.now() - l.at < 120 ? { x: l.x, y: l.y } : null; };
  window.__plan = () => { const sch = s._fire.scheme._impl; const pl = (sch._sling ?? sch).lastPlan; return pl ? { active: true, power: pl.power } : null; };
  return true; })()`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('touchfix-' + prof, PORT, async (b) => {
  const rows = []; const t0 = Date.now(); let info = null; const allErrors = [];
  const modes = MODE === 'both' ? ['pull', 'tap'] : [MODE];
  const PER = 2; // trials per band per session
  for (const mode of modes) for (let sess = 0; sess * PER * 3 < TRIALS; sess++) {
  const pg = await openPage(b, p, url);
  try {
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500); await pg.ev(SETUP);
  info = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');const s=window.__carnivalScene;const d=window.__depthFireLive();return {top:view.top,bottom:view.bottom,left:view.left,right:view.right,m:s._fire.host.muzzle(),span:{...d.place.span},k:window.__sc(100,0).x-window.__sc(0,0).x}})()`);
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1, radiusX: 18, radiusY: 18, force: 0.5 })) });
  const cssPerLogical = info.k / 100;
  const bandOf = (y) => { const lo = info.span.backY, hi = info.span.nearY + 60; const f = (y - lo) / (hi - lo); return f < 1 / 3 ? 'top' : f < 2 / 3 ? 'mid' : 'bottom'; };
  const want = ['top', 'mid', 'bottom'];
  const pending = []; for (let i = 0; i < PER * 3; i++) pending.push(want[i % 3]);
  // spend the three forgiving first shots on nothing
  for (let k = 0; k < 3; k++) { const a = await pg.ev(`window.__sc(${info.m.x},${info.m.y + 40})`), q = await pg.ev(`window.__sc(${info.m.x},${info.m.y + 160})`); await touch('touchStart', [a]); await touch('touchMove', [q]); await sleep(120); await touch('touchEnd', []); await sleep(800); }
  for (const need of pending) {
    const st0 = await pg.ev('window.__carnivalScene.debug().state()');
    if (st0.boss || st0.phase !== 'waves') { rows.push({ mode, band: need, skipped: true, why: 'boss' }); continue; }
    // wait for a creature in the wanted band (not too near the screen sides)
    let tg = null, c0 = false; const tw = Date.now();
    while (!tg && Date.now() - tw < 25000) {
      const st = await pg.ev('window.__carnivalScene.debug().state()');
      if (st.mode !== 'play') { await sleep(500); continue; }
      const list = await pg.ev('window.__targets()');
      if (Date.now() - tw > 7000 && !c0) { await pg.ev(`window.__carnivalScene.debug().spawn(['gang_pip','rubber_duck','gang_slug','gang_mole'][${Math.floor(rnd() * 4)}])`); c0 = true; }
      const c = list.filter(t => bandOf(t.y) === need && t.x > info.left + 60 && t.x < info.right - 60 && t.y > info.span.backY + 6); // on the lawn: fence peekers sit on the back line and sky fliers above it cannot be aimed at by ring // fence peekers sit exactly on the back line, hidden
      if (c.length) tg = c[Math.floor(rnd() * c.length)]; else await sleep(250);
    }
    if (!tg) { rows.push({ mode, band: need, skipped: true }); continue; }
    const tm = await pg.ev('performance.now()');
    const read = async () => { const t = (await pg.ev('window.__targets()')).find(q => q.id === tg.id); return t; };
    let res = { mode, band: need, id: tg.id, r: tg.r, ty: Math.round(tg.y), tx: Math.round(tg.x) };
    if (mode === 'tap') {
      const cur = (await read()) || tg; const want = await pg.ev(`window.__sc(${cur.x},${cur.y})`);
      // thumb contact lands ~25 css px below where it was meant, plus scatter
      const q = { x: want.x + gauss() * 6, y: want.y + (PERF ? 0 : 25) + gauss() * 8 };
      await touch('touchStart', [q]); await sleep(60 + rnd() * 50); await touch('touchEnd', []);
      res.aimErrCss = Math.round(Math.hypot(q.x - want.x, q.y - want.y));
    } else {
      const m = info.m; const start = { x: m.x + (rnd() - 0.5) * 120, y: Math.min(info.bottom - 90, m.y + 20 + rnd() * 90) };
      let f = await pg.ev(`window.__sc(${start.x},${start.y})`); const anchor = { ...f };
      await touch('touchStart', [f]); await sleep(40);
      const tolFrac = 0.55; let ok = 0, steps = 0, final = null, clamped = 0;
      for (; steps < 150; steps++) {
        const cur = (await read()) || tg; const land = await pg.ev('window.__land()');
        if (!land) { f = { x: f.x + gauss() * 0.9, y: f.y + 8 }; }
        else {
          const ex = cur.x - land.x, ey = cur.y - land.y; const err = Math.hypot(ex, ey); final = { err, ex, ey };
          // finger controller: pull more (finger down) when the ring is short of the creature (ey<0 means target above landing -> pull more)
          const kPx = 0.35 * cssPerLogical; // css px of finger per logical px of error, per 16ms step
          const maxStep = 11; // css px per step (about 700 px/s, a quick thumb)
          const dy = Math.max(-maxStep, Math.min(maxStep, -ey * kPx * 2)); const dx = Math.max(-maxStep, Math.min(maxStep, -ex * kPx * 1.2));
          f = { x: f.x + dx + gauss() * 0.9, y: f.y + dy + gauss() * 0.9 };
          // thumb has a short reach: stay on screen
          f.y = Math.max(f.y, anchor.y - 30);
          // the glass is finite: a thumb cannot leave the screen (6 css px margin; the bottom 30 css px are the OS gesture band)
          const cx = Math.min(p.w - 6, Math.max(6, f.x)), cy = Math.min(p.h - 30, Math.max(6, f.y));
          if (cx !== f.x || cy !== f.y) clamped++; f = { x: cx, y: cy };
          // hold the ring on target for ~3 steps then release
          ok = err < cur.r * tolFrac ? ok + 1 : 0;
        }
        if (steps % 10 === 0) (res.trace ??= []).push([steps, Math.round(f.x - anchor.x), Math.round(f.y - anchor.y), land ? Math.round(land.x) : null, land ? Math.round(land.y) : null, Math.round(cur.x), Math.round(cur.y)]);
        await touch('touchMove', [f]); await sleep(16);
        if (ok >= 5) { for (let i = 0; i < 6; i++) { f = { x: f.x + gauss() * 0.9, y: f.y + gauss() * 0.9 }; await touch('touchMove', [f]); await sleep(16); } break; }
      }
      res.steps = steps; res.clamped = clamped; res.fingerDx = Math.round(f.x - anchor.x); res.fingerDy = Math.round(f.y - anchor.y); res.timedOut = steps >= 150; res.ringErrLogical = final ? Math.round(final.err) : null;
      res.plan = await pg.ev('window.__plan()'); res.gone = !(await read()); // gone before the release: not a fair trial
      // lift slip: thumb rolls ~6 css px as it leaves
      await touch('touchMove', [{ x: f.x + gauss() * 5, y: f.y + 3 + Math.abs(gauss()) * 5 }]); await sleep(16);
      await touch('touchEnd', []);
    }
    await sleep(1700);
    const t = await pg.ev('window.__t');
    res.thrown = t.throws.some(q => q.at > tm); res.hit = t.hits.some(q => q.at > tm && q.id === tg.id);
    res.anyHit = t.hits.some(q => q.at > tm);
    const ls = t.lands.filter(q => q.at > tm); const l0 = ls[0]; if (l0) res.landErr = Math.round(Math.hypot(l0.x - tg.x, l0.y - tg.y)); if (l0) { const q0 = (l0.ts || []).find(q => q.id === tg.id); res.tgAtLand = q0 ? { x: Math.round(q0.x), y: Math.round(q0.y) } : null; const th = ls.length ? t.throws.find(q => q.at > tm) : null; const q1 = th && (th.ts || []).find(q => q.id === tg.id); res.tgAtThrow = q1 ? { x: Math.round(q1.x), y: Math.round(q1.y) } : null; res.way = th && Math.round(th.way); const lu = t.launches.find(q => q.at > tm); if (lu) res.launch = { land: [Math.round(lu.x + Math.cos(lu.ang) * lu.left), Math.round(lu.y + Math.sin(lu.ang) * lu.left)], exact: lu.exact, onlyId: lu.onlyId, ringAtLaunch: lu.ring && [Math.round(lu.ring.x), Math.round(lu.ring.y)], shot: lu.shot }; res.landX = Math.round(l0.x); res.landY = Math.round(l0.y); }
    rows.push(res);
    await sleep(500);
  }
  } finally { allErrors.push(...pg.errors); await pg.close(); }
  }
  const summ = {};
  for (const r of rows) { if (r.skipped || r.gone) continue; const k = `${r.mode}/${r.band}`; summ[k] ??= { n: 0, hit: 0, thrown: 0, timedOut: 0 }; summ[k].n++; if (r.hit) summ[k].hit++; if (r.thrown) summ[k].thrown++; if (r.timedOut) summ[k].timedOut++; }
  console.log(prof, TAG, 'elapsed', Math.round((Date.now() - t0) / 1000), 's');
  for (const k of Object.keys(summ).sort()) { const v = summ[k]; console.log(` ${k.padEnd(12)} hit ${v.hit}/${v.n} (${Math.round(100 * v.hit / v.n)}%) thrown ${v.thrown}/${v.n} timedOut ${v.timedOut}`); }
  writeFileSync(join(root, 'reports', `touchfix-${TAG}-${prof}.json`), JSON.stringify({ info, summ, rows, errors: allErrors }, null, 1));
  console.log('errors', allErrors.slice(0, 3));
});
